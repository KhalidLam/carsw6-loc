# CARSW6 car rental site

Static site in plain HTML, CSS and JavaScript. No build step and no dependencies.

## Run locally

    python3 -m http.server 8000

Open http://localhost:8000. Use a server: the hero video is loaded with `fetch`, which fails when the file is opened directly.

## Files

- `index.html`: markup, styles and scripts for the customer side and the agency side
- `cars/`: car photos (transparent WebP)
- `intro/`: hero video (`pc.mp4`, `tel.mp4`) and posters. `body.webp` and `wheel.webp` belonged to the old opening animation and are no longer used.
- `icon.png`: favicon

## Where to change things (all in `index.html`)

- WhatsApp number: `const WA` (header, footer and booking messages all use it)
- Cars, prices, deposits: `const seed`. Raise the version `v` and its migration check when you change them, because visitors keep a saved copy.
- Long-rental discount: `const off`
- Rental conditions: the `#cond` section

## Before going live

- The agency side is at `/#admin` and has no login. It is a demo.
- Cars and bookings are stored in each visitor's `localStorage`. Nothing is shared between devices. Real availability needs a backend, a database and authentication.
- Booking asks only for dates, name and phone, then opens WhatsApp with a prefilled message. Pickup place is arranged on WhatsApp.
- Prices, years, fuel, gearbox, conditions and sample bookings are placeholders to confirm.
- Check that you have the right to use the car photos.
- `<meta name="robots" content="noindex">` keeps the site out of search engines. Remove it at launch.
