/* XPECTO site settings. */

/* The six clans (departments). id is used by crew members' clan field. */
window.XPECTO_CLANS = [
  {id: "core", name: "Captains", what: "Core team", c: "#c0392b", e: "anchor", blurb: "keeps the whole fleet pointed the same way"},
  {id: "tech", name: "Shipwrights", what: "Web and tech", c: "#1f6fb0", e: "gear", blurb: "builds and patches everything you click on"},
  {id: "design", name: "Mapmakers", what: "Design", c: "#7a4bb0", e: "quill", blurb: "draws every poster, sail and sign"},
  {id: "events", name: "Deckhands", what: "Events", c: "#c27a08", e: "lantern", blurb: "runs the stages, the clocks and the chaos"},
  {id: "pr", name: "Lookouts", what: "Publicity and social", c: "#1f8a58", e: "horn", blurb: "shouts about XPECTO from every mast"},
  {id: "spons", name: "Quartermasters", what: "Sponsorship", c: "#b23a6e", e: "coin", blurb: "fills the treasury so the fest can sail"},
];

/* Animation slots: drop any animated file onto a page.
 * src:   path to a GIF, PNG/WebP, MP4/WebM video, or a Lottie .json (Lottie loads automatically).
 * where: 'surface' (sky and sea at the top), 'deep' (the underwater part) or 'screen' (fixed on screen).
 * x, y:  position as CSS values ('20%', '120px'); the file is centred on that point.
 * w:     width in px or any CSS value. float: false to stop it bobbing. speed: bob duration in seconds.
 * link:  optional URL to open when it is clicked. */
window.XPECTO_SITE = {
  fx: {
    teams: [
      // { src: 'assets/fx/parrot.json', where: 'surface', x: '82%', y: '38%', w: 180 },
      // { src: 'assets/fx/turtle.webm', where: 'deep', x: '12%', y: '420px', w: 220, speed: 9 },
    ],
    merch: [
      // { src: 'assets/fx/coins.gif', where: 'surface', x: '18%', y: '30%', w: 140 },
    ],
    sea: [
      // { src: 'assets/fx/compass.json', where: 'screen', x: '92%', y: '86%', w: 90, float: false },
    ],
  },
};
