/* =========================================================
   Quickeee. App Bootstrap & Hash Router
   ========================================================= */

(() => {
  const store = window.QUICKEEE_STATE;
  const { renderHeader } = window.QUICKEEE_COMPONENTS;
  const screens = window.QUICKEEE_SCREENS;

  const appRoot = document.getElementById("app");

  function render() {
    const activeEl = document.activeElement;
    const wasSearchFocused = activeEl && activeEl.id === "global-search";
    const selectionStart = wasSearchFocused ? activeEl.selectionStart : null;
    const selectionEnd = wasSearchFocused ? activeEl.selectionEnd : null;

    const totals = store.getTotals();
    const screenModule = screens[store.state.screen] || screens.listing;

    appRoot.innerHTML = `
      ${renderHeader(store.state, totals)}
      <main class="main-container" id="main-content">
        ${screenModule.render(store.state, totals)}
      </main>
    `;

    bindGlobalHeaderEvents();
    screenModule.bindEvents(appRoot, store);

    if (wasSearchFocused) {
      const nextSearch = document.getElementById("global-search");
      if (nextSearch) {
        nextSearch.focus();
        if (selectionStart !== null && selectionEnd !== null) {
          nextSearch.setSelectionRange(selectionStart, selectionEnd);
        }
      }
    }
  }

  function bindGlobalHeaderEvents() {
    appRoot.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        store.navigate(btn.getAttribute("data-nav"));
      });
    });

    const searchInput = document.getElementById("global-search");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        store.state.searchQuery = e.target.value;
        if (store.state.screen !== "listing") {
          store.navigate("listing");
        } else {
          store.notify();
        }
      });
    }

    const clearBtn = document.getElementById("clear-search-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        store.state.searchQuery = "";
        store.notify();
      });
    }

    const wishBtn = document.getElementById("toggle-wishlist-filter");
    if (wishBtn) {
      wishBtn.addEventListener("click", () => {
        store.state.showWishlistOnly = !store.state.showWishlistOnly;
        if (store.state.screen !== "listing") {
          store.navigate("listing");
        } else {
          store.notify();
        }
      });
    }
  }

  function syncRouteFromHash() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    if (hash) {
      store.navigate(hash, false);
    }
  }

  store.subscribe(render);
  window.addEventListener("hashchange", syncRouteFromHash);

  syncRouteFromHash();
  render();

  setTimeout(() => {
    store.state.isLoading = false;
    store.notify();
  }, 350);
})();
