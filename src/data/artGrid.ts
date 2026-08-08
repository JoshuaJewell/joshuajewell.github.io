import type { LicenseId } from "./projects";

export const ART_TITLE = "32,000 Words";
export const ART_LICENSE: LicenseId = "CC-BY-SA";
export const ART_IMAGE = "/art/32000-words.jpg";

// The source is an A0 sheet, 4000 x 5772 px.
export const ART_IMAGE_WIDTH = 4000;
export const ART_IMAGE_HEIGHT = 5772;

export const ART_COLUMNS = ["A", "B", "C", "D"] as const;
export const ART_ROWS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

// The 32 individual A5 pages were composited into the A0 sheet by hand, so the
// seams don't land on an exact uniform grid. These fractions (0..1 across the
// full image) were calibrated by eye against the actual seams; see calibrate.html.
export const ART_COLUMN_BOUNDS = [0.0, 0.2569, 0.5081, 0.7525, 1.0];
export const ART_ROW_BOUNDS = [0.0, 0.139, 0.2595, 0.3788, 0.5026, 0.6315, 0.7506, 0.874, 1.0];

export type ArtColumn = (typeof ART_COLUMNS)[number];
export type ArtRow = (typeof ART_ROWS)[number];
export type ArtCell = `${ArtColumn}${ArtRow}`;

export const artCells: ArtCell[] = ART_ROWS.flatMap((row) =>
  ART_COLUMNS.map((col) => `${col}${row}` as ArtCell)
);

export function isArtCell(value: string): value is ArtCell {
  return (artCells as string[]).includes(value);
}

export function parseArtCell(cell: ArtCell): { col: ArtColumn; row: ArtRow } {
  return { col: cell[0] as ArtColumn, row: Number(cell.slice(1)) as ArtRow };
}

export type ArtCellDetail = { title: string; description: string };

// The original titles and descriptions were lost; each cell placeholders until they're rewritten.
export const artDetails: Record<ArtCell, ArtCellDetail> = Object.fromEntries(
  artCells.map((cell) => [cell, { title: "Untitled", description: "Description coming soon." }])
) as Record<ArtCell, ArtCellDetail>;

export type ArtPhoto = { src: string; alt: string; caption: string };

export const artPhotos: ArtPhoto[] = [
  {
    src: "/art/32000-words-assembled.jpg",
    alt: "All 32 pages laid out and assembled in the real world.",
    caption: "Assembled in the real world.",
  },
  {
    src: "/art/32000-words-thickness.jpg",
    alt: "The individual pages fanned out, showing their thickness side by side.",
    caption: "The individual pages, fanned out.",
  },
  {
    src: "/art/32000-words-bottom-row.jpg",
    alt: "The pages folded and stood up accordion-style, giving the bottom row a distinct look.",
    caption: "Folded and stood up, bottom row.",
  },
  {
    src: "/art/32000-words-army.jpg",
    alt: "The folded pages arranged upright in ranks, like an army.",
    caption: "Arranged like an army.",
  },
  {
    src: "/art/32000-words-house-of-cards.jpg",
    alt: "The folded pages stacked into a pyramid, like a house of cards.",
    caption: "Stacked like a house of cards.",
  },
];
