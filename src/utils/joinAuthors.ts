// Bibliographic-style join: commas throughout, "and" before the last name,
// with an Oxford comma only when there are three or more names ("A and B",
// but "A, B, and C").
export function joinAuthors(authors: string[]) {
  return authors
    .map((author, i) => {
      if (i === 0) return author;
      const isLast = i === authors.length - 1;
      if (!isLast) return ", " + author;
      return (authors.length > 2 ? ", and " : " and ") + author;
    })
    .join("");
}
