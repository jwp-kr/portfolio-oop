"use strict";

/* Builds the objects from data.js and draws the page. */
(function start() {
  const timelineEl = document.getElementById("timeline");
  try {
    const view = new PortfolioView({
      timeline: Timeline.fromData(PORTFOLIO_DATA.timeline),
      projects: ProjectList.fromData(PORTFOLIO_DATA.projects),
      timelineEl,
      filterEl: document.getElementById("project-filter"),
      projectsEl: document.getElementById("project-list"),
    });
    view.render();
  } catch (error) {
    // Bad data: say so plainly rather than show a partial list.
    console.error(error);
    const li = document.createElement("li");
    li.className = "error";
    li.textContent = `Could not load the page data: ${error.message}`;
    timelineEl.replaceChildren(li);
  }
})();
