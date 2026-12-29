# Femalin Peptides — website

A fast, accessible, dependency-free static site (41 pages) built from the *Femalin Peptides Website Copy* document.
No framework, no runtime dependencies, fonts self-hosted. Output is plain HTML/CSS/JS in `dist/`.

## Run it

```bash
npm start          # builds, then previews at http://localhost:4173
npm run build      # rebuild dist/ only
```

Requires Node 18+. Open the site through the preview server (links are root-relative, e.g. `/symptoms/`), not by double-clicking a file.

## Deploy

Upload the contents of `dist/` to any static host at the **site root** (Netlify, Cloudflare Pages, Vercel, GitHub Pages with a custom domain, S3/CloudFront, etc.). `404.html` is picked up automatically by most hosts.

## Before launch — settings in `src/data/site.mjs`

| Setting | What it does |
|---|---|
| `netlifyForm` | Name of the contact form in Netlify Forms (`contact`). Netlify finds the form in the built contact page on each deploy and keeps the messages under **Forms** in the Netlify dashboard. One-time setup in Netlify: **Forms → Enable form detection**, redeploy, then **Forms → Submission notifications → Add notification** to have messages emailed. **The “sent” message appears only after Netlify confirms receipt**; otherwise the form shows the error message and keeps the visitor's text, as the brief requires. |
| `formEndpoint` | Alternative to Netlify Forms, used only when `netlifyForm` is empty: a URL the form posts JSON to (Formspree, Getform, a serverless function…). With both empty the form always shows the error message. |
| `privacyUrl` | Link for the consent checkbox. The consent text mentions a privacy notice; publish one before launch. |
| `review` | `{ date, reviewer }` — fill in only after a qualified reviewer has actually reviewed the content. Until then pages say "Content prepared November 5, 2026." |
| `siteUrl` | Your live domain. Enables canonical tags, Open Graph URLs and `sitemap.xml`. |

Privacy, terms and accessibility pages are deliberately **not** linked in the footer; the brief says to add them only when the real content exists (each must link to Home and Contact).

## Where the content lives

```
src/data/pages.mjs      homepage, evidence, FAQs, learning articles, contact, about, 404 copy
src/data/symptoms.mjs   the 10 symptom pages
src/data/peptides.mjs   the 17 peptide profiles, evidence labels, aliases, filter tags
src/data/sources.mjs    the 15 sources (numbers match the [n] citations)
src/data/site.mjs       settings, navigation, footer
src/data/photos.mjs     the photographs: file, description, and which part to keep in view when cropped
src/templates.mjs       page templates      src/lib.mjs  helpers (citations, auto-linking, icons)
src/assets/css|js|img   styles, scripts, logo, favicons, fonts, photographs (img/photos)
```

Edit the copy in `src/data`, run `npm run build`. Citations written as `[4–9]` or `[2,4]` become links to a per-page Sources list automatically. Add a peptide by adding an entry to `peptides.mjs`; the directory, search, aliases and profile page follow.

## Built to the brief

- Two entrances on the homepage (symptoms / peptide list) with a working search that hands off to the directory.
- Directory: alias-aware search (PT-141, emideltide, Epithalon, copper tripeptide-1, TA-1…), evidence-context and concern filters, filter state kept in the URL and restored when returning from a profile, "no results" and "no established option" states.
- Four evidence labels used consistently (icon + text, never colour alone); experimental profiles carry the prominent "Experimental for the wellness goals discussed here" banner.
- Every page ends with a next action and an alternative path; self-links are swapped for Contact.
- Breadcrumbs on symptom and profile pages; `/evidence-safety/#labels` anchor exists.
- Accessibility: skip link, visible focus, landmarks, one H1 per page, keyboard menu, 4.5:1+ contrast; axe (WCAG 2.2 AA + best practice) reports no violations on the audited pages.
- `/unavailable/` (the "option not available here" state) exists but is not linked or indexed, ready for when needed.

## Notes

