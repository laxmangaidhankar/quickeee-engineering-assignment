/* =========================================================
   Screen 02: Bag
   ========================================================= */

window.QUICKEEE_SCREENS = window.QUICKEEE_SCREENS || {};

window.QUICKEEE_SCREENS.bag = (() => {
  const { esc, formatINR, FREE_DELIVERY_THRESHOLD } = window.QUICKEEE_UTILS;

  function render(state, totals) {
    if (totals.resolvedItems.length === 0) {
      return `
        <section class="empty-state" aria-label="Empty bag">
          <div class="empty-icon">🛍️</div>
          <h1 style="margin:0 0 8px; font-family:var(--font-display);">Your bag is empty</h1>
          <p style="margin:0 0 22px; color:var(--text-secondary);">
            Looks like you haven't added any fresh picks yet. Let's fill it up!
          </p>
          <button type="button" class="btn-primary-pill" data-nav="listing">
            <span>Browse Products</span>
            <span class="btn-lime-circle">→</span>
          </button>
        </section>
      `;
    }

    return `
      <section aria-label="Shopping Bag">
        <div class="screen-header">
          <div>
            <h1 class="screen-title">Your Bag (${totals.totalItems} item${totals.totalItems > 1 ? "s" : ""})</h1>
            <p style="margin:4px 0 0; color:var(--text-secondary); font-size:0.9rem;">
              Review quantities, switch pack sizes, or apply a coupon before checkout.
            </p>
          </div>
          <button type="button" class="btn-secondary" data-nav="listing">← Add More Items</button>
        </div>

        <div class="two-col-layout">
          <div>
            <div class="delivery-progress-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                ${
                  totals.amountToFreeDelivery > 0
                    ? `<span style="font-weight:700; font-size:0.9rem;">🚚 Add <strong>${formatINR(totals.amountToFreeDelivery)}</strong> more for <strong>FREE delivery</strong> (above ${formatINR(FREE_DELIVERY_THRESHOLD)})</span>`
                    : `<span style="font-weight:700; font-size:0.9rem; color:var(--success);">🎉 Awesome! You unlocked <strong>FREE delivery</strong> on this order</span>`
                }
                <span style="font-size:0.8rem; font-weight:700; color:var(--navy-900);">${totals.deliveryProgress}%</span>
              </div>
              <div class="progress-track" role="progressbar" aria-valuenow="${totals.deliveryProgress}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-fill" style="width:${totals.deliveryProgress}%"></div>
              </div>
            </div>

            <div class="bag-items-list">
              ${totals.resolvedItems
                .map(({ product, variant, qty, lineTotal, lineMrp }) => {
                  return `
                    <article class="bag-item-row">
                      <img
                        class="bag-item-img"
                        src="${esc(product.image)}"
                        alt="${esc(product.name)}"
                        onerror="window.quickeeeImgFallback(this, '${esc(product.name)}', '${esc(product.brand)}')"
                      />

                      <div class="bag-item-meta">
                        <div class="product-brand">${esc(product.brand)}</div>
                        <h3>${esc(product.name)}</h3>
                        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                          <label class="sr-only" for="var-${esc(product.id)}-${esc(variant.id)}">Change variant</label>
                          <select
                            id="var-${esc(product.id)}-${esc(variant.id)}"
                            class="bag-variant-select"
                            data-change-variant="${esc(product.id)}:${esc(variant.id)}"
                          >
                            ${product.variants
                              .map(
                                (v) => `
                              <option value="${esc(v.id)}" ${v.id === variant.id ? "selected" : ""}>
                                ${esc(v.label)} — ${formatINR(v.price)}
                              </option>`
                              )
                              .join("")}
                          </select>
                          <span style="font-weight:700; font-family:var(--font-display);">${formatINR(lineTotal)}</span>
                          ${
                            lineMrp > lineTotal
                              ? `<span class="price-mrp">${formatINR(lineMrp)}</span>`
                              : ""
                          }
                        </div>
                      </div>

                      <div class="bag-item-actions">
                        <div class="qty-stepper" role="group" aria-label="Quantity for ${esc(product.name)}">
                          <button type="button" data-bag-qty="${esc(product.id)}:${esc(variant.id)}:-1" aria-label="Decrease quantity">−</button>
                          <span>${qty}</span>
                          <button type="button" data-bag-qty="${esc(product.id)}:${esc(variant.id)}:1" aria-label="Increase quantity">+</button>
                        </div>
                        <div class="item-mini-links">
                          <button type="button" class="text-link-muted" data-move-wishlist="${esc(product.id)}:${esc(variant.id)}">Save for later</button>
                          <button type="button" class="text-link-danger" data-remove-item="${esc(product.id)}:${esc(variant.id)}">Remove</button>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </div>
          </div>

          <aside class="panel-card sticky-panel" aria-label="Price summary">
            <div class="coupon-entry-card">
              ${
                totals.appliedCoupon
                  ? `
                  <div>
                    <div style="font-size:0.75rem; font-weight:700; color:var(--success);">COUPON APPLIED</div>
                    <div style="font-family:var(--font-display); font-weight:700; font-size:1.05rem;">
                      ${esc(totals.appliedCoupon.code)} · −${formatINR(totals.couponDiscount)}
                    </div>
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="btn-ghost" data-nav="coupons">Change</button>
                    <button type="button" class="text-link-danger" id="remove-coupon-btn">Remove</button>
                  </div>
                `
                  : `
                  <div>
                    <div style="font-weight:800; font-size:0.92rem;">🏷️ Apply Coupon</div>
                    <div style="font-size:0.8rem; color:var(--text-secondary);">Save up to ₹500 on this order</div>
                  </div>
                  <button type="button" class="btn-secondary" style="min-height:36px; padding:0 14px;" data-nav="coupons">
                    Browse Deals →
                  </button>
                `
              }
            </div>

            <h2 style="margin:0 0 8px; font-family:var(--font-display); font-size:1.15rem;">Price Breakdown</h2>

            <div class="breakdown-list">
              <div class="breakdown-row">
                <span>Total MRP</span>
                <span>${formatINR(totals.totalMrp)}</span>
              </div>
              <div class="breakdown-row is-discount">
                <span>Product Discount</span>
                <span>−${formatINR(totals.productDiscount)}</span>
              </div>
              ${
                totals.couponDiscount > 0
                  ? `
                  <div class="breakdown-row is-discount">
                    <span>Coupon (${esc(totals.appliedCoupon.code)})</span>
                    <span>−${formatINR(totals.couponDiscount)}</span>
                  </div>
                `
                  : ""
              }
              <div class="breakdown-row">
                <span>Delivery Fee</span>
                <span>${
                  totals.deliveryFee === 0
                    ? `<strong style="color:var(--success);">FREE</strong>`
                    : formatINR(totals.deliveryFee)
                }</span>
              </div>
              <div class="breakdown-total">
                <span>Amount Payable</span>
                <span>${formatINR(totals.amountPayable)}</span>
              </div>
            </div>

            ${
              totals.totalSavings > 0
                ? `<div class="savings-banner">✨ You're saving ${formatINR(totals.totalSavings)} on this order!</div>`
                : ""
            }

            <button type="button" class="btn-primary-pill full-width" data-nav="checkout">
              <span>Proceed to Checkout</span>
              <span class="btn-lime-circle">→</span>
            </button>
          </aside>
        </div>
      </section>

      <div class="mobile-sticky-bar">
        <div>
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">Amount Payable</div>
          <div style="font-family:var(--font-display); font-weight:700; font-size:1.12rem;">${formatINR(totals.amountPayable)}</div>
        </div>
        <button type="button" class="btn-primary-pill" data-nav="checkout">
          <span>Checkout</span>
          <span class="btn-lime-circle">→</span>
        </button>
      </div>
    `;
  }

  function bindEvents(root, store) {
    root.querySelectorAll("[data-bag-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId, deltaStr] = btn
          .getAttribute("data-bag-qty")
          .split(":");
        store.updateBagQty(productId, variantId, Number(deltaStr));
      });
    });

    root.querySelectorAll("[data-change-variant]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const [productId, oldVariantId] = sel
          .getAttribute("data-change-variant")
          .split(":");
        store.changeBagVariant(productId, oldVariantId, e.target.value);
      });
    });

    root.querySelectorAll("[data-remove-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId] = btn
          .getAttribute("data-remove-item")
          .split(":");
        store.removeFromBag(productId, variantId);
      });
    });

    root.querySelectorAll("[data-move-wishlist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [productId, variantId] = btn
          .getAttribute("data-move-wishlist")
          .split(":");
        if (!store.state.wishlist.includes(productId)) {
          store.state.wishlist.push(productId);
        }
        store.removeFromBag(productId, variantId, true);
        store.pushToast("Moved item to wishlist");
      });
    });

    const remCoupon = root.querySelector("#remove-coupon-btn");
    if (remCoupon) {
      remCoupon.addEventListener("click", () => {
        store.removeCoupon();
      });
    }
  }

  return { render, bindEvents };
})();
