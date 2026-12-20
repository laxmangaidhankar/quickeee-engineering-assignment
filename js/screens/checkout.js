/* =========================================================
   Screen 04: Checkout & Payment
   ========================================================= */

window.QUICKEEE_SCREENS = window.QUICKEEE_SCREENS || {};

window.QUICKEEE_SCREENS.checkout = (() => {
  const { DELIVERY_SLOTS, SAVED_CARDS, POPULAR_BANKS, ALL_BANKS } =
    window.QUICKEEE_DATA;
  const {
    esc,
    formatINR,
    validateUpiId,
    detectCardBrand,
    formatCardNumber,
    formatExpiry,
    validateCardForm,
  } = window.QUICKEEE_UTILS;
  const { openAddressModal } = window.QUICKEEE_COMPONENTS;

  function isPaymentValid(state, totals) {
    const p = state.payment;
    if (!state.selectedAddressId || totals.resolvedItems.length === 0) return false;
    if (p.isProcessing) return false;

    if (p.method === "upi") {
      return validateUpiId(p.upiId).valid;
    }
    if (p.method === "card") {
      if (p.savedCardId) return true;
      return validateCardForm({
        number: p.cardNumber,
        expiry: p.cardExpiry,
        cvv: p.cardCvv,
        name: p.cardName,
      }).valid;
    }
    if (p.method === "netbanking") {
      return Boolean(p.bank);
    }
    if (p.method === "cod") {
      return totals.codEligible;
    }
    return false;
  }

  function renderPaymentBody(state, totals) {
    const p = state.payment;

    if (p.method === "upi") {
      const upiCheck = validateUpiId(p.upiId);
      const showErr = p.upiId.length > 0 && !upiCheck.valid;
      return `
        <div>
          <div style="font-size:0.82rem; font-weight:700; color:var(--text-secondary); margin-bottom:8px;">
            Choose UPI App
          </div>
          <div class="upi-app-grid">
            ${[
              { id: "gpay", label: "Google Pay" },
              { id: "phonepe", label: "PhonePe" },
              { id: "paytm", label: "Paytm" },
            ]
              .map(
                (app) => `
              <button
                type="button"
                class="upi-app-btn ${p.upiApp === app.id ? "is-selected" : ""}"
                data-upi-app="${app.id}"
              >
                ${app.label}
              </button>`
              )
              .join("")}
          </div>

          <div class="form-field">
            <label for="upi-id-input">UPI ID / VPA</label>
            <input
              id="upi-id-input"
              type="text"
              class="${showErr ? "is-invalid" : ""}"
              placeholder="e.g. aarav@okhdfc (or fail@upi to test retry)"
              value="${esc(p.upiId)}"
              autocomplete="off"
            />
            <span id="upi-error-msg" class="field-error" style="${showErr ? "" : "display:none;"}">
              ${esc(upiCheck.error)}
            </span>
          </div>
        </div>
      `;
    }

    if (p.method === "card") {
      const brand = detectCardBrand(p.cardNumber);
      const cardCheck = validateCardForm({
        number: p.cardNumber,
        expiry: p.cardExpiry,
        cvv: p.cardCvv,
        name: p.cardName,
      });

      return `
        <div>
          <div style="font-size:0.82rem; font-weight:700; color:var(--text-secondary); margin-bottom:8px;">
            Saved Cards
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
            ${SAVED_CARDS.map(
              (sc) => `
              <button
                type="button"
                class="address-card ${p.savedCardId === sc.id ? "is-selected" : ""}"
                data-saved-card="${sc.id}"
                style="text-align:left;"
              >
                <div>
                  <div style="font-weight:700; font-size:0.9rem;">
                    <span class="card-brand-pill">${esc(sc.brand)}</span>
                    <span style="margin-left:8px;">•••• •••• •••• ${esc(sc.last4)}</span>
                  </div>
                  <div style="font-size:0.78rem; color:var(--text-muted); margin-top:4px;">
                    ${esc(sc.holder)} · Expires ${esc(sc.expiry)}
                  </div>
                </div>
                <span>${p.savedCardId === sc.id ? "✓" : ""}</span>
              </button>`
            ).join("")}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <span style="font-size:0.82rem; font-weight:700; color:var(--text-secondary);">
              Or Enter New Card
            </span>
            <span id="card-brand-badge" class="card-brand-pill" style="${brand ? "" : "display:none;"}">
              ${esc(brand)}
            </span>
          </div>

          <div class="form-grid">
            <div class="form-field full">
              <label for="card-number-input">Card Number</label>
              <input
                id="card-number-input"
                type="text"
                inputmode="numeric"
                maxlength="19"
                placeholder="4242 4242 4242 4242"
                value="${esc(p.cardNumber)}"
              />
            </div>

            <div class="form-field">
              <label for="card-expiry-input">Expiry (MM/YY)</label>
              <input
                id="card-expiry-input"
                type="text"
                inputmode="numeric"
                maxlength="5"
                placeholder="08/28"
                value="${esc(p.cardExpiry)}"
              />
            </div>

            <div class="form-field">
              <label for="card-cvv-input">CVV</label>
              <input
                id="card-cvv-input"
                type="password"
                inputmode="numeric"
                maxlength="4"
                placeholder="•••"
                value="${esc(p.cardCvv)}"
              />
            </div>

            <div class="form-field full">
              <label for="card-name-input">Name on Card</label>
              <input
                id="card-name-input"
                type="text"
                placeholder="Aarav Sharma"
                value="${esc(p.cardName)}"
              />
            </div>
          </div>
          ${
            !p.savedCardId && p.cardNumber.length > 0 && !cardCheck.valid
              ? `<div id="card-hint-msg" class="field-error" style="margin-top:8px;">Enter a valid 16-digit card, future MM/YY, 3–4 digit CVV, and cardholder name.</div>`
              : `<div id="card-hint-msg" class="field-error" style="margin-top:8px; display:none;"></div>`
          }
        </div>
      `;
    }

    if (p.method === "netbanking") {
      return `
        <div>
          <div style="font-size:0.82rem; font-weight:700; color:var(--text-secondary); margin-bottom:8px;">
            Popular Banks
          </div>
          <div class="bank-quick-grid">
            ${POPULAR_BANKS.map(
              (b) => `
              <button
                type="button"
                class="upi-app-btn ${p.bank === b.name ? "is-selected" : ""}"
                data-pick-bank="${esc(b.name)}"
              >
                🏦 ${esc(b.id)}
              </button>`
            ).join("")}
          </div>
          <div class="form-field">
            <label for="bank-select">All Supported Banks</label>
            <select id="bank-select">
              ${ALL_BANKS.map(
                (bankName) => `
                <option value="${esc(bankName)}" ${p.bank === bankName ? "selected" : ""}>
                  ${esc(bankName)}
                </option>`
              ).join("")}
            </select>
          </div>
        </div>
      `;
    }

    return `
      <div style="padding:14px; border-radius:var(--radius-md); background:var(--lime-50); border:1px solid #d9f99d;">
        <div style="font-weight:700; margin-bottom:4px;">💵 Pay Cash or UPI on Delivery</div>
        <div style="font-size:0.86rem; color:var(--text-secondary);">
          Keep exact change handy or scan our rider's QR code at your doorstep. Available for orders under ₹5,000.
        </div>
      </div>
    `;
  }

  function render(state, totals) {
    if (!totals.codEligible && state.payment.method === "cod") {
      state.payment.method = "upi";
    }

    const canPay = isPaymentValid(state, totals);
    const payBtnLabel = state.payment.isProcessing
      ? "Processing Payment..."
      : `Pay ${formatINR(totals.amountPayable)}`;

    return `
      <section aria-label="Checkout and Payment">
        <div class="screen-header">
          <div>
            <h1 class="screen-title">Checkout & Payment</h1>
            <p style="margin:4px 0 0; color:var(--text-secondary); font-size:0.9rem;">
              🔒 Encrypted mock checkout · Verify address and choose how you'd like to pay
            </p>
          </div>
          <button type="button" class="btn-secondary" data-nav="bag">← Back to Bag</button>
        </div>

        <div class="two-col-layout">
          <div style="display:flex; flex-direction:column; gap:18px;">
            <!-- Delivery Address -->
            <div class="panel-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:12px;">
                <h2 style="margin:0; font-family:var(--font-display); font-size:1.12rem;">1. Delivery Address</h2>
                <button type="button" class="btn-secondary" style="min-height:36px; padding:0 14px;" id="open-add-addr-btn">
                  + Add New
                </button>
              </div>
              <div style="display:flex; flex-direction:column; gap:10px;">
                ${state.addresses
                  .map(
                    (addr) => `
                  <label class="address-card ${state.selectedAddressId === addr.id ? "is-selected" : ""}">
                    <div style="display:flex; gap:10px; align-items:flex-start;">
                      <input
                        type="radio"
                        name="delivery-address"
                        value="${esc(addr.id)}"
                        ${state.selectedAddressId === addr.id ? "checked" : ""}
                        style="margin-top:4px; accent-color:var(--navy-900);"
                      />
                      <div>
                        <div style="font-weight:700;">
                          ${esc(addr.name)}
                          <span style="margin-left:6px; font-size:0.72rem; padding:2px 8px; border-radius:999px; background:var(--navy-900); color:var(--lime-400);">
                            ${esc(addr.label)}
                          </span>
                        </div>
                        <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:3px;">
                          ${esc(addr.line1)}, ${esc(addr.city)} — ${esc(addr.pincode)}
                        </div>
                        <div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">
                          📞 ${esc(addr.phone)}
                        </div>
                      </div>
                    </div>
                  </label>`
                  )
                  .join("")}
              </div>
            </div>

            <!-- Delivery Slot -->
            <div class="panel-card">
              <h2 style="margin:0 0 12px; font-family:var(--font-display); font-size:1.12rem;">2. Delivery Slot</h2>
              <div class="slot-grid">
                ${DELIVERY_SLOTS.map(
                  (slot) => `
                  <button
                    type="button"
                    class="slot-chip ${state.selectedSlotId === slot.id ? "is-selected" : ""}"
                    data-pick-slot="${esc(slot.id)}"
                  >
                    <div style="font-weight:700; font-size:0.88rem;">${esc(slot.title)}</div>
                    <div style="font-size:0.76rem; color:var(--text-secondary);">${esc(slot.subtitle)}</div>
                  </button>`
                ).join("")}
              </div>
            </div>

            <!-- Payment Method -->
            <div class="panel-card">
              <h2 style="margin:0 0 12px; font-family:var(--font-display); font-size:1.12rem;">3. Payment Method</h2>

              <div class="payment-tabs" role="tablist" aria-label="Payment methods">
                <button type="button" role="tab" class="pay-tab ${state.payment.method === "upi" ? "is-active" : ""}" data-pay-method="upi">
                  <span>⚡</span><span>UPI</span>
                </button>
                <button type="button" role="tab" class="pay-tab ${state.payment.method === "card" ? "is-active" : ""}" data-pay-method="card">
                  <span>💳</span><span>Card</span>
                </button>
                <button type="button" role="tab" class="pay-tab ${state.payment.method === "netbanking" ? "is-active" : ""}" data-pay-method="netbanking">
                  <span>🏦</span><span>NetBanking</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  class="pay-tab ${state.payment.method === "cod" ? "is-active" : ""}"
                  data-pay-method="cod"
                  ${!totals.codEligible ? "disabled title='COD is only available for orders under ₹5,000'" : ""}
                >
                  <span>💵</span><span>COD</span>
                </button>
              </div>

              ${
                !totals.codEligible
                  ? `<div style="font-size:0.8rem; color:var(--warning); background:var(--warning-bg); padding:8px 12px; border-radius:var(--radius-sm); margin-bottom:14px;">
                      Cash on Delivery is only available for orders under ₹5,000.
                    </div>`
                  : ""
              }

              ${renderPaymentBody(state, totals)}
            </div>
          </div>

          <!-- Sticky Order Summary -->
          <aside class="panel-card sticky-panel" aria-label="Order Summary">
            <h2 style="margin:0 0 12px; font-family:var(--font-display); font-size:1.15rem;">
              Order Summary (${totals.totalItems} item${totals.totalItems > 1 ? "s" : ""})
            </h2>

            <div style="max-height:200px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding-bottom:10px; border-bottom:1px solid var(--border);">
              ${totals.resolvedItems
                .map(
                  ({ product, variant, qty, lineTotal }) => `
                <div style="display:flex; justify-content:space-between; gap:10px; font-size:0.85rem;">
                  <span style="color:var(--text-secondary);">
                    <strong style="color:var(--navy-900);">${qty}×</strong> ${esc(product.name)} (${esc(variant.label)})
                  </span>
                  <span style="font-weight:700; white-space:nowrap;">${formatINR(lineTotal)}</span>
                </div>`
                )
                .join("")}
            </div>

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
                <span>Total Payable</span>
                <span>${formatINR(totals.amountPayable)}</span>
              </div>
            </div>

            <button
              type="button"
              id="pay-now-btn"
              class="btn-primary-pill full-width"
              ${!canPay ? "disabled" : ""}
            >
              <span>${payBtnLabel}</span>
              <span class="btn-lime-circle">${state.payment.isProcessing ? "⏳" : "→"}</span>
            </button>

            <p style="margin:10px 0 0; font-size:0.76rem; color:var(--text-muted); text-align:center;">
              Mock payment gateway · No real card or UPI details are stored
            </p>
          </aside>
        </div>
      </section>

      <div class="mobile-sticky-bar">
        <div>
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">Total Payable</div>
          <div style="font-family:var(--font-display); font-weight:700; font-size:1.12rem;">${formatINR(totals.amountPayable)}</div>
        </div>
        <button
          type="button"
          id="mobile-pay-now-btn"
          class="btn-primary-pill"
          ${!canPay ? "disabled" : ""}
        >
          <span>${payBtnLabel}</span>
          <span class="btn-lime-circle">${state.payment.isProcessing ? "⏳" : "→"}</span>
        </button>
      </div>
    `;
  }

  function syncPayButtons(root, store) {
    const totals = store.getTotals();
    const canPay = isPaymentValid(store.state, totals);
    const desktopBtn = root.querySelector("#pay-now-btn");
    const mobileBtn = root.querySelector("#mobile-pay-now-btn");
    if (desktopBtn) desktopBtn.disabled = !canPay;
    if (mobileBtn) mobileBtn.disabled = !canPay;
  }

  function bindEvents(root, store) {
    root.querySelectorAll('input[name="delivery-address"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        store.state.selectedAddressId = e.target.value;
        store.save();
        store.notify();
      });
    });

    const addAddrBtn = root.querySelector("#open-add-addr-btn");
    if (addAddrBtn) {
      addAddrBtn.addEventListener("click", () => {
        openAddressModal((newAddr) => store.addAddress(newAddr));
      });
    }

    root.querySelectorAll("[data-pick-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.state.selectedSlotId = btn.getAttribute("data-pick-slot");
        store.save();
        store.notify();
      });
    });

    root.querySelectorAll("[data-pay-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        store.state.payment.method = btn.getAttribute("data-pay-method");
        store.save();
        store.notify();
      });
    });

    root.querySelectorAll("[data-upi-app]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.state.payment.upiApp = btn.getAttribute("data-upi-app");
        store.notify();
      });
    });

    const upiInput = root.querySelector("#upi-id-input");
    if (upiInput) {
      upiInput.addEventListener("input", (e) => {
        store.state.payment.upiId = e.target.value;
        const check = validateUpiId(e.target.value);
        const errEl = root.querySelector("#upi-error-msg");
        if (e.target.value.length > 0 && !check.valid) {
          upiInput.classList.add("is-invalid");
          if (errEl) {
            errEl.textContent = check.error;
            errEl.style.display = "block";
          }
        } else {
          upiInput.classList.remove("is-invalid");
          if (errEl) errEl.style.display = "none";
        }
        syncPayButtons(root, store);
      });
    }

    root.querySelectorAll("[data-saved-card]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-saved-card");
        store.state.payment.savedCardId =
          store.state.payment.savedCardId === id ? "" : id;
        store.notify();
      });
    });

    const cardNum = root.querySelector("#card-number-input");
    const cardExp = root.querySelector("#card-expiry-input");
    const cardCvv = root.querySelector("#card-cvv-input");
    const cardName = root.querySelector("#card-name-input");

    if (cardNum) {
      cardNum.addEventListener("input", (e) => {
        store.state.payment.savedCardId = "";
        const formatted = formatCardNumber(e.target.value);
        e.target.value = formatted;
        store.state.payment.cardNumber = formatted;

        const brand = detectCardBrand(formatted);
        const badge = root.querySelector("#card-brand-badge");
        if (badge) {
          badge.textContent = brand;
          badge.style.display = brand ? "inline-flex" : "none";
        }
        syncPayButtons(root, store);
      });
    }

    if (cardExp) {
      cardExp.addEventListener("input", (e) => {
        store.state.payment.savedCardId = "";
        const formatted = formatExpiry(e.target.value);
        e.target.value = formatted;
        store.state.payment.cardExpiry = formatted;
        syncPayButtons(root, store);
      });
    }

    if (cardCvv) {
      cardCvv.addEventListener("input", (e) => {
        store.state.payment.savedCardId = "";
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
        store.state.payment.cardCvv = e.target.value;
        syncPayButtons(root, store);
      });
    }

    if (cardName) {
      cardName.addEventListener("input", (e) => {
        store.state.payment.savedCardId = "";
        store.state.payment.cardName = e.target.value;
        syncPayButtons(root, store);
      });
    }

    root.querySelectorAll("[data-pick-bank]").forEach((btn) => {
      btn.addEventListener("click", () => {
        store.state.payment.bank = btn.getAttribute("data-pick-bank");
        store.notify();
      });
    });

    const bankSel = root.querySelector("#bank-select");
    if (bankSel) {
      bankSel.addEventListener("change", (e) => {
        store.state.payment.bank = e.target.value;
        syncPayButtons(root, store);
      });
    }

    const triggerPay = () => {
      const totals = store.getTotals();
      if (!isPaymentValid(store.state, totals) || store.state.payment.isProcessing) {
        return;
      }
      store.state.payment.isProcessing = true;
      store.state.payment.failureReason = "";
      store.notify();

      setTimeout(() => {
        store.state.payment.isProcessing = false;

        if (
          store.state.payment.method === "upi" &&
          store.state.payment.upiId.trim().toLowerCase() === "fail@upi"
        ) {
          store.state.payment.failureReason =
            "UPI transaction declined by bank (mocked failure for fail@upi).";
          store.navigate("success");
          return;
        }

        const addr =
          store.state.addresses.find((a) => a.id === store.state.selectedAddressId) ||
          store.state.addresses[0];
        const slot =
          DELIVERY_SLOTS.find((s) => s.id === store.state.selectedSlotId) ||
          DELIVERY_SLOTS[0];

        let methodLabel = "Cash on Delivery";
        if (store.state.payment.method === "upi") {
          methodLabel = `UPI (${store.state.payment.upiId.trim()})`;
        } else if (store.state.payment.method === "card") {
          if (store.state.payment.savedCardId) {
            const sc = SAVED_CARDS.find((c) => c.id === store.state.payment.savedCardId);
            methodLabel = `${sc.brand} •••• ${sc.last4}`;
          } else {
            const digits = store.state.payment.cardNumber.replace(/\D/g, "");
            const brand = detectCardBrand(digits) || "Card";
            methodLabel = `${brand} •••• ${digits.slice(-4)}`;
          }
        } else if (store.state.payment.method === "netbanking") {
          methodLabel = `NetBanking · ${store.state.payment.bank}`;
        }

        const now = new Date();
        store.state.lastOrder = {
          orderId: "QKE-" + Math.floor(100000 + Math.random() * 900000),
          amountPaid: totals.amountPayable,
          totalSavings: totals.totalSavings,
          paymentMethod: methodLabel,
          timestamp: now.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          }),
          estimatedDelivery: slot.title,
          address: addr,
          items: totals.resolvedItems.map((i) => ({
            name: i.product.name,
            brand: i.product.brand,
            variant: i.variant.label,
            qty: i.qty,
            lineTotal: i.lineTotal,
          })),
        };

        store.state.bag = [];
        store.state.appliedCoupon = null;
        store.save();
        store.navigate("success");
      }, 1300);
    };

    const payBtn = root.querySelector("#pay-now-btn");
    const mobPayBtn = root.querySelector("#mobile-pay-now-btn");
    if (payBtn) payBtn.addEventListener("click", triggerPay);
    if (mobPayBtn) mobPayBtn.addEventListener("click", triggerPay);
  }

  return { render, bindEvents };
})();