- Internal notes in the brief (editorial notes, implementation notes, "facts to confirm") are not published on the site.
- Sources 1–3 in the brief are commercial reference sites used for structure. They are cited on pages as the brief specifies; consider replacing them with primary sources before launch.
- No product, price, cart or consultation calls to action are included, matching the education-only launch model.
- Logo: `src/assets/img/logo.png` is the brand logo (the "F" mark above "femalin" above "PEPTIDES") in metallic gold on a transparent background. It keeps the exact shapes of the original logo file; only the colour was changed to the gold of the brand artwork. `logo-120.png` and `logo-240.png` are smaller copies so it stays crisp at header size (the browser picks one). The header and footer both show this logo. The browser-tab icons (`favicon-32.png`, `favicon-96.png`, `favicon-192.png`) are the gold "F" alone on a transparent background; their links end in `?v=2` so browsers fetch the new files (raise the number if the icon changes again). `apple-touch-icon.png` and `icon-512.png` keep the gold "F" on black, because phone home screens fill transparent icons with a solid colour.
- Wordmark: `src/assets/img/wordmark.svg` is the "femalin" lettering from that logo, redrawn as a vector shape so it stays sharp at any size. It is used only as the shape of the large faint mark at the bottom of the footer.
- One house style on every page: a single sans typeface (Figtree), two-tone headlines, full-width rounded colour "chapters" with the header recolouring to match, pill buttons and flat rounded tiles. In the CSS and templates, `hm-` classes are the shared pieces first built for the homepage and `pg-` classes are inner-page pieces.
- Colours: a white page, black, metallic gold and a deep red, taken from the brand artwork; the values are named once at the top of `styles.css` (`--black`, `--ink`, `--gold`, `--gold-deep`, `--gold-bright`, `--red` and so on). Chapters come in five tones, set with `hm-chapter--…` and `data-tone`: `black` (symptoms, guides, any chapter with a dark photograph), `white` (the peptide list, which uses the one white-background photograph), `ivory` (peptide profiles, evidence, About), `champagne` (contact, FAQs) and `wine`, the deep red of every closing chapter. Headline accents and the large numerals are filled with a gold gradient like the logo (`--gold-fill` on light chapters, `--gold-fill-dark` on dark ones). Gold is dark enough to read as text only in its deep shade, so small gold text on light backgrounds always uses `--gold-deep`. Red is kept for the Contact button, the closing chapters, the "experimental" label and form errors. Buttons are black on light chapters (red when pointed at) and gold on dark ones.
- Photographs: every picture is listed once in `src/data/photos.mjs` and placed by name in `src/templates.mjs`. They appear five ways: behind an opening chapter (`pageTop({ photo })`), as a full-width picture on its own (`plate()`, with `center` for a centred line and buttons), leading a chapter with a rail of tall cards rising over its lower half (the `hm-spot` chapters on the home page), behind the closing chapter of symptom pages and guides (`finale({ wide: true })`), and in an arched window beside the other closing chapters. The pictures of people are all on the home page (two take turns in the hero) and close the symptom pages and guides; the product and brand pictures are on the home page's peptide chapter and the inner pages. They are generated brand images in the style of the supplied adverts (evening light, black and burgundy silk, black-and-gold Femalin boxes and vials), not photographs of real people or of real stock; replace them with real photography whenever it is available. All are dark with the subject on the right, except `vialsBoxes`, which is on white: a dark picture needs a dark chapter (`black` tone) and white words, and the white one needs the `white` tone. To swap a picture, replace its file in `src/assets/img/photos` (same name) or point the entry at a new file, make its two smaller copies as well (`name-800.webp` and `name-1280.webp`, 800 and 1280 px wide, which phones and small frames use; `community` has only the 800 copy), then adjust `pos`/`arch` so faces stay in view. Pictures are saved 1920 px wide as WebP; `pos` and `arch` are CSS object-position values, so 0% keeps the left or top edge in view and 100% the right or bottom edge.
- Home page cards: the two rails use one tall card (`concernCard`, `peptideCard` in `templates.mjs`): small tags on top, a round picture, the name, a line of text and a pill button; the whole card is the link. Concern cards count the profiles their page points to; peptide cards carry the profile's own evidence label and never a picture of a product, because being in the library does not mean Femalin offers the compound (the note under that rail says so).
- Words over photographs are white or gold on a dark wash (black on a white wash over the one light photograph), and were measured at 4.5:1 or better (3:1 for large headlines) against the real pixels behind them at phone, tablet and desktop widths. Below 980 px the photograph moves above the words instead of behind them. Re-check this if a picture is replaced with one that is busier or lighter on its left side.
- Movement: pieces rise into place as they scroll into view, the home page hero changes photograph every 6.5 seconds (the next picture fades in over the one before; there is a pause button and dots, and it holds while the pointer or keyboard focus is on it), the counts on the home page count up, card rails drag with a mouse, FAQ answers open smoothly, and pages fade into one another. These are in `src/assets/js/main.js` and the "Photographs and movement" part of `styles.css`. The list of pieces that rise is written twice, as `RISE` in `main.js` and as the `:is(...)` list in `styles.css`; keep the two the same. The first screen of each page is shown at once and never waits for the script. The sliding line of large type is done by the browser alone (CSS scroll-driven animation, no script); browsers without that feature show it still. For that to work, the rounded chapters clip with `overflow: clip`, not `hidden`. The two photo-led chapters with card rails (`hm-spot`) were measured to scroll as smoothly as the page did before them: their photographs stand still, their cards are tinted rather than live-blurred, and the cards answer the pointer with colour only. Keep it that way if they are restyled; live blur and lifting cards there roughly doubled the work per scroll step. Do not add `backdrop-filter` (live blur) or make photographs drift with the scroll: on a high-resolution laptop they cut scrolling from about 30 frames a second to 7, so the header, question cards and glass buttons use plain tints. None of the movement runs for visitors whose device asks for reduced motion, the site is complete with JavaScript off, and if the script fails to load the page shows everything after 3.5 seconds.
