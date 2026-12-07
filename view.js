"use strict";

/*
 * Draws the timeline and project list into the page and passes tag
 * button clicks to the ProjectList. It never changes data itself.
 *
 * Text goes in with textContent, never innerHTML, so data cannot inject markup.
 */
class PortfolioView {
  #timeline;
  #projects;
  #timelineEl;
  #filterEl;
  #projectsEl;

  constructor({ timeline, projects, timelineEl, filterEl, projectsEl }) {
    if (!(timeline instanceof Timeline) || !(projects instanceof ProjectList)) {
      throw new TypeError("PortfolioView needs a Timeline and a ProjectList");
    }
    if (!timelineEl || !filterEl || !projectsEl) {
      throw new TypeError("PortfolioView needs all three page elements");
    }
    this.#timeline = timeline;
    this.#projects = projects;
    this.#timelineEl = timelineEl;
    this.#filterEl = filterEl;
    this.#projectsEl = projectsEl;
  }

  render() {
    this.#renderTimeline();
    this.#renderFilter();
    this.#renderProjects();
  }

  /** Called by the tag buttons. null means "All". */
  selectTag(tag) {
    if (tag === null) {
      this.#projects.clearFilter();
    } else {
      this.#projects.filterBy(tag);
    }
    this.#renderFilter();
    this.#renderProjects();
  }

  #renderTimeline() {
    const items = this.#timeline.entries.map((entry) => {
      const li = el("li");
      li.append(
        el("span", { className: "when", text: entry.periodLabel }),
        el("p", { text: entry.title }),
      );
      if (entry.subtitle) {
        li.append(el("p", { className: "muted", text: entry.subtitle }));
      }
      return li;
    });
    this.#timelineEl.replaceChildren(...items);
  }

  #renderFilter() {
    const tags = this.#projects.tags;
    // A filter with nothing to choose from is just noise.
    this.#filterEl.hidden = tags.length === 0;
    const active = this.#projects.activeTag;

    const buttons = [null, ...tags].map((tag) => {
      const button = el("button", { text: tag ?? "All" });
      button.type = "button";
      button.setAttribute("aria-pressed", String(tag === active));
      button.addEventListener("click", () => this.selectTag(tag));
      return button;
    });
    this.#filterEl.replaceChildren(...buttons);
  }

  #renderProjects() {
    const projects = this.#projects.visible;
    if (projects.length === 0) {
      const p = el("p", { text: "In progress. Code so far is on " });
      const link = el("a", { text: "GitHub" });
      link.href = "https://github.com/jwp-kr";
      p.append(link, ".");
      this.#projectsEl.replaceChildren(p);
      return;
    }

    const cards = projects.map((project) => {
      const card = el("div", { className: "entry" });
      const title = el("p", { className: "entry-title" });
      if (project.url) {
        const link = el("a", { text: project.name });
        link.href = project.url;
        title.append(link);
      } else {
        title.textContent = project.name;
      }
      card.append(title);
      if (project.summary) {
        card.append(el("p", { text: project.summary }));
      }
      card.append(el("p", { className: "muted", text: [...project.tags, project.year].join(" · ") }));
      return card;
    });
    this.#projectsEl.replaceChildren(...cards);
  }
}

/** Small helper: el("p", { className: "muted", text: "hi" }). */
function el(tag, { className, text } = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
