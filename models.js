"use strict";

/*
 * Domain objects for the portfolio. They know nothing about the page;
 * view.js asks them for data and draws it.
 *
 * Every object checks its input in the constructor and throws if it is
 * invalid, so an invalid object never exists. Fields are private (#), so
 * nothing outside can break those rules after construction.
 */

/** A calendar month such as 2023.03. Immutable. */
class YearMonth {
  #year;
  #month;

  constructor(year, month) {
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      throw new RangeError(`Year must be 1900-2100, got ${year}`);
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new RangeError(`Month must be 1-12, got ${month}`);
    }
    this.#year = year;
    this.#month = month;
    Object.freeze(this);
  }

  /** Reads "YYYY.MM", the format used in data.js. */
  static parse(text) {
    const match = /^(\d{4})\.(\d{2})$/.exec(String(text).trim());
    if (!match) {
      throw new TypeError(`Expected YYYY.MM, got "${text}"`);
    }
    return new YearMonth(Number(match[1]), Number(match[2]));
  }

  /** Accepts a YearMonth as is, or parses a string. */
  static from(value) {
    return value instanceof YearMonth ? value : YearMonth.parse(value);
  }

  get year() { return this.#year; }
  get month() { return this.#month; }

  /** Negative if this is earlier than other, 0 if same, positive if later. */
  compareTo(other) {
    return (this.#year - other.year) * 12 + (this.#month - other.month);
  }

  toString() {
    return `${this.#year}.${String(this.#month).padStart(2, "0")}`;
  }
}

/** One row of the timeline: a school or a job. Immutable. */
class TimelineEntry {
  #title;
  #subtitle;
  #start;
  #end; // null means "now"

  constructor({ title, subtitle = "", start, end = null }) {
    const cleanTitle = String(title ?? "").trim();
    if (!cleanTitle) {
      throw new TypeError("Timeline entry needs a title");
    }
    const startMonth = YearMonth.from(start);
    const endMonth = end === null ? null : YearMonth.from(end);
    if (endMonth && endMonth.compareTo(startMonth) < 0) {
      throw new RangeError(`"${cleanTitle}" ends (${endMonth}) before it starts (${startMonth})`);
    }

    this.#title = cleanTitle;
    this.#subtitle = String(subtitle ?? "").trim();
    this.#start = startMonth;
    this.#end = endMonth;
    Object.freeze(this);
  }

  get title() { return this.#title; }
  get subtitle() { return this.#subtitle; }
  get start() { return this.#start; }
  get end() { return this.#end; }
  get isOngoing() { return this.#end === null; }

  /** "2023.03 – now" or "2023.03 – 2025.02". */
  get periodLabel() {
    return `${this.#start} – ${this.isOngoing ? "now" : this.#end}`;
  }

  /** Sort order for the timeline: ongoing entries first, then newer starts first. */
  static byRecency(a, b) {
    if (a.isOngoing !== b.isOngoing) {
      return a.isOngoing ? -1 : 1;
    }
    return b.start.compareTo(a.start);
  }
}

/** The ordered list of timeline entries. */
class Timeline {
  #entries = [];

  /**
   * Builds a timeline from plain data. All or nothing: if any item is
   * invalid, this throws and no timeline is made.
   */
  static fromData(items) {
    const entries = items.map((item) => new TimelineEntry(item));
    const timeline = new Timeline();
    entries.forEach((entry) => timeline.add(entry));
    return timeline;
  }

  /** Adds an entry and keeps the list sorted. Rejects anything that is not an entry. */
  add(entry) {
    if (!(entry instanceof TimelineEntry)) {
      throw new TypeError("Timeline.add expects a TimelineEntry");
    }
    this.#entries.push(entry);
    this.#entries.sort(TimelineEntry.byRecency);
    return this;
  }

  /** A copy, so callers cannot reorder or remove the real entries. */
  get entries() { return [...this.#entries]; }
  get size() { return this.#entries.length; }
}

/** One project card. Immutable. */
class Project {
  #name;
  #url;
  #summary;
  #year;
  #tags;

  constructor({ name, url = "", summary = "", year, tags = [] }) {
    const cleanName = String(name ?? "").trim();
    if (!cleanName) {
      throw new TypeError("Project needs a name");
    }
    const cleanUrl = String(url ?? "").trim();
    // Only https links, so data cannot sneak in a javascript: link.
    if (cleanUrl && !cleanUrl.startsWith("https://")) {
      throw new TypeError(`Project link must start with https://, got "${cleanUrl}"`);
    }
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      throw new RangeError(`"${cleanName}" needs a year between 1900 and 2100`);
    }
    if (!Array.isArray(tags)) {
      throw new TypeError(`"${cleanName}" tags must be a list`);
    }
    // Trim, drop blanks, drop repeats.
    const cleanTags = [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))];

    this.#name = cleanName;
    this.#url = cleanUrl;
    this.#summary = String(summary ?? "").trim();
    this.#year = year;
    this.#tags = Object.freeze(cleanTags);
    Object.freeze(this);
  }

  get name() { return this.#name; }
  get url() { return this.#url; }
  get summary() { return this.#summary; }
  get year() { return this.#year; }
  get tags() { return this.#tags; }

  hasTag(tag) {
    return this.#tags.includes(tag);
  }
}

/** All projects plus the current tag filter. */
class ProjectList {
  #projects = [];
  #activeTag = null; // null means no filter

  /** All or nothing, like Timeline.fromData. */
  static fromData(items) {
    const projects = items.map((item) => new Project(item));
    const list = new ProjectList();
    projects.forEach((project) => list.add(project));
    return list;
  }

  /** Adds a project; newer years first, same year keeps the order added. */
  add(project) {
    if (!(project instanceof Project)) {
      throw new TypeError("ProjectList.add expects a Project");
    }
    this.#projects.push(project);
    this.#projects.sort((a, b) => b.year - a.year);
    return this;
  }

  /** Every tag used by any project, alphabetical. */
  get tags() {
    const all = new Set(this.#projects.flatMap((project) => project.tags));
    return [...all].sort((a, b) => a.localeCompare(b));
  }

  get activeTag() { return this.#activeTag; }

  /**
   * Shows only projects with this tag. An unknown tag is rejected and the
   * current filter stays as it was.
   */
  filterBy(tag) {
    if (!this.tags.includes(tag)) {
      throw new RangeError(`No project has the tag "${tag}"`);
    }
    this.#activeTag = tag;
    return this;
  }

  /** Back to the full list, in the original order. */
  clearFilter() {
    this.#activeTag = null;
    return this;
  }

  /** Projects that pass the current filter. A copy. */
  get visible() {
    if (this.#activeTag === null) {
      return [...this.#projects];
    }
    return this.#projects.filter((project) => project.hasTag(this.#activeTag));
  }

  get size() { return this.#projects.length; }
}
