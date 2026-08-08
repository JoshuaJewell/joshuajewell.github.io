type ProjectType = "Research" | "Software" | "Education" | "Game" | "Creative";

export type LicenseId = "AGPLv3" | "GPLv3" | "Apache-2.0" | "MPL-2.0" | "CC-BY-SA" | "CC-BY-NC-ND";

export const LICENSES: Record<LicenseId, { label: string; href: string }> = {
  AGPLv3: { label: "AGPLv3", href: "https://www.gnu.org/licenses/agpl-3.0.html" },
  GPLv3: { label: "GPLv3", href: "https://www.gnu.org/licenses/gpl-3.0.html" },
  "Apache-2.0": { label: "Apache-2.0", href: "https://www.apache.org/licenses/LICENSE-2.0" },
  "MPL-2.0": { label: "MPL-2.0", href: "https://www.mozilla.org/en-US/MPL/2.0/" },
  "CC-BY-SA": { label: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "CC-BY-NC-ND": {
    label: "CC BY-NC-ND 4.0",
    href: "https://creativecommons.org/licenses/by-nc-nd/4.0/",
  },
};

export type Project = {
  title: string;
  type: ProjectType;
  org?: string;
  year?: string;
  code: string;
  slug: string;
  repo?: string;
  href?: string;
  license?: LicenseId;
  summary: string;
};

export const projects: Project[] = [
  // --- Bio / systems infrastructure ---
  {
    title: "MetaManifold-WebUI",
    type: "Software",
    year: "2026",
    code: "BIO-MM",
    slug: "metamanifold-webui",
    repo: "JoshuaJewell/MetaManifold-WebUI",
    license: "AGPLv3",
    summary:
      "A Julia pipeline with WebUI for amplicon metabarcoding from raw paired-end Illumina reads to filtered, taxonomy-annotated ASV/OTU tables.",
  },

  // --- Developer tools & utilities ---
  {
    title: "Acetate",
    type: "Software",
    year: "2026",
    code: "DEV-ACE",
    slug: "acetate",
    repo: "JoshuaJewell/Acetate",
    license: "GPLv3",
    summary:
      "A multi-component music management and analytics system based on NewPipe and inspired by DigiKam. Shuffle adapts to listening context instead of drawing uniformly at random.",
  },
  {
    title: "Custom-Ipsum",
    type: "Software",
    year: "2024",
    code: "DEV-CI",
    slug: "custom-ipsum",
    repo: "JoshuaJewell/Custom-Ipsum",
    license: "AGPLv3",
    summary:
      "Fragment-based Markov chain placeholder text generator. Sanger mode operates on raw character fragments and has capability for delimiter-aware generation, multi-voice dialogue, model merging, and model export.",
  },
  {
    title: "PajR",
    type: "Education",
    code: "DEV-PJR",
    slug: "pajr",
    repo: "JoshuaJewell/PajR",
    license: "AGPLv3",
    summary:
      "Block editor for R with two-way translation between blocks and R code, built as a teaching aide.",
  },
  {
    title: "Paint.type",
    type: "Software",
    org: "Metadatastician",
    code: "DEV-PDT",
    slug: "paint-type",
    repo: "JoshuaJewell/paint-type",
    license: "AGPLv3",
    summary: "An attempt at a cross-platform Paint.NET-style image editor.",
  },
  {
    title: "Georigami",
    type: "Software",
    year: "2026",
    code: "DEV-GEO",
    slug: "georigami",
    repo: "JoshuaJewell/Georigami",
    license: "AGPLv3",
    summary:
      "Maps any set of points on a photograph onto another, with a choice of warping algorithms. Built to show what the Tube map looks like laid over real geography, and the reverse.",
  },
  {
    title: "Recension",
    type: "Software",
    year: "2026",
    code: "DEV-REC",
    slug: "recension",
    repo: "JoshuaJewell/Recension",
    license: "AGPLv3",
    summary:
      "Takes overlapping video clips, finds where they overlap, and splices them back into a single sequence. The approach is borrowed from de-novo genome assembly.",
  },

  // --- AI / ML research ---
  {
    title: "NLP-PI",
    type: "Research",
    code: "MLR-PI",
    slug: "nlp-pi",
    repo: "JoshuaJewell/NLP-PI",
    license: "MPL-2.0",
    summary:
      "Personality inventory for LLMs, built on the premise that self-report can't be assumed meaningful for a model the way it is for a person.",
  },
  {
    title: "Step Free",
    type: "Research",
    year: "2025",
    code: "MLR-SF",
    slug: "step-free",
    repo: "JoshuaJewell/Step-Free",
    license: "Apache-2.0",
    summary:
      "Tests whether AI-generated images can be detected purely from decoder artifacts. Detection works reliably until lossy compression is applied, at which point the signal breaks down.",
  },
  {
    title: "Scry",
    type: "Software",
    year: "2026",
    code: "MLR-SCR",
    slug: "scry",
    repo: "JoshuaJewell/Scry",
    license: "AGPLv3",
    summary:
      "Interface for a local LLM to read your chats and surface patterns about you and your contacts. Inspired by the discontinued Mei messaging app.",
  },
  {
    title: "JEWELL-E",
    type: "Software",
    code: "MLR-JUL",
    slug: "jewell-e",
    repo: "JoshuaJewell/JEWELL-E",
    license: "AGPLv3",
    summary:
      "Distributed system of AI agents, coordinators, and gatekeepers coordinating IoT devices with AI. The name was inspired by WALL-E.",
  },

  // --- Games & systems design ---
  {
    title: "ID:ApTIK",
    type: "Game",
    org: "Metadatastician",
    code: "GAM-ATK",
    slug: "idaptik",
    repo: "Metadatastician/IDApTIK",
    license: "AGPLv3",
    summary:
      "Co-op espionage game set in the post-Cold War period. An infiltrator and a remote hacker read different halves of the same operation; the story is about sustaining real collaboration inside a world built on compartmentalisation, not a betrayal arc.",
  },
  {
    title: "The Nash Equilibrium",
    type: "Game",
    org: "Metadatastician",
    code: "GAM-TNE",
    slug: "the-nash-equilibrium",
    repo: "hyperpolymath/the-nash-equilibrium",
    license: "MPL-2.0",
    summary:
      "A board game about planetary equilibrium. Players pick a development pathway and guide a civilisation through four eras, spending Labour, Capital, Nature, Knowledge, and Energy against the nine Stockholm planetary boundaries. Each turn draws crisis cards, with the size of the deck scaling to how stressed the boundaries are, so stewardship quiets the game and exploitation spirals into cascades.",
  },
  {
    title: "Polity",
    type: "Game",
    code: "GAM-POL",
    slug: "polity",
    repo: "JoshuaJewell/Polity",
    license: "AGPLv3",
    summary:
      "A grand-strategy simulation about the continuity of organised actors across centuries. The player preserves a thread rather than a territory; an institution, successor, diaspora, charter, or recognised claim carrying part of the polity forward. Merchant leagues, religious orders, chartered companies, and ideological movements are first-class actors alongside states.",
  },
  {
    title: "Adaptive Minesweeper",
    type: "Game",
    year: "2025",
    code: "GAM-ADM",
    slug: "adaptive-minesweeper",
    repo: "JoshuaJewell/Adaptive-Minesweeper",
    license: "AGPLv3",
    summary:
      "Minesweeper that solves itself and removes chance from the game. A toggle can force a 50-50 to always kill or always save the player, while unknown cells still shift underneath in ways that don't disturb the known board.",
  },

  // --- Creative and artwork ---
  {
    title: "32,000 Words",
    type: "Creative",
    year: "2023",
    code: "ART-TTT",
    slug: "32000-words",
    href: "/art/",
    license: "CC-BY-SA",
    summary:
      "Either the whole thing is 32,000 words, else each individual picture only tells 31.25 words each...",
  },
];
