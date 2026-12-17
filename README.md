# CARSW6 car rental site

Static site in plain HTML, CSS and JavaScript. No build step and no dependencies. Customer side in French, English and Arabic; agency side in French.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000. Use a server: the hero video is loaded with `fetch`, which fails when the file is opened directly. Add `?lang=en` or `?lang=ar` to force a language.

## Files

- `index.html`: markup, styles and scripts for the customer side and the agency side
- `apps-script/Code.gs`: Google Apps Script that stores booking requests in a Google Sheet
- `cars/`: car photos (transparent WebP)
- `intro/`: hero video (`pc.mp4`, `tel.mp4`) and posters. `body.webp` and `wheel.webp` are no longer used.
- `icon.png`: favicon

## Where to change things (all in `index.html`)

- Settings: `const CFG` at the top of the main script
  - `sheet`: Google Sheets web app URL (see below). Empty means requests only go to WhatsApp.
  - `demo`: shows the "demo / sample" notes. Set to `false` once prices, reviews and address are real.
  - `agency`: map position (`lat`, `lng`) and `address`. The current position is a placeholder in central Casablanca.
  - `reviewUrl`: the Google "leave a review" link of the agency listing
  - `admin`: turns the demo agency page at `/#admin` on or off
- Texts in the three languages: `const T`
- Reviews: `const REVIEWS` (currently samples)
- Extra photos per car: put the files in `cars/` and list them in `const GALLERY` under the car id. Cars with two or more photos swipe automatically every 4 seconds; visitors can also swipe them by hand.
- WhatsApp number: `const WA`
- Cars, prices, deposits: `const seed`. Raise the version `v` and its migration check when you change them, because visitors keep a saved copy.
- Long-rental discount: `const off`

## Booking requests in Google Sheets

1. Create an empty Google Sheet, then Extensions > Apps Script.
2. Paste `apps-script/Code.gs`, optionally set `NOTIFY_EMAIL`, and save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
4. Copy the URL ending in `/exec` into `CFG.sheet` in `index.html`.

Each request lands in the "Réservations" tab with the status "En attente". Call the customer, then set the status to "Confirmée": the site reads confirmed dates on every visit and shows that car as booked for everyone. Only car and dates are exposed, never names or phone numbers. After editing the script, publish a new version of the deployment.

## Hosting on Cloudflare Pages

Workers & Pages > Create > Pages > Connect to Git > pick this repository. Framework preset: None. Build command: empty. Build output directory: `/`. Every push to `main` redeploys. `_headers` sets security headers and caches photos and videos for 30 days.

## Before going live

- The agency page at `/#admin` has no login and keeps data in the browser only. Set `CFG.admin` to `false` once Google Sheets is set up.
- Replace the sample reviews with real ones before real customers see the site, or remove them.
- Replace the placeholder map position and address.
- Prices, years, fuel, gearbox, conditions and sample bookings are placeholders to confirm.
- Check that you have the right to use the car photos.
- `<meta name="robots" content="noindex">` keeps the site out of search engines. Remove it at launch.
