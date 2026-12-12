/*
  HEDS Industry Advisory Council data (preview page industry-advisory-council.html).

  How to add an Industry Advisor
  1. Copy one whole { ... } block below and paste it after the last block, with a comma between blocks.
  2. Fill in every field. Keep the [PLACEHOLDER] marks until the real details are approved.
  3. id: short, lowercase, words joined by hyphens, and unique. It becomes the profile link (#advisor-id).
  4. employer: fill it in only if the Industry Advisor allows it, and set showEmployer to true. Otherwise leave it "" and showEmployer false.
  5. linkedin: full profile URL, or "" to leave the LinkedIn link off the card.
  6. headshot: path to a photo file, or "" to show the initials circle.
  7. years: a number, or "" if not given yet.
  8. articles: HEDS blog articles by this Industry Advisor, each { title: "...", url: "blog/file.html" }. Use [] for none.
  9. caseStudies: HEDS case studies, each { title: "...", url: "...", role: "Contributed" or "Reviewed" }. Use [] for none.
  10. Save, then check the page. Remove the placeholder blocks once real Industry Advisors are added.
*/
window.HEDS_INDUSTRY_ADVISORY_COUNCIL = [
  {
    id: "placeholder-parts",
    name: "Advisor Name [PLACEHOLDER]",
    title: "Parts Specialist [PLACEHOLDER]",
    specialty: "Parts [PLACEHOLDER]",
    years: "",
    employer: "",
    showEmployer: false,
    linkedin: "",
    headshot: "",
    bio: "[PLACEHOLDER] Biography goes here.",
    articles: [],
    caseStudies: []
  },
  {
    id: "placeholder-service",
    name: "Advisor Name [PLACEHOLDER]",
    title: "Service Specialist [PLACEHOLDER]",
    specialty: "Service [PLACEHOLDER]",
    years: "",
    employer: "",
    showEmployer: false,
    linkedin: "",
    headshot: "",
    bio: "[PLACEHOLDER] Biography goes here.",
    articles: [],
    caseStudies: []
  },
  {
    id: "placeholder-rental",
    name: "Advisor Name [PLACEHOLDER]",
    title: "Rental Specialist [PLACEHOLDER]",
    specialty: "Rental [PLACEHOLDER]",
    years: "",
    employer: "",
    showEmployer: false,
    linkedin: "",
    headshot: "",
    bio: "[PLACEHOLDER] Biography goes here.",
    articles: [],
    caseStudies: []
  },
  {
    id: "placeholder-contractor-fleet-management",
    name: "Advisor Name [PLACEHOLDER]",
    title: "Contractor Fleet Management Specialist [PLACEHOLDER]",
    specialty: "Contractor Fleet Management",
    years: "",
    employer: "",
    showEmployer: false,
    linkedin: "",
    headshot: "",
    bio: "[PLACEHOLDER] Biography goes here.",
    articles: [],
    caseStudies: []
  }
];
