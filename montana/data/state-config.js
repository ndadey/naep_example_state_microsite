/* State configuration for the NAEP state microsite.
 *
 * Everything on the site that is specific to one state and is NOT a NAEP score lives here.
 * NAEP scores, standard errors and significance tests live in naep-data.js (window.NAEP_DATA).
 * The page templates and assets/*.js contain no state names and no numbers.
 *
 * Every fact below carries a `src` id that points into `sources`. A fact with `assumed: true`
 * could not be confirmed at a primary source and is shown on the site with that label.
 *
 * To make this site for another state: replace this file and naep-data.js. Nothing else changes.
 */
window.STATE_CONFIG = {
  schema: "naep-state-kit/config@1",

  state: {
    code: "MT",
    name: "Montana",
    agency: "Montana Office of Public Instruction",
    agencyShort: "OPI"
  },

  site: {
    title: "Montana on NAEP",
    publisher: "Mock-up for the Next Gen NAEP design sprint",
    /* What this site is. `status` is the label shown at the top of every page, beside the site name (which
       stays on screen), in the footer, at the end of each page title and under every view in print.
       `banner` follows it at the top of the page and in the footer. `statusShort` takes the place of `banner`
       at the top of a phone screen, and follows the label in print.
       Each page's own title, description and no-script line also say mock-up, for readers without JavaScript.
       A site that is published for real removes `status` and `statusShort` and rewrites `banner` and those lines. */
    status: "Mock-up",
    statusShort: "A concept prototype for discussion, not an official NCES, NAGB or Montana OPI product.",
    banner: "A concept prototype for discussion. Not an official publication of NCES, the National Assessment Governing Board or the Montana Office of Public Instruction. Figures come from public NCES and Montana OPI sources.",
    checked: "2026-12-16",
    /* A link back to the collection this site belongs to. Remove it if there is none. It is a full address,
       because this report has an address of its own. The four-test line links to four-test/ under it. */
    home: { label: "All prototypes", href: "https://ndadey.github.io/naep_design_sprint2/" },
    /* The link at the end of the notice at the top of every page: the front page of the microsite this report
       sits in. Without it, the notice links to `home`. */
    up: { label: "State microsite", href: "../index.html" },
    /* Pages for agency staff (marked `internal` in the list of pages) carry this notice under the first one.
       A state would keep them off its public site. `href` is the front of the internal part. */
    internal: { label: "Internal", text: "For agency staff. A state would keep this page off its public site. It is shown here, labelled, so that the model is complete.", href: "../internal/index.html", link: "The internal part" },
    /* The report suite this site is the worked example of. Remove it if the site stands alone. */
    framework: { label: "How this model is put together", href: "../framework.html" },
    /* The Communications page opens with every piece the agency sends out around a release. These two sit
       outside the report's folder. Remove either if the state does not have it. */
    comms: {
      plan: { label: "The communications plan", href: "../internal/comms-plan.html", text: "Nine audiences and what each one asks, five rules behind the sentences, the timeline around release day, and five example documents written out for Montana." },
      handouts: [{ label: "NAEP Proficient and Montana Proficient", href: "../proficient/index.html" }]
    }
  },

  /* Geographic neighbors only. No "similar states" claims are made. */
  peers: [
    { id: "neighbors", label: "Neighboring states", members: ["ID", "WY", "ND", "SD"] }
  ],

  naep: {
    /* NAEP achievement-level cut scores: [Basic, Proficient, Advanced]. */
    cuts: {
      G4M: [214, 249, 282],
      G8M: [262, 299, 333],
      G4R: [208, 238, 268],
      G8R: [243, 281, 323]
    },
    cutsSrc: "cuts",
    proficientQuote: "NAEP Proficient does not signify meeting grade level expectations, which are set through state assessments.",
    /* Years in which grades 4 and 8 reading and math produce (or are scheduled to produce) state results. */
    schedule: [2019, 2022, 2024, 2026, 2028, 2030, 2032],
    scheduleSrc: "schedule",
    districtResults: {
      any: false,
      note: "NAEP reports district results only for the large urban districts in its Trial Urban District Assessment. No Montana district is in the NAEP Data Service’s list of those districts.",
      src: "naep"
    }
  },

  nextRelease: {
    label: "2026 results",
    assessmentYear: 2026,
    when: "early 2027",
    note: "The 2026 NAEP reading and math assessments were given in early 2026.",
    src: "schedule"
  },

  /* The next release, in the words of its sources. The wording kit, the press kit and the teachers page use it.
   * With a `date` here, every running sentence gives that date (`NX.q.nextWhen` in the engine). `nextRelease.when`
   * above is the wording used when no date has been announced. Every line carries a source id.
   * `contacts` are left blank on purpose: an agency fills them in, and a blank is shown as a blank. */
  release: {
    label: "2026 results",
    assessmentYear: 2026,
    date: "2027-02-25",
    time: "12:01 AM ET",
    where: "nationsreportcard.gov",
    scope: "The release covers math and reading in grades 4 and 8, for the nation, the states and selected urban districts.",
    src: "release2026",
    embargo: [
      { text: "All results are embargoed until the NCES commissioner releases the national data.", src: "stateguide2026" },
      { text: "Before the release, NAEP State Coordinators receive selected data for review.", src: "stateguide2026" },
      { text: "A state may release its own reports of its NAEP results at the same time as the official release or after it, not before.", src: "stateguide2026" },
      { text: "NCES sets the embargo rules together with the Governing Board.", src: "policy2017" }
    ],
    frameworks: {
      text: "The 2026 math and reading assessments were the first given under new frameworks. NCES is running a study to confirm that changes in scores reflect what students know and can do.",
      src: "nces2026"
    },
    contacts: [
      { role: "Press contact", name: "", title: "", phone: "", email: "" },
      { role: "NAEP State Coordinator", name: "", title: "", phone: "", email: "" }
    ]
  },

  /* How NAEP is given. General facts about NAEP, for readers who ask whether it reflects on a school or a
   * classroom. `inSchool` describes the 2026 administration. Every line carries a source id. */
  aboutNaep: {
    sample: [
      { text: "NAEP tests a sample. Within a sampled school, students are selected at random from the list of everyone enrolled in the grade.", src: "stateguide2026" },
      { text: "Each student is assessed in one subject only.", src: "inschool2026" },
      { text: "Only a small number of students take part, and each completes only a portion of the assessment.", src: "parents" },
      { text: "NAEP does not provide scores for individual students or schools.", src: "parents" }
    ],
    inSchool: [
      { text: "In 2026 the assessment was given between January 26 and March 20.", src: "inschool2026" },
      { text: "It took a student about two hours, including transition time, directions and survey questions.", src: "inschool2026" },
      { text: "NAEP representatives gave the assessment, working with a coordinator at the school.", src: "inschool2026" },
      { text: "The principal and the grade 4 and grade 8 teachers of the assessed subjects were asked to complete a questionnaire.", src: "inschool2026" },
      { text: "Information collected may not be disclosed or used in identifiable form for any other purpose, except as required by law.", src: "inschool2026" }
    ]
  },

  /* NCES Mapping State Proficiency Standards Onto the NAEP Scales.
   * This is the bridge this site uses between a state's proficiency standard and the NAEP scale. It places a
   * STANDARD on the NAEP scale. It does not convert scores or percentages, so no state-test
   * percentage is stored here beside a NAEP percentage.
   * program = the state test whose standard was mapped (a key in stateTest.programs).
   * eq = NAEP-equivalent score of that standard, se = its standard error, re = relative error
   * (NCES treats values above 0.5 as a caution), level = NAEP achievement-level range NCES assigns,
   * covSchools / covPop = percent of NAEP schools / of the student population the mapping rests on. */
  mapping: {
    program: "sbac",
    latest: "2024",
    levelNote: "Changes in mapped achievement levels do not always correspond to statistically significant changes in the NAEP equivalent scores.",
    levelNoteSrc: "map2024",
    years: {
      "2019": {
        program: "Smarter Balanced", src: "map2019",
        cells: {
          G4M: { eq: 247, se: 0.6, re: 0.1 },
          G8M: { eq: 298, se: 0.8, re: 0.1 },
          G4R: { eq: 229, se: 1.0, re: 0.2 },
          G8R: { eq: 270, se: 0.8, re: 0.3 }
        }
      },
      "2022": {
        program: "Smarter Balanced", src: "map2022",
        cells: {
          G4M: { eq: 246, se: 1.3, re: 0.2, level: "Basic" },
          G8M: { eq: 299, se: 1.4, re: 0.3, level: "Basic" },
          G4R: { eq: 228, se: 1.0, re: 0.1, level: "Basic" },
          G8R: { eq: 269, se: 1.0, re: 0.4, level: "Basic" }
        }
      },
      "2024": {
        /* NCES’s 2024 tables name no testing program for Montana (2019 and 2022 say SBAC). */
        program: "Not named by NCES. The schools with results still gave Smarter Balanced.", src: "map2024",
        cells: {
          G4M: { eq: 246, se: 1.9, re: 0.2, level: "Proficient", covSchools: 56.5, covPop: 51.9 },
          G8M: { eq: 299, se: 2.5, re: 0.2, level: "Proficient", covSchools: 56.8, covPop: 55.1 },
          G4R: { eq: 224, se: 1.3, re: 0.0, level: "Basic", covSchools: 56.9, covPop: 52.2 },
          G8R: { eq: 269, se: 1.3, re: 0.4, level: "Basic", covSchools: 55.4, covPop: 54.8 }
        }
      }
    },
    coverageNote: "For 2024 NCES could link state test results for schools representing only about 52 to 55 percent of Montana’s students. Most states are at 90 percent or more. NCES’s 2024 tables name no testing program for Montana. OPI’s overview of 2023-24 shows that the schools with results that year were those outside the MAST pilot, which gave the earlier tests.",
    unmapped: {
      program: "MAST",
      note: "MAST, the state test since 2024-25, has not been placed on the NAEP scale. NCES’s newest mapping (2024) rests on 2023-24 results, from the schools that still gave the earlier test, Smarter Balanced."
    }
  },

  /* The state's own test. One program is current. An earlier program is closed history: it is named,
   * none of its results are shown, and nothing is computed across the change of tests.
   * Rules the site applies: a state-test result is never set beside a NAEP result or another
   * state's result, and change is read only within one test. */
  stateTest: {
    current: "mast",
    status: "statewide figures verified",
    statusNote: "The statewide MAST percentages are from OPI’s own releases. State test results by grade are not shown on this site because they have not been confirmed against a primary source.",
    metric: "Percent of students at or above proficient, grades 3 to 8 combined",
    metricShort: "percent proficient, grades 3 to 8",
    changeNote: "Percent proficient counts the students above one line, so it is the weakest way to measure change. This site has no margin of error for it.",
    /* NAEP subject -> the matching field in `statewide`, and what the state test calls it. */
    subjects: {
      reading: { key: "ela", label: "English language arts" },
      math: { key: "math", label: "math" }
    },
    programs: {
      sbac: {
        name: "Smarter Balanced", short: "Smarter Balanced", span: "through 2023-24", closed: true,
        /* Other names a draft may use for this test. The draft checker in the wording kit looks for them. */
        aliases: ["SBAC"],
        note: "Montana’s state test in grades 3 to 8 through 2023-24. It is closed history: its results are not comparable with MAST, and none are shown on this site. NCES placed its proficiency standard on the NAEP scale for 2019, 2022 and 2024.",
        src: "map2022"
      },
      mast: {
        name: "MAST", short: "MAST", longName: "Montana Aligned to Standards Through-Year", span: "2024-25 on",
        who: "Nearly every student in the tested grades", grades: "Grades 3 to 8", when: "Every year, in short testlets across the school year",
        reports: "Students, schools, districts and the state", comparable: "With itself from 2024-25 on. Not with other states’ tests, not with NAEP, and not with Smarter Balanced.",
        setBy: "The state, against Montana’s own content standards",
        note: "MAST is given as several short testlets in place of one end-of-year test. Almost half of students took part in a pilot in 2023-24. Its first full statewide administration was in 2024-25, which OPI calls a new baseline.",
        src: "mast2025"
      }
    },
    /* A regime starts when results stop being comparable with the years before. It is drawn as a hard break. */
    regimes: [
      { year: 2025, schoolYear: "2024-25", from: "sbac", to: "mast", label: "MAST becomes the statewide test", note: "OPI describes 2024-25 as a new baseline for measuring future progress." }
    ],
    flags: {
      partial: "In 2023-24 about 54 percent of grade 3 to 8 students took the earlier state tests in math and English language arts: those in schools outside the MAST pilot. That is not the same population as earlier years.",
      notComparable: "MAST and Smarter Balanced are different tests with different proficiency standards. A MAST percentage cannot be compared with a Smarter Balanced percentage.",
      firstTrend: "2025-26 is the first year MAST results can be compared with a prior year.",
      combined: "MAST percentages here combine grades 3 to 8. NAEP reports grades 4 and 8 separately."
    },
    flagSrc: { partial: "opi2024" },
    /* Statewide results of the current test only, all tested grades combined.
     * Both years are cited to OPI’s release of November 12, 2026, which states them in one sentence:
     * ELA 43.1% to 45.6%, math 36.9% to 40.5%. */
    statewide: [
      { y: 2025, schoolYear: "2024-25", prog: "mast", ela: 43.1, math: 36.9, src: "mast2026" },
      { y: 2026, schoolYear: "2025-26", prog: "mast", ela: 45.6, math: 40.5, src: "mast2026" }
    ],
    /* By grade and subject. Left empty until a state confirms the figures. */
    series: {},
    sources: ["mast2025", "mast2026", "opi2024"]
  },

  /* Published values this site is checked against: the NCES 2024 State Snapshot Reports for Montana.
   * higher / lower / nsd = number of other states and jurisdictions Montana scored higher than,
   * lower than, and not significantly different from. */
  reference: {
    label: "NCES 2024 State Snapshot Reports",
    cells: {
      G4M: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024219MT4.pdf", score: 238, nation: 237, vsNation: "E", vsPrior: "E", ap: 40, higher: 14, lower: 4, nsd: 33 },
      G8M: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024219MT8.pdf", score: 279, nation: 272, vsNation: "H", vsPrior: "E", ap: 32, higher: 29, lower: 2, nsd: 20 },
      G4R: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024220MT4.pdf", score: 217, nation: 214, vsNation: "H", vsPrior: "E", ap: 32, higher: 16, lower: 4, nsd: 31 },
      G8R: { url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024220MT8.pdf", score: 261, nation: 257, vsNation: "H", vsPrior: "E", ap: 31, higher: 23, lower: 3, nsd: 25 }
    }
  },

  /* Checks this mock-up works out for itself from published NAEP figures. They are not NCES tests, and each says so
   * where it appears. `true` shows a check. Anything else replaces it with a line saying it is switched off. */
  ownChecks: { mix: true, cohort: true },

  /* Laws and programs whose effect someone may want to read off NAEP.
   * firstFall = fall of the first school year the program operated.
   * entryGrade = grade at which a child first meets the program (-1 = age 4, 0 = kindergarten).
   * lastGrade = oldest grade served in the first year (for the summer programs, the grade about to be entered).
   * The site computes from these which NAEP administration first tests an exposed cohort. */
  initiatives: [
    {
      id: "sb140", name: "Dyslexia screening and intervention", cite: "SB 140 (2019), MCA 20-7-469",
      subject: "reading", firstFall: 2019, firstFallAssumed: true,
      entryGrade: 0, lastGrade: 2,
      reach: "Screens every child on first enrolling up to grade 2, and any later student who falls below reading benchmarks. Interventions follow where screening indicates them.",
      share: "It is aimed at students with dyslexia, a small share of all students, so a statewide average is a blunt instrument for it.",
      confound: "The first fully exposed grade 4 class (tested in 2024) was in kindergarten when schools closed in spring 2020.",
      src: "sb140"
    },
    {
      id: "hb352", name: "Early literacy targeted interventions", cite: "HB 352 (2023), MCA 20-7-1803",
      subject: "reading", firstFall: 2024, firstFallAssumed: false,
      entryGrade: -1, lastGrade: 3,
      reach: "In effect since July 1, 2024. Districts may offer eligible children a classroom program or a home program from age 4, or a summer jumpstart program before kindergarten through grade 3. A child is eligible when a parent asks for an evaluation and the child is below the trajectory toward grade 3 proficiency.",
      share: "Only eligible children in participating districts take part, so even a program that works would move a statewide average very little at first.",
      confound: "",
      src: "hb352"
    },
    {
      id: "hb338", name: "Early numeracy targeted interventions", cite: "HB 338 (2025), Ch. 439, L. 2025",
      subject: "math", firstFall: 2025, firstFallAssumed: true,
      entryGrade: -1, lastGrade: 3,
      reach: "Passed in the 2025 legislative session. Adds numeracy to the early targeted intervention programs.",
      share: "Only eligible children in participating districts take part.",
      confound: "",
      src: "hb338"
    }
  ],

  /* Claims the site checks against the data. `check` names a rule in assets/views.js. */
  statements: [
    { id: "above-all", claim: "{state} scores above the national average in every tested grade and subject.", check: "aboveNationAll" },
    { id: "recovered", claim: "{state}’s scores are back to where they were before the pandemic.", check: "recovered", year: "2019" },
    { id: "fell-again", claim: "{state}’s scores fell again in 2024.", check: "fellSince", year: "2022" },
    { id: "held-up", claim: "{state}’s grade 8 math scores fell less than the nation’s since 2019.", check: "changeVsNation", cell: "G8M", year: "2019" },
    { id: "law-worked", claim: "The early literacy law is raising reading scores.", check: "initiative", initiative: "hb352" },
    { id: "gap-closing", claim: "The gap between American Indian and White students is closing.", check: "gapChange", variable: "SDRACE", a: "1", b: "5", year: "2019" },
    { id: "grade-level", claim: "Most {state} students are not reading at grade level.", check: "gradeLevel" },
    { id: "cross-scale", claim: "{state}’s own test shows more students proficient than NAEP does, so the state test is too easy.", check: "crossScale" },
    { id: "across-break", claim: "{state}’s proficiency rates changed when the state switched tests.", check: "acrossBreak" },
    { id: "district", claim: "Our district did better than the state on NAEP.", check: "district" }
  ],

  sources: {
    naep: {
      short: "NAEP Data Service (NCES)",
      label: "NAEP Data Service, NCES",
      url: "https://www.nationsreportcard.gov/api_documentation.aspx",
      what: "Every NAEP score, percentage, standard error and significance test on this site."
    },
    cuts: {
      short: "NAEP achievement levels (NCES)",
      label: "NAEP achievement levels, NCES",
      url: "https://nces.ed.gov/nationsreportcard/about/achieve.aspx",
      what: "Cut scores for NAEP Basic, Proficient and Advanced, and what NAEP Proficient does and does not mean."
    },
    map2024: {
      short: "NCES state mapping, 2024",
      label: "Mapping State Proficiency Standards Onto the NAEP Scales, 2024 results (NCES 2027-019)",
      url: "https://nces.ed.gov/nationsreportcard/studies/statemapping/2024_key_findings.aspx",
      what: "Where NCES placed Montana’s earlier proficiency standard on the NAEP scale in 2024, with its level range, coverage and error. Key findings last updated December 3, 2026. Scores and errors are in tables 2024a, 2024b, 2024e and 2024f."
    },
    map2022: {
      short: "NCES state mapping, 2022",
      label: "Mapping State Proficiency Standards Onto the NAEP Scales, 2022 results (NCES 2026-014)",
      url: "https://nces.ed.gov/nationsreportcard/studies/statemapping/data_tables.aspx",
      what: "The same mapping for 2022 (tables 2022a and 2022b). NCES lists Montana’s testing program as SBAC."
    },
    map2019: {
      short: "NCES state mapping, 2019",
      label: "Mapping State Proficiency Standards Onto the NAEP Scales, 2019 results",
      url: "https://nces.ed.gov/nationsreportcard/studies/statemapping/data_tables.aspx",
      what: "The same mapping for 2019 (tables 2019a and 2019b). NCES lists Montana’s testing program as SBAC."
    },
    mast2025: {
      short: "OPI assessment overview, 2024-25",
      label: "Montana OPI, 2024-2025 Statewide Assessment Data Overview",
      url: "https://archive.legmt.gov/content/Committees/Interim/2025-2026/EDIC/Nov-2026/OPI-assessment-overview.pdf",
      what: "MAST’s first full statewide administration in 2024-25, which OPI calls a new baseline, and how the test is given."
    },
    opi2024: {
      short: "OPI assessment overview, 2023-24",
      label: "Montana OPI, 2023-2024 Assessment Data Overview",
      url: "https://opi.mt.gov/Portals/182/Page%20Files/Statewide%20Testing/Landing%20Page/2023-2024_Assessment_Data_Overview.pdf",
      what: "Which students took the earlier state tests in 2023-24, the last year before MAST, and the size of the MAST pilot."
    },
    snapshots: {
      short: "NCES 2024 State Snapshots",
      label: "NCES 2024 State Snapshot Reports for Montana",
      url: "https://nces.ed.gov/nationsreportcard/subject/publications/stt2024/pdf/2024219MT4.pdf",
      what: "The published values the site is checked against."
    },
    mast2026: {
      short: "OPI release, Nov. 12, 2026",
      label: "Montana OPI news release, November 12, 2026",
      url: "https://content.govdelivery.com/accounts/MTOPI/bulletins/432634e",
      what: "Statewide MAST proficiency for 2024-25 and 2025-26, stated together."
    },
    sb140: {
      short: "MCA 20-7-469",
      label: "Montana Code Annotated 20-7-469 (SB 140, 2019)",
      url: "https://mca.legmt.gov/bills/mca/title_0200/chapter_0070/part_0040/section_0690/0200-0070-0040-0690.html",
      what: "Dyslexia screening and intervention requirements."
    },
    hb352: {
      short: "MCA 20-7-1803",
      label: "Montana Code Annotated 20-7-1803 (HB 352, 2023)",
      url: "https://mca.legmt.gov/bills/mca/title_0200/chapter_0070/part_0180/section_0030/0200-0070-0180-0030.html",
      what: "Early literacy targeted intervention programs and who is eligible."
    },
    hb338: {
      short: "OPI, Early Targeted Interventions",
      label: "Montana OPI, Early Targeted Interventions",
      url: "https://opi.mt.gov/Academic-Outcomes/Early-Learning/Early-Targeted-Interventions",
      what: "The 2025 addition of early numeracy (HB 338)."
    },
    schedule: {
      short: "NAEP Assessment Schedule (NAGB)",
      label: "NAEP Assessment Schedule, National Assessment Governing Board",
      url: "https://www.nagb.gov/naep/assessment-schedule.html",
      what: "Which years produce state results, and when the 2026 results are expected."
    },
    release2026: {
      short: "Governing Board release, Dec. 15, 2026",
      label: "National Assessment Governing Board news release, December 15, 2026, on the release of the 2026 Nation’s Report Card",
      url: "https://www.nagb.gov/news-and-events/news-releases/2026/the-2026-nation-s-report-card-to-be-released-on-february-25--202.html",
      what: "The day and time the 2026 results become public, and what they cover."
    },
    stateguide2026: {
      short: "2026 State Guide to NAEP Participation (NCES)",
      label: "2026 State Guide to NAEP Participation, NCES",
      url: "https://nces.ed.gov/nationsreportcard/subject/participating/pdfs/2026_naep_state_guide.pdf",
      what: "How students are sampled, the embargo on results, and what a NAEP State Coordinator receives before a release."
    },
    inschool2026: {
      short: "NAEP 2026 In Your School (NCES)",
      label: "NAEP 2026 In Your School, grades 4 and 8 mathematics and reading, NCES",
      url: "https://nces.ed.gov/nationsreportcard/subject/participating/pdfs/2026_naep_in_your_school_math_reading_naep_device.pdf",
      what: "What taking part in NAEP 2026 asked of a sampled school, its students and its teachers."
    },
    parents: {
      short: "NAEP information for parents (NCES)",
      label: "The Nation’s Report Card, information for parents, NCES",
      url: "https://www.nationsreportcard.gov/parents_alt.aspx",
      what: "That NAEP gives no scores for individual students or schools."
    },
    nces2026: {
      short: "NCES blog, Jan. 21, 2026",
      label: "NCES blog post on the 2026 Nation’s Report Card, January 21, 2026",
      url: "https://nces.ed.gov/learn/blog/whats-horizon-2026-nations-report-card",
      what: "The new frameworks for the 2026 assessments, and NCES’s study of how 2026 scores compare with earlier years."
    },
    policy2017: {
      short: "Governing Board release policy, 2017",
      label: "National Assessment Governing Board policy statement on reporting, release and dissemination of NAEP results, March 4, 2017",
      url: "https://www.nagb.gov/content/dam/nagb/en/documents/policies/reporting-release-dissemination-of-NAEP-results-policy-statement.pdf",
      what: "Who sets the embargo rules for a release."
    },
    ho2007: {
      short: "Ho (2007)",
      label: "Ho, A. D. (2007). Discrepancies between score trends from NAEP and state tests: A scale-invariant perspective. Educational Measurement: Issues and Practice, 26(4), 11–20",
      url: "https://doi.org/10.1111/j.1745-3992.2007.00104.x",
      what: "A scale-invariant way of comparing change on a state test with change on NAEP. The method under the state-test check names its single-cut case."
    }
  }
};
