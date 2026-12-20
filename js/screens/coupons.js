/* =========================================================
   Screen 03: Coupons
   ========================================================= */

window.QUICKEEE_SCREENS = window.QUICKEEE_SCREENS || {};

window.QUICKEEE_SCREENS.coupons = (() => {
  const { COUPONS } = window.QUICKEEE_DATA;
  const { esc, formatINR, evaluateCoupon, findBestCouponCode } =
    window.QUICKEEE_UTILS;

  let manualError = "";
  let manualInput = "";
  const expandedTerms = new Set();

  function renderCouponCard(coupon, evalRes, isBest, isApplied) {
    const isExpanded = expandedTerms.has(coupon.code);

    return `
      <article class="coupon-card ${isBest ? "is-best" : ""} ${!evalRes.valid ? "is-unavailable" : ""}">
        ${isBest ? `<span class="best-offer-tag">★ BEST OFFER</span>` : ""}

        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span class="coupon-code-pill">
            <span>${esc(coupon.code)}</span>
            <button
              type="button"
              data-copy-code="${esc(coupon.code)}"
              aria-label="Copy coupon code ${esc(coupon.code)}"
              style="font-size:0.75rem; font-weight:700; color:var(--navy-800);"
            >
              Copy
            </button>
          </span>
          <span style="font-size:0.76rem; color:var(--text-muted); font-weight:600;">
            Exp: ${esc(coupon.expiry)}
          </span>
        </div>

        <div>
          <h3 style="margin:0 0 4px; font-family:var(--font-display); font-size:1.1rem;">${esc(coupon.title)}</h3>
          <p style="margin:0; font-size:0.85rem; color:var(--text-secondary);">${esc(coupon.description)}</p>
        </div>

        <div style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">
          Min. order: ${formatINR(coupon.minOrder)}
        </div>

        ${
          !evalRes.valid
            ? `<div class="coupon-reason">🔒 ${esc(evalRes.reason)}</div>`
            : `<div style="font-size:0.84rem; font-weight:700; color:var(--success);">✓ Saves ${formatINR(evalRes.discount)} on your current bag</div>`
        }

        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:6px;">
          <button type="button" class="btn-ghost" data-toggle-terms="${esc(coupon.code)}">
            ${isExpanded ? "Hide T&C ▲" : "View T&C ▼"}
          </button>

          ${
            isApplied
              ? `<button type="button" class="btn-secondary" data-remove-coupon>Applied · Remove</button>`
              : `
              <button
                type="button"
                class="add-btn"
                data-apply-coupon="${esc(coupon.code)}"
                ${!evalRes.valid ? "disabled style='opacity:0.45; cursor:not-allowed;'" : ""}
              >
                <span>Apply</span>
                <span class="add-btn-plus">→</span>
              </button>
            `
          }
        </div>

        ${
          isExpanded
            ? `
            <ul style="margin:6px 0 0; padding-left:18px; font-size:0.78rem; color:var(--text-secondary); border-top:1px solid var(--border); padding-top:8px;">
              ${coupon.terms.map((t) => `<li>${esc(t)}</li>`).join("")}
            </ul>
          `
            : ""
        }
      </article>
    `;
  }

  function render(state, totals) {
    const bestCode = findBestCouponCode(totals.bagSubtotal, COUPONS);
    const available = [];
    const unavailable = [];

    for (const c of COUPONS) {
      const res = evaluateCoupon(c, totals.bagSubtotal);
      if (res.valid) {
        available.push({ coupon: c, evalRes: res });
      } else {
        unavailable.push({ coupon: c, evalRes: res });
      }
    }

    return `
      <section aria-label="Coupons and Deals">
        <div class="screen-header">
          <div>
            <h1 class="screen-title">Coupons & Exclusive Deals</h1>
            <p style="margin:4px 0 0; color:var(--text-secondary); font-size:0.9rem;">
              Current bag subtotal: <strong>${formatINR(totals.bagSubtotal)}</strong> · One coupon per order
            </p>
          </div>
          <button type="button" class="btn-secondary" data-nav="bag">← Back to Bag</button>
        </div>

        <div class="panel-card" style="margin-bottom:24px;">
          <h2 style="margin:0 0 10px; font-size:1rem; font-family:var(--font-display);">Have a promo code?</h2>
          <form id="manual-coupon-form" class="manual-coupon-box" novalidate>
            <label for="manual-coupon-input" class="sr-only">Enter coupon code</label>
            <input
              id="manual-coupon-input"
              type="text"
              placeholder="Enter code (e.g. FRESH15, QUICK100)"
              value="${esc(manualInput)}"
            />
            <button type="submit" class="btn-primary-pill">
              <span>Apply Code</span>
              <span class="btn-lime-circle">→</span>
            </button>
          </form>
          ${
            manualError
              ? `<div class="field-error" style="margin-top:8px;" role="alert">${esc(manualError)}</div>`
              : ""
          }
        </div>

        <div style="margin-bottom:26px;">
          <h2 style="margin:0 0 4px; font-family:var(--font-display); font-size:1.18rem;">
            Available for You (${available.length})
          </h2>
          ${
            available.length === 0
              ? `<p style="color:var(--text-secondary); font-size:0.9rem;">No coupons unlocked yet — add more items to your bag to unlock deals below.</p>`
              : `
              <div class="coupon-grid">
                ${available
                  .map(({ coupon, evalRes }) =>
                    renderCouponCard(
                      coupon,
                      evalRes,
                      coupon.code === bestCode,
                      state.appliedCoupon === coupon.code
                    )
                  )
                  .join("")}
              </div>
            `
          }
        </div>

        <div>
          <h2 style="margin:0 0 4px; font-family:var(--font-display); font-size:1.18rem; color:var(--text-secondary);">
            More Offers (${unavailable.length})
          </h2>
          <div class="coupon-grid">
            ${unavailable
              .map(({ coupon, evalRes }) =>
                renderCouponCard(coupon, evalRes, false, false)
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  function bindEvents(root, store) {
    const inputEl = root.querySelector("#manual-coupon-input");
    if (inputEl) {
      inputEl.addEventListener("input", (e) => {
        manualInput = e.target.value;
        manualError = "";
      });
    }

    const form = root.querySelector("#manual-coupon-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = (manualInput || "").trim().toUpperCase();
        if (!code) {
          manualError = "Please enter a coupon code.";
          store.notify();
          return;
        }
        const found = COUPONS.find((c) => c.code === code);
        if (!found) {
          manualError = `"${code}" is not a valid Quickeee coupon code.`;
          store.notify();
          return;
        }
        if (store.state.appliedCoupon === found.code) {
          manualError = `${found.code} is already applied to your bag.`;
          store.notify();
          return;
        }
        const totals = store.getTotals();
        const evalRes = evaluateCoupon(found, totals.bagSubtotal);
        if (!evalRes.valid) {
          manualError = `${found.code} cannot be applied: ${evalRes.reason}`;
          store.notify();
          return;
        }
        manualError = "";
        manualInput = "";
        store.applyCoupon(found.code);
        store.pushToast(`${found.code} applied! You saved ${formatINR(evalRes.discount)}`);
        store.navigate("bag");
      });
    }

    root.querySelectorAll("[data-apply-coupon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-apply-coupon");
        const found = COUPONS.find((c) => c.code === code);
        const totals = store.getTotals();
        const evalRes = evaluateCoupon(found, totals.bagSubtotal);
        if (!evalRes.valid) return;
        manualError = "";
        store.applyCoupon(code);
        store.pushToast(`${code} applied! Saved ${formatINR(evalRes.discount)}`);
        store.navigate("bag");
      });
    });

    root.querySelectorAll("[data-remove-coupon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.removeCoupon();
      });
    });

    root.querySelectorAll("[data-toggle-terms]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-toggle-terms");
        if (expandedTerms.has(code)) expandedTerms.delete(code);
        else expandedTerms.add(code);
        store.notify();
      });
    });

    root.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-copy-code");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        manualInput = code;
        store.pushToast(`Copied ${code} to clipboard`);
      });
    });
  }

  return { render, bindEvents };
})();
