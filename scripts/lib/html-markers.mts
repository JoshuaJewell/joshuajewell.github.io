// Replaces the first match of `search` with `replacement` taken literally, or
// returns null when there is no match. A plain string replacement would expand
// "$$", "$&", "$`" and "$'" inside the rendered page (eg. `echo $$` or
// `printf $'\t'` in a code block, or $$ maths in a README) into other text.
export function replaceMarkerOnce(html: string, search: string | RegExp, replacement: string) {
  const found = typeof search === "string" ? html.includes(search) : search.test(html);
  if (!found) return null;
  return html.replace(search, () => replacement);
}
