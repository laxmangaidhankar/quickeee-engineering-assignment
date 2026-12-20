/* =========================================================
   Quickeee. Shared UI Components & Modals
   ========================================================= */

window.QUICKEEE_COMPONENTS = (() => {
  const { esc, formatINR, calcDiscountPercent, getFallbackImage } =
    window.QUICKEEE_UTILS;

  window.quickeeeImgFallback = (imgEl, title, brand) => {
    if (imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = "1";
    imgEl.src = getFallbackImage(title, brand);
  };

  function renderHeader(state, totals) {
    const selectedAddr =
      state.addresses.find((a) => a.id === state.selectedAddressId) ||
      state.addresses[0];

    return `
      <header class="top-header">
        <div class="header-inner">
          <button type="button" class="brand-btn" data-nav="listing" aria-label="Quickeee Home">
            <span class="brand-mark">Q</span>
            <span class="brand-name">Quickeee<span>.</span></span>
          </button>

          <div class="location-pill" title="Current delivery address">
            <span class="location-dot" aria-hidden="true"></span>
            <span>${esc(selectedAddr ? `${selectedAddr.label} · ${selectedAddr.city}` : "Bengaluru")}</span>
          </div>

          <div class="header-search">
            <span class="search-icon" aria-hidden="true">🔍</span>
            <label for="global-search" class="sr-only">Search products or brands</label>
            <input
              id="global-search"
              type="search"
              placeholder="Search milk, sourdough, cold brew, almonds..."
              value="${esc(state.searchQuery)}"
              autocomplete="off"
            />
            ${
              state.searchQuery
                ? `<button type="button" class="search-clear" id="clear-search-btn" aria-label="Clear search">✕</button>`
                : ""
            }
          </div>

          <div class="header-actions">
            <button
              type="button"
              class="icon-pill-btn ${state.showWishlistOnly ? "active" : ""}"
              id="toggle-wishlist-filter"
              aria-pressed="${state.showWishlistOnly}"
              aria-label="Filter saved wishlist items"
            >
              <span>${state.showWishlistOnly ? "♥" : "♡"}</span>
              <span class="hide-xs">Saved</span>
              <span class="count-dot">${state.wishlist.length}</span>
            </button>

            <button
              type="button"
              class="bag-cta-btn"
              data-nav="bag"
              aria-label="Open bag with ${totals.totalItems} items"
            >
              <span>🛍️ Bag${totals.bagSubtotal > 0 ? ` · ${formatINR(totals.amountPayable)}` : ""}</span>
              <span class="bag-count-badge">${totals.totalItems}</span>
            </button>
          </div>
        </div>

        <nav class="stepper-bar" aria-label="Shopping flow steps">
          <div class="stepper-inner">
            ${renderStepPill("listing", "01", "Browse", state.screen, false)}
            <span class="step-arrow" aria-hidden="true">→</span>
            ${renderStepPill("bag", "02", "Bag", state.screen, false)}
            <span class="step-arrow" aria-hidden="true">→</span>
            ${renderStepPill("coupons", "03", "Coupons", state.screen, false)}
            <span class="step-arrow" aria-hidden="true">→</span>
            ${renderStepPill("checkout", "04", "Checkout", state.screen, state.bag.length === 0)}
            <span class="step-arrow" aria-hidden="true">→</span>
            ${renderStepPill("success", "05", "Confirmed", state.screen, !state.lastOrder && !state.payment.failureReason)}
          </div>
        </nav>
      </header>
    `;
  }

  function renderStepPill(id, num, label, activeScreen, disabled) {
    const order = ["listing", "bag", "coupons", "checkout", "success"];
    const activeIdx = order.indexOf(activeScreen);
    const thisIdx = order.indexOf(id);
    const isActive = id === activeScreen;
    const isDone = thisIdx < activeIdx;

    return `
      <button
        type="button"
        class="step-pill ${isActive ? "is-active" : ""} ${isDone ? "is-done" : ""}"
        data-nav="${id}"
        ${disabled ? "disabled" : ""}
        aria-current="${isActive ? "step" : "false"}"
      >
        <span class="step-num">${isDone ? "✓" : num}</span>
        <span>${label}</span>
      </button>
    `;
  }

  function renderProductCard(product, state) {
    const selectedVarId =
      state.selectedVariants[product.id] || product.variants[0].id;
    const variant =
      product.variants.find((v) => v.id === selectedVarId) || product.variants[0];
    const discountPct = calcDiscountPercent(variant.price, variant.mrp);
    const isLiked = state.wishlist.includes(product.id);
    const inBag = state.bag.find(
      (b) => b.productId === product.id && b.variantId === variant.id
    );

    return `
      <article class="product-card" data-product-id="${esc(product.id)}">
        <div class="product-media">
          <img
            src="${esc(product.image)}"
            alt="${esc(product.brand)} ${esc(product.name)}"
            loading="lazy"
            onerror="window.quickeeeImgFallback(this, '${esc(product.name)}', '${esc(product.brand)}')"
          />
          ${
            discountPct > 0
              ? `<span class="discount-badge">-${discountPct}%</span>`
              : ""
          }
          <button
            type="button"
            class="wishlist-btn ${isLiked ? "is-liked" : ""}"
            data-wishlist-toggle="${esc(product.id)}"
            aria-label="${isLiked ? "Remove from wishlist" : "Save to wishlist"}"
            aria-pressed="${isLiked}"
          >
            ${isLiked ? "♥" : "♡"}
          </button>
        </div>

        <div>
          <div class="product-brand">${esc(product.brand)}</div>
          <h3 class="product-name">${esc(product.name)}</h3>
        </div>

        <div class="variant-pills" role="group" aria-label="Choose pack size for ${esc(product.name)}">
          ${product.variants
            .map(
              (v) => `
            <button
              type="button"
              class="variant-chip ${v.id === variant.id ? "is-selected" : ""}"
              data-select-variant="${esc(product.id)}:${esc(v.id)}"
              aria-pressed="${v.id === variant.id}"
            >
              ${esc(v.label)}
            </button>`
            )
            .join("")}
        </div>

        <div class="product-footer">
          <div class="price-block">
            <span class="price-now">${formatINR(variant.price)}</span>
            ${
              variant.mrp > variant.price
                ? `<span class="price-mrp">${formatINR(variant.mrp)}</span>`
                : ""
            }
          </div>

          ${
            inBag
              ? `
              <div class="card-stepper" aria-label="Quantity in bag">
                <button type="button" data-bag-qty="${esc(product.id)}:${esc(variant.id)}:-1" aria-label="Decrease quantity">−</button>
                <span>${inBag.qty}</span>
                <button type="button" data-bag-qty="${esc(product.id)}:${esc(variant.id)}:1" aria-label="Increase quantity">+</button>
              </div>
            `
              : `
              <button
                type="button"
                class="add-btn"
                data-add-to-bag="${esc(product.id)}:${esc(variant.id)}"
                aria-label="Add ${esc(product.name)} (${esc(variant.label)}) to bag"
              >
                <span>Add</span>
                <span class="add-btn-plus" aria-hidden="true">+</span>
              </button>
            `
          }
        </div>
      </article>
    `;
  }

  function renderSkeletonGrid(count = 8) {
    return Array.from({ length: count })
      .map(
        () => `
        <div class="skeleton-card" aria-hidden="true">
          <div class="skeleton-box" style="height: 150px;"></div>
          <div class="skeleton-box" style="height: 14px; width: 45%;"></div>
          <div class="skeleton-box" style="height: 20px; width: 90%;"></div>
          <div class="skeleton-box" style="height: 28px; width: 70%;"></div>
          <div style="display:flex; justify-content:space-between; margin-top:auto;">
            <div class="skeleton-box" style="height: 32px; width: 35%;"></div>
            <div class="skeleton-box" style="height: 38px; width: 40%; border-radius:999px;"></div>
          </div>
        </div>`
      )
      .join("");
  }

  function openAddressModal(onSubmit) {
    const root = document.getElementById("modal-root");
    if (!root) return;

    root.innerHTML = `
      <div class="modal-backdrop" id="addr-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="addr-modal-title">
        <div class="modal-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <h2 id="addr-modal-title" style="margin:0; font-family:var(--font-display); font-size:1.25rem;">Add Delivery Address</h2>
            <button type="button" class="btn-ghost" id="close-addr-modal" aria-label="Close modal">✕</button>
          </div>
          <form id="new-address-form" class="form-grid" novalidate>
            <div class="form-field">
              <label for="addr-label">Address Tag</label>
              <select id="addr-label" name="label">
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="form-field">
              <label for="addr-phone">Mobile Number</label>
              <input id="addr-phone" name="phone" type="tel" maxlength="10" placeholder="9876543210" required />
            </div>
            <div class="form-field full">
              <label for="addr-name">Recipient Name</label>
              <input id="addr-name" name="name" type="text" placeholder="Full name" required />
            </div>
            <div class="form-field full">
              <label for="addr-line1">House / Flat / Street</label>
              <input id="addr-line1" name="line1" type="text" placeholder="Flat 301, Green Park, MG Road" required />
            </div>
            <div class="form-field">
              <label for="addr-city">City</label>
              <input id="addr-city" name="city" type="text" placeholder="Bengaluru" required />
            </div>
            <div class="form-field">
              <label for="addr-pin">Pincode</label>
              <input id="addr-pin" name="pincode" type="text" maxlength="6" placeholder="560038" required />
            </div>
            <div id="addr-form-err" class="field-error full" style="display:none;"></div>
            <div class="form-field full" style="margin-top:6px;">
              <button type="submit" class="btn-primary-pill full-width">
                <span>Save & Use Address</span>
                <span class="btn-lime-circle">→</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => {
      root.innerHTML = "";
    };

    root.querySelector("#close-addr-modal").addEventListener("click", close);
    root.querySelector("#addr-modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "addr-modal-backdrop") close();
    });

    root.querySelector("#new-address-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = {
        label: String(fd.get("label") || "Home"),
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").replace(/\D/g, ""),
        line1: String(fd.get("line1") || "").trim(),
        city: String(fd.get("city") || "").trim(),
        pincode: String(fd.get("pincode") || "").replace(/\D/g, ""),
      };

      const errEl = root.querySelector("#addr-form-err");
      if (data.name.length < 2 || data.line1.length < 5 || data.city.length < 2) {
        errEl.textContent = "Please fill in recipient name, street address, and city.";
        errEl.style.display = "block";
        return;
      }
      if (!/^\d{10}$/.test(data.phone)) {
        errEl.textContent = "Enter a valid 10-digit mobile number.";
        errEl.style.display = "block";
        return;
      }
      if (!/^\d{6}$/.test(data.pincode)) {
        errEl.textContent = "Enter a valid 6-digit Indian pincode.";
        errEl.style.display = "block";
        return;
      }

      close();
      onSubmit(data);
    });
  }

  return {
    renderHeader,
    renderProductCard,
    renderSkeletonGrid,
    openAddressModal,
  };
})();
