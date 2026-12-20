# Wireless Deal Phone Repair: concept preview site (v3)

A free concept preview of a one-page website for Wireless Deal Phone Repair, 2769 Coney Island Ave, Sheepshead Bay, Brooklyn. It shows the owner what their own site could look like. It is not the official site and is not published.

## Look

The storefront, cleaned up. Royal blue like the PHONE REPAIR sign, white condensed caps with the sign's red drop shadow (Barlow Condensed), Manrope for reading, signal yellow for every call button, a lime dot for "open now", white and silver surfaces like the slatwall interior. The repair bench section is dark navy so the blue silicone mat glows.

## Signature piece: the repair bench

"What's wrong with your phone?" A real photo of a blue repair mat. A phone with a cracked screen lies on it. As you scroll (desktop, the section pins), the cracked screen lifts and flips onto the mat, then the battery comes out, then the logic board, front camera and earpiece. The last frame is the full teardown laid out as in the original photo. Each step selects a matching problem on the right ("Cracked screen", "Screen replacement", "Battery drains fast", "Won't charge, camera, water") with a Call button.

- Built from stock photos, not drawings. `assets/bench/mat.webp` is one Unsplash teardown photo with the moving parts removed and the mat filled in; the parts are cut out of the same photo (`battery`, `board`, `camera`, `speaker`, `display`) and the cracked screen comes from a second photo by the same photographer on the same mat. They are positioned in the 1600 x 1066 photo's coordinates, so the final frame matches the source photo.
- GSAP + ScrollTrigger (scrub, pin) and Lenis smooth scroll, from jsDelivr. No build step.
- Phones and tablets: no pinning. Tap a problem and the phone animates to that step. Reduced motion: no smooth scroll or pinning, taps jump straight to the step. Without JS: the finished teardown shows, and all text is in the HTML.

## Sections

Hero (address, rating 4.7 from 545 Google reviews, open-now status, Call and Directions), repair bench, "What we fix" photo grid, quote helper (pick a phone and a problem, it writes the sentence to say on the phone, no prices), Google rating, FAQ, visit (address, hours, full-color Google Map), footer. Mobile has a sticky Call / Directions bar once the hero buttons scroll away.

## Placeholders the owner must fill

- The real repair list and brands (the grid and the bench list are labeled examples).
- Prices for the quote helper (none were invented).
- Repair times, walk-in policy, warranty (FAQ answers are placeholders).
- A favorite Google review, with permission.
- Holiday hours.
- Real photos of the shop and its bench to replace the stock photos.

Real facts used: name, address, phone, hours (every day 10am to 7pm), Google rating and review count, map location.

## Photo credits

All photos are placeholders from Unsplash (Unsplash License). None of them show the real shop.

| File | Photographer | Source |
|---|---|---|
| `assets/bench/*` (mat, battery, board, camera, speaker, display), `photos/tools.webp` | Fotografia Lui Vlad | https://unsplash.com/photos/iphone-components-are-disassembled-on-a-blue-mat-8MCqpmAtBs0 |
| `assets/bench/front.webp`, `photos/screen.webp` | Fotografia Lui Vlad | https://unsplash.com/photos/broken-smartphone-screen-on-a-blue-surface-pKw0NaV8Ubk |
| `photos/hero.webp`, `hero-m.webp`, `backglass.webp` | Fotografia Lui Vlad | https://unsplash.com/photos/a-disassembled-iphone-and-repair-tools-on-a-mat-A-EtdVkNSCA |
| `photos/battery.webp`, `hands-wide.webp` | Vitalijus | https://unsplash.com/photos/a-person-in-blue-gloves-is-repairing-a-cell-phone-6E3oMj688Nk |
| `photos/port.webp` | Gavin Phillips | https://unsplash.com/photos/close-up-of-a-red-smartphone-charging-port-gXxZKh7UJJo |
| `photos/board.webp` | Alexandre Debiève | https://unsplash.com/photos/macro-photography-of-black-circuit-board-FO7JIlwjOtU |
| `photos/tech.webp` | Clint Bustrillos | https://unsplash.com/photos/man-repairing-android-smartphone-K7OUs6y_cm8 |

## Preview locally

Run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Files

- `index.html`: the page, with MobilePhoneStore JSON-LD, noindex meta tag.
- `styles.css`: all styles.
- `main.js`: open-now status in New York time, sticky header and mobile dock, quote helper, the repair bench.
- `assets/`: WebP photos and bench cutouts (about 0.6 MB total).
- `robots.txt`: blocks all crawlers while this is a preview.

## Deploy on GitHub Pages (later, once approved)

1. Fill every placeholder and remove the concept-preview banner and footer line.
2. Remove the `noindex` meta tag and change `robots.txt` to allow crawling.
3. Push to a GitHub repo, then Settings > Pages > Deploy from branch `main`, root folder.

No build step. Google Fonts, jsDelivr (GSAP, Lenis) and the Google Maps embed load from outside.
