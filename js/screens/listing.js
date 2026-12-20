/* =========================================================
   Screen 01: Product Listing
   ========================================================= */

window.QUICKEEE_SCREENS = window.QUICKEEE_SCREENS || {};

window.QUICKEEE_SCREENS.listing = (() => {
  const { CATEGORIES, PRODUCTS } = window.QUICKEEE_DATA;
  const { esc, formatINR, calcDiscountPercent } = window.QUICKEEE_UTILS;
  const { renderProductCard, renderSkeletonGrid } = window.QUICKEEE_COMPONENTS;

  function getFilteredProducts(state) {
    const q = state.searchQuery.trim().toLowerCase();

    let list = PRODUCTS.filter((p) => {
      if (state.selectedCategory !== "all" && p.category !== state.selectedCategory) {
        return false;
      }
      if (state.showWishlistOnly && !state.wishlist.includes(p.id)) {
        return false;
      }
      if (q) {
        const hay = `${p.brand} ${p.name} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const selectedVarId = state.selectedVariants[p.id] || p.variants[0].id;
      const activeVar =
        p.variants.find((v) => v.id === selectedVarId) || p.variants[0];

      if (state.priceFilter === "under-200" && activeVar.price >= 200) return false;
      if (
        state.priceFilter === "200-500" &&
        (activeVar.price < 200 || activeVar.price > 500)
      ) {
        return false;
      }
      if (state.priceFilter === "above-500" && activeVar.price <= 500) return false;

      return true;
    });

    const getPrice = (p) => {
      const vid = state.selectedVariants[p.id] || p.variants[0].id;
      const v = p.variants.find((x) => x.id === vid) || p.variants[0];
      return v.price;
    };

    const getDiscount = (p) => {
      const vid = state.selectedVariants[p.id] || p.variants[0].id;
      const v = p.variants.find((x) => x.id === vid) || p.variants[0];
      return calcDiscountPercent(v.price, v.mrp);
    };

    if (state.sortBy === "price-asc") {
      list = [...list].sort((a, b) => getPrice(a) - getPrice(b));
    } else if (state.sortBy === "price-desc") {
      list = [...list].sort((a, b) => getPrice(b) - getPrice(a));
    } else if (state.sortBy === "discount-desc") {
      list = [...list].sort((a, b) => getDiscount(b) - getDiscount(a));
    }

    return list;
  }

  function render(state, totals) {
    const filtered = getFilteredProducts(state);

    return `
      <section aria-label="Storefront Dashboard">
        <div class="hero-banner">
          <div>
            <div class="hero-tag">⚡ 18-Min Quick Commerce · Live Deals</div>
            <h1 class="hero-title">Shop Smarter, <span>Save More.</span></h1>
            <p class="hero-sub">
              Fresh dairy, artisanal snacks, cold brews, and pantry staples — delivered fast with transparent MRP savings.
            </p>
            <div class="hero-stats">
              <div class="hero-stat-card">
                <div class="hero-stat-val">${PRODUCTS.length} Picks</div>
                <div class="hero-stat-lbl">Curated daily essentials</div>
              </div>
              <div class="hero-stat-card">
                <div class="hero-stat-val">${totals.totalItems} in Bag</div>
                <div class="hero-stat-lbl">${
                  totals.bagSubtotal > 0
                    ? `Payable ${formatINR(totals.amountPayable)}`
                    : "Free delivery ≥ ₹999"
                }</div>
              </div>
              <div class="hero-stat-card">
                <div class="hero-stat-val">${formatINR(totals.totalSavings)}</div>
                <div class="hero-stat-lbl">Total savings so far</div>
              </div>
            </div>
          </div>

          <div class="hero-deal-box">
            <div class="hero-deal-top">
              <span style="font-weight:800; font-size:0.9rem;">Exclusive Cart Offer</span>
              <span class="hero-deal-badge">UP TO ₹300 OFF</span>
            </div>
            <p style="margin:0; font-size:0.84rem; color:var(--text-secondary);">
              Unlock 15% off on orders above ₹799, or explore 5+ stacked deals in Coupons.
            </p>
            <div class="hero-deal-code">
              <span>FRESH15</span>
              <button type="button" class="btn-secondary" style="min-height:32px; padding:0 12px; font-size:0.78rem;" data-nav="coupons">
                View Coupons →
              </button>
            </div>
          </div>
        </div>

        <div class="controls-toolbar">
          <div class="category-chips" role="tablist" aria-label="Product categories">
            ${CATEGORIES.map(
              (cat) => `
              <button
                type="button"
                role="tab"
                aria-selected="${state.selectedCategory === cat.id}"
                class="chip-btn ${state.selectedCategory === cat.id ? "is-active" : ""}"
                data-category="${esc(cat.id)}"
              >
                <span aria-hidden="true">${cat.icon}</span>
                <span>${esc(cat.label)}</span>
              </button>`
            ).join("")}
          </div>

          <div class="filter-sort-group">
            <label for="price-filter" class="sr-only">Filter by price</label>
            <select id="price-filter" class="select-pill" aria-label="Filter by price">
              <option value="all" ${state.priceFilter === "all" ? "selected" : ""}>All Prices</option>
              <option value="under-200" ${state.priceFilter === "under-200" ? "selected" : ""}>Under ₹200</option>
              <option value="200-500" ${state.priceFilter === "200-500" ? "selected" : ""}>₹200 – ₹500</option>
              <option value="above-500" ${state.priceFilter === "above-500" ? "selected" : ""}>Above ₹500</option>
            </select>

            <label for="sort-select" class="sr-only">Sort products</label>
            <select id="sort-select" class="select-pill" aria-label="Sort products">
              <option value="featured" ${state.sortBy === "featured" ? "selected" : ""}>Sort: Featured</option>
              <option value="price-asc" ${state.sortBy === "price-asc" ? "selected" : ""}>Price: Low to High</option>
              <option value="price-desc" ${state.sortBy === "price-desc" ? "selected" : ""}>Price: High to Low</option>
              <option value="discount-desc" ${state.sortBy === "discount-desc" ? "selected" : ""}>Highest Discount %</option>
            </select>
          </div>
        </div>

        ${
          state.isLoading
            ? `<div class="product-grid">${renderSkeletonGrid(8)}</div>`
            : filtered.length === 0
            ? `
            <div class="empty-state">
              <div class="empty-icon">🔎</div>
              <h2 style="margin:0 0 8px; font-family:var(--font-display);">No matching products</h2>
              <p style="margin:0 0 18px; color:var(--text-secondary);">
                Try clearing your search query or switching category and price filters.
              </p>
              <button type="button" class="btn-primary-pill" id="reset-filters-btn">
                <span>Reset All Filters</span>
                <span class="btn-lime-circle">↺</span>
              </button>
            </div>
          `
            : `
            <div class="product-grid">
              ${filtered.map((p) => renderProductCard(p, state)).join("")}
            </div>
          `
        }
      </section>

      ${
        totals.totalItems > 0
          ? `
          <div class="mobile-sticky-bar">
            <div>
              <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">${totals.totalItems} item${totals.totalItems > 1 ? "s" : ""} in bag</div>
              <div style="font-family:var(--font-display); font-weight:700; font-size:1.1rem;">${formatINR(totals.amountPayable)}</div>
            </div>
            <button type="button" class="btn-primary-pill" data-nav="bag">
              <span>View Bag</span>
              <span class="btn-lime-circle">→</span>
            </button>
          </div>
        `
          : ""
      }
    `;
  }

  function bindEvents(root, store) {
    root.querySelectorAll("[data-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.state.selectedCategory = btn.getAttribute("data-category");
        store.notify();
      });
    });

    const priceSel = root.querySelector("#price-filter");
    if (priceSel) {
      priceSel.addEventListener("change", (e) => {
        store.state.priceFilter = e.target.value;
        store.notify();
      });
    }

    const sortSel = root.querySelector("#sort-select");
    if (sortSel) {
      sortSel.addEventListener("change", (e) => {
        store.state.sortBy = e.target.value;
        store.notify();
      });
    }

    root.querySelectorAll("[data-select-variant]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId] = btn
          .getAttribute("data-select-variant")
          .split(":");
        store.state.selectedVariants[productId] = variantId;
        store.notify();
      });
    });

    root.querySelectorAll("[data-add-to-bag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId] = btn
          .getAttribute("data-add-to-bag")
          .split(":");
        store.addToBag(productId, variantId);
        store.pushToast("Added to your bag");
      });
    });

    root.querySelectorAll("[data-bag-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId, deltaStr] = btn
          .getAttribute("data-bag-qty")
          .split(":");
        store.updateBagQty(productId, variantId, Number(deltaStr));
      });
    });

    root.querySelectorAll("[data-wishlist-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.toggleWishlist(btn.getAttribute("data-wishlist-toggle"));
      });
    });

    const resetBtn = root.querySelector("#reset-filters-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        store.state.searchQuery = "";
        store.state.selectedCategory = "all";
        store.state.priceFilter = "all";
        store.state.sortBy = "featured";
        store.state.showWishlistOnly = false;
        store.notify();
      });
    }
  }

  return { render, bindEvents };
})();
