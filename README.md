# ALMOND Beauty Salon — review draft

A temporary, static preview of the supplied **ALMOND Website v2** design. Hosted on GitHub Pages while the owner reviews the layout and decides on permanent hosting.

## Review

- Explore Home, Services & Prices, About, Gallery, Location & Contact, Policies, and Design notes.
- Try the service and gallery filters, room-experience tabs, gift-card amounts, package preview, and language selector.
- Review on a phone and computer. The language selector currently changes the header, hero, and announcement; full translations still need completion and owner approval.
- Photo and review areas are intentional placeholders.
- Bookings and payments are not connected. Form and chat submissions are browser-only demonstrations and do not send messages. Actual phone, text, WhatsApp, email, and directions links open the appropriate external application.

## Run locally

No build or installation is required:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`.

Run the focused export-compatibility regression checks with `node --test tests/export-lifecycle.test.cjs`. The exported page-update hook has been adapted to the supplied runtime, which passes previous props without previous state.

## Deploy

GitHub Pages publishes the root of the `codex/draft` branch. `.nojekyll` keeps the export buildless. Push changes to `codex/draft` to update the preview. The preview includes a `noindex` request for search engines and has no custom domain attached.

The source is the supplied HTML export and its generated `support.js` runtime. The runtime loads pinned React and Babel browser bundles from unpkg; fonts load from Google Fonts, and the map is an OpenStreetMap embed. No paid hosting service, analytics, form backend, or chat provider is configured.

Before launch, replace placeholders, approve prices and policies, finish translations, configure ALMOND’s own Fresha and messaging providers, and remove the preview labels and search-engine exclusion.
