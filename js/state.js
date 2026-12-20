/* =========================================================
   Quickeee. Central State Store with localStorage Persistence
   ========================================================= */

window.QUICKEEE_STATE = (() => {
  const STORAGE_KEY = "quickeee_store_v1";

  const { INITIAL_ADDRESSES, DELIVERY_SLOTS, COUPONS } = window.QUICKEEE_DATA;
  const { calculateTotals } = window.QUICKEEE_UTILS;

  const defaultPersisted = {
    bag: [
      { productId: "p-chips-04", variantId: "v-160g", qty: 2 },
      { productId: "p-brew-07", variantId: "v-6pack", qty: 1 },
    ],
    wishlist: ["p-matcha-09"],
    appliedCoupon: null,
    addresses: INITIAL_ADDRESSES,
    selectedAddressId: INITIAL_ADDRESSES[0].id,
    selectedSlotId: DELIVERY_SLOTS[0].id,
    lastPaymentMethod: "upi",
    lastOrder: null,
  };

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultPersisted };
      const parsed = JSON.parse(raw);
      return {
        ...defaultPersisted,
        ...parsed,
        bag: Array.isArray(parsed.bag) ? parsed.bag : defaultPersisted.bag,
        wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
        addresses:
          Array.isArray(parsed.addresses) && parsed.addresses.length
            ? parsed.addresses
            : INITIAL_ADDRESSES,
      };
    } catch {
      return { ...defaultPersisted };
    }
  }

  const persisted = loadPersisted();

  const state = {
    screen: "listing", // listing | bag | coupons | checkout | success
    isLoading: true,
    searchQuery: "",
    selectedCategory: "all",
    sortBy: "featured", // featured | price-asc | price-desc | discount-desc
    priceFilter: "all", // all | under-200 | 200-500 | above-500
    showWishlistOnly: false,
    selectedVariants: {}, // { productId: variantId }
    ...persisted,
    payment: {
      method: persisted.lastPaymentMethod || "upi", // upi | card | netbanking | cod
      upiApp: "gpay",
      upiId: "",
      savedCardId: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvv: "",
      cardName: "",
      bank: "HDFC Bank",
      isProcessing: false,
      failureReason: "",
    },
  };

  const listeners = new Set();
  const toasts = [];
  let toastIdSeq = 1;

  function save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          bag: state.bag,
          wishlist: state.wishlist,
          appliedCoupon: state.appliedCoupon,
          addresses: state.addresses,
          selectedAddressId: state.selectedAddressId,
          selectedSlotId: state.selectedSlotId,
          lastPaymentMethod: state.payment.method,
          lastOrder: state.lastOrder,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  function notify() {
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getTotals() {
    const totals = calculateTotals(state.bag, state.appliedCoupon, COUPONS);
    if (totals.couponAutoRemovedReason && state.appliedCoupon) {
      state.appliedCoupon = null;
      save();
      pushToast(totals.couponAutoRemovedReason);
    }
    return totals;
  }

  function pushToast(message, undoAction = null) {
    const id = toastIdSeq++;
    toasts.push({ id, message, undoAction });
    renderToasts();
    setTimeout(() => {
      const idx = toasts.findIndex((t) => t.id === id);
      if (idx !== -1) {
        toasts.splice(idx, 1);
        renderToasts();
      }
    }, 4500);
  }

  function renderToasts() {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const { esc } = window.QUICKEEE_UTILS;
    root.innerHTML = toasts
      .map(
        (t) => `
        <div class="toast-item" role="status">
          <span>${esc(t.message)}</span>
          ${
            t.undoAction
              ? `<button type="button" class="toast-undo-btn" data-toast-undo="${t.id}">Undo</button>`
              : ""
          }
        </div>`
      )
      .join("");

    root.querySelectorAll("[data-toast-undo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-toast-undo"));
        const idx = toasts.findIndex((t) => t.id === id);
        if (idx !== -1 && toasts[idx].undoAction) {
          toasts[idx].undoAction();
          toasts.splice(idx, 1);
          renderToasts();
        }
      });
    });
  }

  function navigate(screen, updateHash = true) {
    const allowed = ["listing", "bag", "coupons", "checkout", "success"];
    if (!allowed.includes(screen)) screen = "listing";
    if (screen === "checkout" && state.bag.length === 0) {
      pushToast("Add at least one item to your bag before checkout.");
      screen = "bag";
    }
    if (screen === "success" && !state.lastOrder && !state.payment.failureReason) {
      screen = "listing";
    }
    state.screen = screen;
    if (updateHash) {
      window.location.hash = `#/${screen}`;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    notify();
  }

  function addToBag(productId, variantId) {
    const existing = state.bag.find(
      (i) => i.productId === productId && i.variantId === variantId
    );
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ productId, variantId, qty: 1 });
    }
    save();
    notify();
  }

  function updateBagQty(productId, variantId, delta) {
    const idx = state.bag.findIndex(
      (i) => i.productId === productId && i.variantId === variantId
    );
    if (idx === -1) return;
    const item = state.bag[idx];
    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      removeFromBag(productId, variantId);
      return;
    }
    item.qty = nextQty;
    save();
    notify();
  }

  function changeBagVariant(productId, oldVariantId, newVariantId) {
    if (oldVariantId === newVariantId) return;
    const idx = state.bag.findIndex(
      (i) => i.productId === productId && i.variantId === oldVariantId
    );
    if (idx === -1) return;

    const moving = state.bag[idx];
    const target = state.bag.find(
      (i) => i.productId === productId && i.variantId === newVariantId
    );
    if (target) {
      target.qty += moving.qty;
      state.bag.splice(idx, 1);
    } else {
      moving.variantId = newVariantId;
    }
    save();
    pushToast("Variant updated in bag");
    notify();
  }

  function removeFromBag(productId, variantId, silent = false) {
    const idx = state.bag.findIndex(
      (i) => i.productId === productId && i.variantId === variantId
    );
    if (idx === -1) return;
    const [removed] = state.bag.splice(idx, 1);
    save();
    if (!silent) {
      pushToast("Item removed from bag", () => {
        state.bag.splice(idx, 0, removed);
        save();
        notify();
      });
    }
    notify();
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      pushToast("Saved to wishlist");
    } else {
      state.wishlist.splice(idx, 1);
    }
    save();
    notify();
  }

  function applyCoupon(code) {
    state.appliedCoupon = code;
    save();
    notify();
  }

  function removeCoupon() {
    state.appliedCoupon = null;
    save();
    pushToast("Coupon removed");
    notify();
  }

  function addAddress(address) {
    const newAddr = { ...address, id: "addr-" + Date.now() };
    state.addresses.unshift(newAddr);
    state.selectedAddressId = newAddr.id;
    save();
    pushToast("Delivery address added");
    notify();
  }

  function clearBagForNewOrder() {
    state.bag = [];
    state.appliedCoupon = null;
    state.payment.failureReason = "";
    save();
    navigate("listing");
  }

  return {
    state,
    subscribe,
    notify,
    save,
    getTotals,
    pushToast,
    navigate,
    addToBag,
    updateBagQty,
    changeBagVariant,
    removeFromBag,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    addAddress,
    clearBagForNewOrder,
  };
})();
