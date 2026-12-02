(function () {
  // Light / Dark theme toggle
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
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
