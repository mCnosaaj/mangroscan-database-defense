// Use the existing accessible slide picker as a compact hamburger navigation.
const slideButton = document.querySelector(".picker-toggle");
if (slideButton) {
  const navigation = slideButton.closest(".slide-picker");
  navigation.classList.add("burger-navigation");
  slideButton.setAttribute("aria-label", "Open slide navigation");
  slideButton.title = "Slide navigation";
  const currentSlide = document.createElement("span");
  currentSlide.className = "current-slide-title";
  currentSlide.setAttribute("aria-live", "polite");
  navigation.prepend(currentSlide);
  const syncSlideTitle = () => {
    currentSlide.textContent = slideButton.textContent
      .replace(/[▾•]/g, "")
      .trim();
    slideButton.setAttribute(
      "aria-label",
      slideButton.getAttribute("aria-expanded") === "true"
        ? "Close slide navigation"
        : "Open slide navigation",
    );
  };
  new MutationObserver(syncSlideTitle).observe(slideButton, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-expanded"],
  });
  syncSlideTitle();
}
// Preserve native table semantics; phone layouts show each field beside its label.
document
  .querySelectorAll("section.pm > table, section.pm > details > table")
  .forEach((table) => {
    const headings = [...table.querySelectorAll("thead th")].map((th) =>
      th.textContent.trim(),
    );
    if (!headings.length) return;
    table.classList.add("mobile-records");
    table.querySelectorAll("tbody tr").forEach((row) => {
      [...row.cells].forEach((cell, index) => {
        cell.dataset.label = headings[index] || "Details";
        const value = document.createElement("div");
        value.className = "cell-value";
        while (cell.firstChild) value.append(cell.firstChild);
        cell.append(value);
      });
    });
    const panel = document.createElement("div");
    panel.className = "table-viewport";
    panel.tabIndex = 0;
    panel.setAttribute("role", "region");
    panel.setAttribute(
      "aria-label",
      (table.closest("section").querySelector("h1")?.textContent || "Report") +
        " table",
    );
    table.before(panel);
    panel.append(table);
  });
/* motion v1 */
(function () {
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const groups = [
    ".stats>div",
    ".chain>span",
    ".counts>div",
    ".chipset>span",
    ".src",
    ".note",
    "ol>li",
    ".cover-path li",
  ];
  sections.forEach((s) => {
    groups.forEach((g) =>
      s.querySelectorAll(g).forEach((el, i) => el.style.setProperty("--i", i)),
    );
    s.querySelectorAll(":scope>table").forEach((t) =>
      t
        .querySelectorAll("tbody tr")
        .forEach((el, i) => el.style.setProperty("--i", i)),
    );
  });
  const bar = document.createElement("div");
  bar.id = "mgProgress";
  document.body.append(bar);
  let run = 0,
    last = -1;
  function count(section) {
    const id = ++run;
    section.querySelectorAll(".stats b,td.num:not(.txt)").forEach((el) => {
      const final = el.dataset.final || (el.dataset.final = el.textContent);
      if (!/^[0-9,]+$/.test(final)) return;
      const target = +final.replaceAll(",", "");
      if (calm || !target) {
        el.textContent = final;
        return;
      }
      const start = performance.now(),
        time = 900;
      (function step(now) {
        if (id !== run) {
          el.textContent = final;
          return;
        }
        const p = Math.min(1, (now - start) / time),
          v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        el.textContent = p < 1 ? v.toLocaleString("en-US") : final;
        if (p < 1) requestAnimationFrame(step);
      })(start);
    });
  }
  function arrive() {
    bar.style.width = ((pos + 1) / sections.length) * 100 + "%";
    if (pos !== last) {
      last = pos;
      count(sections[pos]);
    }
  }
  const baseShow = show;
  show = function (i) {
    baseShow(i);
    arrive();
  };
  arrive();
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".stats>div,.src");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
})();
/* end motion v1 */
