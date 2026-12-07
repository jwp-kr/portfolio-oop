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
    // { title: "Company name", subtitle: "Role", start: "2027.01" },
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
