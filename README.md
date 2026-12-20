# Wireless Deal Phone Repair: concept preview site

A free concept preview of a one-page website for Wireless Deal Phone Repair, a phone repair shop in Sheepshead Bay, Brooklyn. It shows the owner what their own site could look like. It is not the official site and is not published.

Look: Broadside: a printed storefront bill. Buff paper, near-black ink, tall Six Caps wood-type capitals over Bevan and Archivo Narrow, heavy rules, one vermilion band for the quote call.

## Signature piece: "Inside your phone" (an illustration)

A line drawing of a generic smartphone that comes apart as you scroll: front glass, display, frame and charging port, camera module, logic board, battery, back glass. Each layer has a numbered leader line, and the key beside it links each part to the matching "What we fix" item. Hovering a key row lights that part in vermilion.

- It is an illustration of a typical phone, not any real brand or model, and it is captioned "Illustration of a typical phone. Ask us about your model."
- Built in inline SVG and a little JS. No libraries, no WebGL.
- Wide screens: the section pins while you scroll and the layers separate. Phones: it takes itself apart once when it comes into view. Reduced motion or no JS: the fully exploded diagram shows, still.
- The part to repair links (logic board to water damage, and so on) follow the example "What we fix" list, which the owner confirms.

Small touches: the 4.7 rating and 545 review count roll into place once when visible (odometer), and the placeholder "Book a repair" button draws a checkmark and says it is an example only.

## Placeholders the owner must fill

Every dashed box or dashed text on the page is a placeholder. Nothing in them is real yet.

- Repair price list: models and prices (no prices were invented).
- What we fix: the real list of repairs (current items are labeled examples).
- Warranty and turnaround: length, coverage, typical repair time.
- "Text a photo for a quote" button: needs a number that takes texts.
- "Book a repair" button: connects to Square, Setmore or another booking app.
- Review cards: the owner's chosen Google reviews (with permission).
- Storefront photo.
- Holiday hours.


Real facts used: name, address, phone, hours, Google rating and review count, map location.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Files

- `index.html`: the page, with LocalBusiness (MobilePhoneStore) JSON-LD.
- `styles.css`: page styles. It imports `tokens.css` (colors, fonts, spacing) and `base.css` (resets).
- `main.js`: open now badge and today's hours row in New York time, the exploded phone scroll, the odometer and the checkmark. The page works without it.
- `robots.txt`: blocks all crawlers while this is a preview. The page also has a noindex meta tag.

## Deploy on GitHub Pages (later, once approved)

1. Fill every placeholder and remove the concept-preview banner and footer line.
2. Remove the `noindex` meta tag and change `robots.txt` to allow crawling.
3. Push this folder to a GitHub repo, then Settings > Pages > Deploy from branch `main`, root folder.
4. Optionally add a custom domain under Pages settings and a canonical tag.

No build step, no frameworks. Only Google Fonts and the Google Maps embed load from outside.
