import d from "../../shared/profile.json";
export const paths = [
  "",
  "about",
  "experience",
  "skills",
  "projects",
  "ai-lab",
  "achievements",
  "education",
  "resume",
  "contact",
  ...d.projects.map((p) => "projects/" + p.slug),
];
