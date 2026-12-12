export const topics = ["education", "cooking_gas", "street_vending", "other", "all"] as const;

const entries = [
  {
    topic: "street_vending",
    name: "PM SVANidhi",
    kind: "scheme",
    nextStep: "Review street vendor support and the Applicant section.",
    url: "https://pmsvanidhi.mohua.gov.in/",
  },
  {
    topic: "education",
    name: "National Scholarship Portal",
    kind: "directory",
    nextStep: "Open the Students section to explore scholarships.",
    url: "https://scholarships.gov.in/",
  },
  {
    topic: "cooking_gas",
    name: "Pradhan Mantri Ujjwala Yojana",
    kind: "scheme",
    nextStep: "Review the new LPG connection application section.",
    url: "https://www.pmuy.gov.in/",
  },
];

export function findSchemes(topic: typeof topics[number]) {
  return entries.filter(entry => topic === "all" || entry.topic === topic);
}
