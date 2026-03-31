(() => {
  const root = document.querySelector(".premium-layout");
  const sidebar = document.querySelector("[data-collapsible-sidebar]");
  const toggle = document.querySelector("[data-sidebar-toggle]");
  if (!root || !sidebar || !toggle) return;

  const storageKey = "jm-sidebar-collapsed";
  const setCollapsed = (collapsed) => {
    root.classList.toggle("is-sidebar-collapsed", collapsed);
    toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
    toggle.setAttribute("aria-label", collapsed ? "Expand menu" : "Collapse menu");
    try {
      localStorage.setItem(storageKey, collapsed ? "1" : "0");
    } catch (e) {}
  };

  let isCollapsed = false;
  try {
    isCollapsed = localStorage.getItem(storageKey) === "1";
  } catch (e) {}
  setCollapsed(isCollapsed);

  toggle.addEventListener("click", () => {
    isCollapsed = !isCollapsed;
    setCollapsed(isCollapsed);
  });
})();
