"use strict";

/*
 * Page content. To add something, add one object to a list below;
 * the page sorts and draws it. Dates are "YYYY.MM". Leave out `end`
 * for something still going on.
 *
 * If an item breaks a rule (no title, end before start, bad month...),
 * the page shows the error instead of a half-drawn list.
 */
const PORTFOLIO_DATA = {
  timeline: [
    // Still going (shows "2027.01 – now"):
    // { title: "Company name", subtitle: "Role", start: "2027.01" },
    //
    // Finished (shows "2025.07 – 2025.08"; end must not be before start):
    // { title: "Company name", subtitle: "Intern", start: "2025.07", end: "2025.08" },
    {
      title: "Hankuk University of Foreign Studies",
      subtitle: "B.S. Computer Engineering",
      start: "2023.03",
    },
  ],

  projects: [
    // {
    //   name: "Project name",
    //   url: "https://github.com/jwp-kr/REPO",
    //   summary: "One or two plain sentences: what it does and what you learned building it.",
    //   year: 2026,
    //   tags: ["C", "Linux"],
    // },
  ],
};
