/* =========================================================
   Quickeee. Utilities — INR Formatting, Totals, Validators
   ========================================================= */

window.QUICKEEE_UTILS = (() => {
  const FREE_DELIVERY_THRESHOLD = 999;
  const DELIVERY_FEE = 49;
  const COD_MAX_AMOUNT = 5000;

  function formatINR(amount) {
    const num = Math.round(Number(amount) || 0);
    return "₹" + num.toLocaleString("en-IN");
  }

  function calcDiscountPercent(price, mrp) {
    if (!mrp || mrp <= price) return 0;
    return Math.round(((mrp - price) / mrp) * 100);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getFallbackImage(title, brand) {
    const initials = (brand || title || "Q").slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#EFFCCB"/>
      <circle cx="200" cy="130" r="56" fill="#0D223D"/>
      <text x="200" y="144" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="36" fill="#A8F000">${initials}</text>
      <text x="200" y="225" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="16" fill="#0D223D">${esc((title || "Quickeee").slice(0, 26))}</text>
    </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function evaluateCoupon(coupon, bagSubtotal) {
    if (!coupon) {
      return { valid: false, discount: 0, reason: "Invalid coupon code." };
    }
    if (coupon.expired) {
      return {
        valid: false,
        discount: 0,
        reason: `Expired on ${coupon.expiry}`,
      };
    }
    if (bagSubtotal < coupon.minOrder) {
      const diff = coupon.minOrder - bagSubtotal;
      return {
        valid: false,
        discount: 0,
        reason: `Add ${formatINR(diff)} more to unlock`,
      };
    }

    let discount = 0;
    if (coupon.type === "flat") {
      discount = Math.min(coupon.value, bagSubtotal);
    } else if (coupon.type === "percent") {
      discount = Math.round((bagSubtotal * coupon.value) / 100);
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
      discount = Math.min(discount, bagSubtotal);
    }

    return { valid: true, discount, reason: "" };
  }

  function calculateTotals(bagItems, appliedCouponCode, couponsList) {
    const { PRODUCTS } = window.QUICKEEE_DATA;
    let totalMrp = 0;
    let bagSubtotal = 0;
    let totalItems = 0;

    const resolvedItems = [];

    for (const item of bagItems) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) continue;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const qty = Math.max(1, Number(item.qty) || 1);

      const lineMrp = variant.mrp * qty;
      const lineTotal = variant.price * qty;

      totalMrp += lineMrp;
      bagSubtotal += lineTotal;
      totalItems += qty;

      resolvedItems.push({
        key: `${product.id}__${variant.id}`,
        product,
        variant,
        qty,
        lineMrp,
        lineTotal,
        discountPercent: calcDiscountPercent(variant.price, variant.mrp),
      });
    }

    const productDiscount = Math.max(0, totalMrp - bagSubtotal);

    let appliedCoupon = null;
    let couponDiscount = 0;
    let couponAutoRemovedReason = "";

    if (appliedCouponCode) {
      const found = couponsList.find(
        (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase()
      );
      if (found) {
        const evalRes = evaluateCoupon(found, bagSubtotal);
        if (evalRes.valid) {
          appliedCoupon = found;
          couponDiscount = evalRes.discount;
        } else {
          couponAutoRemovedReason = `${found.code} removed: ${evalRes.reason}`;
        }
      }
    }

    const deliveryFee =
      bagSubtotal === 0 || bagSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

    const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - bagSubtotal);
    const deliveryProgress =
      bagSubtotal === 0
        ? 0
        : Math.min(100, Math.round((bagSubtotal / FREE_DELIVERY_THRESHOLD) * 100));

    const amountPayable = Math.max(0, bagSubtotal - couponDiscount + deliveryFee);
    const totalSavings = productDiscount + couponDiscount + (bagSubtotal >= FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0);

    return {
      resolvedItems,
      totalItems,
      totalMrp,
      bagSubtotal,
      productDiscount,
      appliedCoupon,
      couponDiscount,
      couponAutoRemovedReason,
      deliveryFee,
      amountToFreeDelivery,
      deliveryProgress,
      amountPayable,
      totalSavings,
      codEligible: amountPayable < COD_MAX_AMOUNT,
    };
  }

  function findBestCouponCode(bagSubtotal, couponsList) {
    let bestCode = null;
    let bestDiscount = 0;
    for (const c of couponsList) {
      const res = evaluateCoupon(c, bagSubtotal);
      if (res.valid && res.discount > bestDiscount) {
        bestDiscount = res.discount;
        bestCode = c.code;
      }
    }
    return bestCode;
  }

  /* ---------- Payment & Address Validators ---------- */
  function validateUpiId(upi) {
    const val = (upi || "").trim();
    if (!val) return { valid: false, error: "Enter your UPI ID (e.g. name@okaxis)" };
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(val)) {
      return { valid: false, error: "Use a valid UPI format like name@okhdfc" };
    }
    return { valid: true, error: "" };
  }

  function detectCardBrand(rawDigits) {
    const digits = (rawDigits || "").replace(/\D/g, "");
    if (!digits) return "";
    if (/^4/.test(digits)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
    if (/^(60|6521|6522|508|81|82)/.test(digits)) return "RuPay";
    return "Card";
  }

  function formatCardNumber(value) {
    const digits = (value || "").replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiry(value) {
    const digits = (value || "").replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      return digits.slice(0, 2) + "/" + digits.slice(2);
    }
    return digits;
  }

  function validateCardForm({ number, expiry, cvv, name }) {
    const digits = (number || "").replace(/\D/g, "");
    const numOk = digits.length === 16;

    let expOk = false;
    const expMatch = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec((expiry || "").trim());
    if (expMatch) {
      const mm = parseInt(expMatch[1], 10);
      const yy = 2000 + parseInt(expMatch[2], 10);
      const now = new Date();
      const curY = now.getFullYear();
      const curM = now.getMonth() + 1;
      expOk = yy > curY || (yy === curY && mm >= curM);
    }

    const cvvDigits = (cvv || "").replace(/\D/g, "");
    const cvvOk = cvvDigits.length >= 3 && cvvDigits.length <= 4;
    const nameOk = (name || "").trim().length >= 2;

    return {
      valid: numOk && expOk && cvvOk && nameOk,
      numOk,
      expOk,
      cvvOk,
      nameOk,
    };
  }

  return {
    FREE_DELIVERY_THRESHOLD,
    DELIVERY_FEE,
    COD_MAX_AMOUNT,
    formatINR,
    calcDiscountPercent,
    esc,
    getFallbackImage,
    evaluateCoupon,
    calculateTotals,
    findBestCouponCode,
    validateUpiId,
    detectCardBrand,
    formatCardNumber,
    formatExpiry,
    validateCardForm,
  };
})();
