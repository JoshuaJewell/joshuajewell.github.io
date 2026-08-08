joshuajewell.dev aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA, matching the conformance badge in the site footer.

## What's in place

- Semantic, keyboard-navigable markup throughout, with a skip-to-content link on every page.
- Careful attention to colour contrast between text and background.
- Descriptive alt text on meaningful images; decorative images are marked as such.
- Responsive text and layout that reflows at high zoom levels and narrow viewports, rather than a fixed-width design.
- No content that relies on hover alone, flashing animation, or colour alone to convey meaning.
- Every page, including the homepage, is prerendered to static HTML, so content and navigation work without JavaScript.

## Known limitations

- Some project pages render each repository's README largely as-is, including any third-party badge images it contains; I can't guarantee every one of those meets the same standard, since I don't control their source.

## Testing

I test against the WCAG 2.2 quick reference and check contrast, keyboard navigation, and screen reader behaviour by hand. That's not a substitute for dedicated accessibility QA, there isn't a team behind a one-person site, but I do check.

## Feedback

If you hit a barrier anywhere on this site, tell me: accessibility@joshuajewell.dev. I'll do what I can to fix it.

*Last updated: 7 August 2026.*
