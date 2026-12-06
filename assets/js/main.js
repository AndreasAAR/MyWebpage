(function () {
  function syncEmbedFrames(theme, isInitial) {
    const frames = document.querySelectorAll("iframe.embed-frame[data-embed-src]");
    frames.forEach(function (frame) {
      const baseSrc = frame.getAttribute("data-embed-src");
      if (!baseSrc) return;
      if (isInitial) {
        const sep = baseSrc.includes("?") ? "&" : "?";
        const nextSrc = baseSrc + sep + "theme=" + encodeURIComponent(theme);
        if (frame.getAttribute("src") !== nextSrc) {
          frame.setAttribute("src", nextSrc);
        }
      } else if (frame.contentWindow) {
        frame.contentWindow.postMessage({ type: "theme-sync", theme: theme }, "*");
      }
    });
  }

  // Initial theme sync for embedded frames
  const initialTheme = document.documentElement.getAttribute("data-theme") || "light";
  syncEmbedFrames(initialTheme, true);

  // Light / Dark theme toggle
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      syncEmbedFrames(next, false);
    });
  }

  // Pokédex category filter
  const filterBtns = document.querySelectorAll("[data-filter]");
  const pokeCards = document.querySelectorAll(".poke-card[data-category]");
  if (filterBtns.length && pokeCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const selected = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        pokeCards.forEach(function (card) {
          const cat = card.getAttribute("data-category");
          const show = selected === "all" || cat === selected;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }
})();
