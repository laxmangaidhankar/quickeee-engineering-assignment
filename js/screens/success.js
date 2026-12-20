/* =========================================================
   Screen 05: Payment Success & Mock Failure Retry
   ========================================================= */

window.QUICKEEE_SCREENS = window.QUICKEEE_SCREENS || {};

window.QUICKEEE_SCREENS.success = (() => {
  const { esc, formatINR } = window.QUICKEEE_UTILS;

  function render(state) {
    if (state.payment.failureReason) {
      return `
        <section class="success-shell" aria-label="Payment Failed">
          <div class="failure-halo" aria-hidden="true">
            <div class="failure-circle">✕</div>
          </div>
          <h1 style="margin:0 0 8px; font-family:var(--font-display); font-size:1.75rem;">
            Payment Couldn't Go Through
          </h1>
          <p style="margin:0 auto 22px; max-width:440px; color:var(--text-secondary);">
            ${esc(state.payment.failureReason)} Your bag items are safe — try another UPI ID or payment method.
          </p>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="btn-primary-pill" id="retry-payment-btn">
              <span>Retry Payment</span>
              <span class="btn-lime-circle">↺</span>
            </button>
            <button type="button" class="btn-secondary" data-nav="bag">Back to Bag</button>
          </div>
        </section>
      `;
    }

    const order = state.lastOrder;
    if (!order) {
      return `
        <section class="empty-state">
          <h1 style="margin:0 0 10px; font-family:var(--font-display);">No recent order</h1>
          <button type="button" class="btn-primary-pill" data-nav="listing">
            <span>Browse Products</span>
            <span class="btn-lime-circle">→</span>
          </button>
        </section>
      `;
    }

    return `
      <section class="success-shell" aria-label="Order Confirmed">
        <div class="success-halo" aria-hidden="true">
          <div class="success-circle">✓</div>
        </div>

        <div style="display:inline-block; background:var(--lime-100); color:var(--navy-900); font-size:0.76rem; font-weight:800; padding:4px 12px; border-radius:999px; margin-bottom:10px;">
          ORDER CONFIRMED
        </div>

        <h1 style="margin:0 0 6px; font-family:var(--font-display); font-size:clamp(1.6rem, 3vw, 2.1rem);">
          Thank you! Your order is on the way.
        </h1>
        <p style="margin:0; color:var(--text-secondary); font-size:0.94rem;">
          You saved <strong>${formatINR(order.totalSavings)}</strong> on this Quickeee order.
        </p>

        <div class="receipt-grid">
          <div>
            <div class="receipt-label">Order ID</div>
            <div class="receipt-val">${esc(order.orderId)}</div>
          </div>
          <div>
            <div class="receipt-label">Amount Paid</div>
            <div class="receipt-val">${formatINR(order.amountPaid)}</div>
          </div>
          <div>
            <div class="receipt-label">Payment Method</div>
            <div class="receipt-val">${esc(order.paymentMethod)}</div>
          </div>
          <div>
            <div class="receipt-label">Date & Time</div>
            <div class="receipt-val">${esc(order.timestamp)}</div>
          </div>
          <div>
            <div class="receipt-label">Estimated Delivery</div>
            <div class="receipt-val" style="color:var(--success);">${esc(order.estimatedDelivery)}</div>
          </div>
          <div>
            <div class="receipt-label">Delivering To</div>
            <div class="receipt-val">${esc(order.address.label)} · ${esc(order.address.city)}</div>
          </div>
        </div>

        <div style="text-align:left; border:1px solid var(--border); border-radius:var(--radius-md); padding:14px 16px; margin-bottom:22px;">
          <div style="font-weight:700; font-size:0.9rem; margin-bottom:10px;">
            Items Summary (${order.items.length})
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${order.items
              .map(
                (item) => `
              <div style="display:flex; justify-content:space-between; font-size:0.86rem; color:var(--text-secondary);">
                <span><strong style="color:var(--navy-900);">${item.qty}×</strong> ${esc(item.brand)} ${esc(item.name)} (${esc(item.variant)})</span>
                <span style="font-weight:700; color:var(--navy-900);">${formatINR(item.lineTotal)}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="btn-secondary" id="download-receipt-btn">
            ⬇ Download Receipt
          </button>
          <button type="button" class="btn-primary-pill" id="continue-shopping-btn">
            <span>Continue Shopping</span>
            <span class="btn-lime-circle">→</span>
          </button>
        </div>
      </section>
    `;
  }

  function bindEvents(root, store) {
    const retryBtn = root.querySelector("#retry-payment-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        store.state.payment.failureReason = "";
        store.navigate("checkout");
      });
    }

    const contBtn = root.querySelector("#continue-shopping-btn");
    if (contBtn) {
      contBtn.addEventListener("click", () => {
        store.clearBagForNewOrder();
      });
    }

    const dlBtn = root.querySelector("#download-receipt-btn");
    if (dlBtn && store.state.lastOrder) {
      dlBtn.addEventListener("click", () => {
        const o = store.state.lastOrder;
        const lines = [
          "QUICKEEE. ORDER RECEIPT",
          "=======================",
          `Order ID:       ${o.orderId}`,
          `Date & Time:    ${o.timestamp}`,
          `Payment Method: ${o.paymentMethod}`,
          `Delivery Slot:  ${o.estimatedDelivery}`,
          `Deliver To:     ${o.address.name}, ${o.address.line1}, ${o.address.city} - ${o.address.pincode}`,
          "",
          "ITEMS:",
          ...o.items.map(
            (i) => `- ${i.qty}x ${i.brand} ${i.name} (${i.variant}) : ${formatINR(i.lineTotal)}`
          ),
          "",
          `Total Paid:     ${formatINR(o.amountPaid)}`,
          `Total Savings:  ${formatINR(o.totalSavings)}`,
        ].join("\n");

        const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${o.orderId}-receipt.txt`;
        a.click();
        URL.revokeObjectURL(url);
        store.pushToast("Receipt downloaded");
      });
    }
  }

  return { render, bindEvents };
})();
