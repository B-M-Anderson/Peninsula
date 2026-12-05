// Experience and education as the home page shows them. The wording comes from
// the resume PDF, so update this file whenever the resume changes.

export type Role = {
  role: string;
  org: string;
  when: string;
  /** One point reads as a sentence; several become a list. */
  points: string[];
};

export const EXPERIENCE: Role[] = [
  {
    role: "Undergraduate Research Assistant",
    org: "ISU Department of Chemical and Biological Engineering",
    when: "Jan 2025 – Aug 2026",
    points: [
      "Screened a genome-wide dCas9 (CRISPRi) knockdown library in E. coli Nissle 1917 and MG1655 under five stresses (gastric fluid, freeze-drying, protease, ROS, ethanol).",
      "Ran transformations, minipreps, PCR and gels; picked survivors and prepared amplicons for sequencing.",
      "Used MATLAB/Python to pull gRNA (N20) sequences from noisy reads and map them to genes, keeping exact matches.",
    ],
  },
  {
    role: "Peer Mentor, BME 1040",
    org: "Iowa State University",
    when: "Jul 2024 – Dec 2024",
    points: ["Led a roughly 20 freshmen class; weekly custom lesson plans."],
  },
  {
    role: "Lap Simulation & Testing Engineer",
    org: "ISU FSAE Team",
    when: "Aug 2023 – Nov 2024",
    points: ["Programmed MATLAB acceleration simulation to influence top-level design choices."],
  },
];

export const EDUCATION = {
  degree: "B.S. in Biomedical Engineering",
  school: "Iowa State University",
  minor: "Minor in Pharmacology",
  when: "Expected May 2027",
};
