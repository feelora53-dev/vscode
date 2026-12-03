const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav?.classList.toggle("is-open", !isExpanded);
});

const citySearch = document.querySelector("#city-search");
const cityCards = [...document.querySelectorAll(".city-card")];
const emptyState = document.querySelector("#empty-state");

citySearch?.addEventListener("input", () => {
  const query = citySearch.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  for (const card of cityCards) {
    const matches = card.textContent.toLocaleLowerCase().includes(query);
    card.hidden = !matches;
    visibleCount += Number(matches);
  }

  if (emptyState) {
    emptyState.hidden = visibleCount > 0;
  }
});

for (const year of document.querySelectorAll("[data-year]")) {
  year.textContent = String(new Date().getFullYear());
}
