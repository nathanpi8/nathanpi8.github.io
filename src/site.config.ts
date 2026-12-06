// Everything personal lives here. Edit this file, not the components.
export const SITE = {
  title: "Nathan's Blog",
  tagline: "Notes on learning machines, and on learning.",
  description:
    "Essays and research notes on machine learning, world models, and how to think clearly.",
  author: "Nathan",
  url: "https://nathanpi8.github.io",
  // Leave a field empty ("") to hide it on the contact page and footer.
  email: "not yet added (shall add soon)",
  github: "https://github.com/nathanpi8",
  x: "",
  linkedin: "",
  scholar: "",
};

export const KINDS = {
  essay: "Essay",
  research: "Research",
  note: "Note",
} as const;

export const KIND_PLURALS: Record<keyof typeof KINDS, string> = {
  essay: "Essays",
  research: "Research",
  note: "Notes",
};

export type Kind = keyof typeof KINDS;
