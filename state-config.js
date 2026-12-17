/* State configuration for the State NAEP Microsite Kit. This is the only file a state edits by hand (or through the setup tool). */
window.STATE_CONFIG = {
  schema: "naep-state-kit/config@1",
  /* demo: true marks the whole site as a mock-up: a banner label and a tag that stays on screen. A state sets it to false for its own edition. */
  demo: true,
  state: { code: "MT", name: "Montana", agency: "Montana Office of Public Instruction", agencyShort: "OPI" },
  site: {
    title: "Montana and the Nation's Report Card",
    publisher: "Mock-up for the Next Gen NAEP design sprint",
    /* Optional link back to the page that hosts this site. A state would point it at its own assessment page. */
    home: { href: "https://ndadey.github.io/naep_design_sprint2/", label: "Next Gen NAEP prototypes" },
    banner: "Mock-up. Not an official report. Built for the Next Gen NAEP design sprint to show what a state agency could deploy. Montana is the worked example. This is not a publication of the Montana Office of Public Instruction, the National Center for Education Statistics or the National Assessment Governing Board."
  },
  nextRelease: {
    label: "2026 results",
    when: "February 25, 2027",
    whenShort: "Feb. 25, 2027",   /* for chart labels, where room is tight */
    note: "The National Assessment Governing Board has set February 25, 2027 for the release of the 2026 results in grade 4 and grade 8 mathematics and reading. NCES has said the 2026 assessments are the first given under new frameworks, with results for the nation, the states and more than 20 urban districts.",
    source: "National Assessment Governing Board",
    sourceUrl: "https://nagb.gov/naep/the-nations-report-card.html"
  },
  peers: [
    { id: "neighbors", label: "Neighboring states", members: ["ID", "WY", "ND", "SD"] }
  ],
  /* State-test aggregates. In a live deployment the state supplies and confirms these. */
  stateTest: {
    status: "unconfirmed",
    statusNote: "Transcribed for this prototype from OPI's published assessment overviews. Year alignment assumes no spring 2020 administration. Not confirmed by the state.",
    metric: "Percent of students at or above Proficient",
    subjectMap: { M: "Mathematics", R: "English language arts" },
    /* One current test. An earlier test is kept only as closed history behind a break. Each test has its own base year. */
    current: "mast",
    programs: {
      mast: { name: "MAST", short: "MAST", baseYear: 2025,
        note: "OPI has reported a second statewide year. Statewide, ELA proficiency went from 43.1% to 45.6% and math proficiency from 36.9% to 40.5% between spring 2025 and spring 2026. Those figures are not by grade, and this file holds by-grade figures for spring 2025 only.",
        noteSource: { label: "OPI news release, November 12, 2026", url: "https://content.govdelivery.com/accounts/MTOPI/bulletins/432634e" } },
      sbac: { name: "Smarter Balanced", short: "Smarter Balanced", baseYear: 2019, closed: true }
    },
    flags: {
      partial: "In 2023-24 about 54% of grade 3 to 8 students took Smarter Balanced: those in schools outside the MAST pilot. That is not the same population as earlier years."
    },
    regimes: [
      { year: 2025, label: "MAST becomes the statewide test", note: "OPI describes 2024-25 as a new baseline for measuring future progress." }
    ],
    series: {
      G4M: [ {y:2019,p:45.5,prog:"sbac"}, {y:2021,p:40.0,prog:"sbac"}, {y:2022,p:41.8,prog:"sbac"}, {y:2023,p:44.9,prog:"sbac"}, {y:2024,p:44.6,prog:"sbac",flag:"partial"}, {y:2025,p:37.9,prog:"mast"} ],
      G8M: [ {y:2019,p:36.6,prog:"sbac"}, {y:2021,p:31.4,prog:"sbac"}, {y:2022,p:30.6,prog:"sbac"}, {y:2023,p:32.1,prog:"sbac"}, {y:2024,p:33.7,prog:"sbac",flag:"partial"}, {y:2025,p:38.6,prog:"mast"} ],
      G4R: [ {y:2019,p:47.3,prog:"sbac"}, {y:2021,p:46.1,prog:"sbac"}, {y:2022,p:45.8,prog:"sbac"}, {y:2023,p:46.3,prog:"sbac"}, {y:2024,p:46.6,prog:"sbac",flag:"partial"}, {y:2025,p:45.3,prog:"mast"} ],
      G8R: [ {y:2019,p:47.8,prog:"sbac"}, {y:2021,p:47.8,prog:"sbac"}, {y:2022,p:45.6,prog:"sbac"}, {y:2023,p:45.3,prog:"sbac"}, {y:2024,p:42.9,prog:"sbac",flag:"partial"}, {y:2025,p:44.2,prog:"mast"} ]
    },
    sources: [
      { label: "OPI, 2023-2024 Assessment Data Overview", url: "https://opi.mt.gov/Portals/182/Page%20Files/Statewide%20Testing/Landing%20Page/2023-2024_Assessment_Data_Overview.pdf" },
      { label: "OPI assessment overview to the Education Interim Committee, November 2026", url: "https://archive.legmt.gov/content/Committees/Interim/2025-2026/EDIC/Nov-2026/OPI-assessment-overview.pdf" }
    ]
  },
  /* Published values the conformance check compares this site against. Read from the NCES 2024 State Snapshot Reports for Montana. */
  reference: {
    label: "NCES 2024 State Snapshot Reports",
    cells: {
      G4M: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024219MT4.pdf", score: 238, nation: 237, vsNation: "E", vsPrior: "E", ap: 40, higher: 14, lower: 4, nsd: 33 },
      G8M: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024219MT8.pdf", score: 279, nation: 272, vsNation: "H", vsPrior: "E", ap: 32, higher: 29, lower: 2, nsd: 20 },
      G4R: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024220MT4.pdf", score: 217, nation: 214, vsNation: "H", vsPrior: "E", ap: 32, higher: 16, lower: 4, nsd: 31 },
      G8R: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024220MT8.pdf", score: 261, nation: 257, vsNation: "H", vsPrior: "E", ap: 31, higher: 23, lower: 3, nsd: 25 }
    }
  },
  /* Initiatives the state wants readers to see against the NAEP timeline. Empty in the prototype. */
  initiatives: [],
  /* State-written statements. They pass the same wording checks as the built-in language. Empty in the prototype. */
  statements: []
};
