# ALMOND Beauty Salon — review draft

A temporary, static preview of the supplied **ALMOND Website v2** design. Hosted on GitHub Pages while the owner reviews the layout and decides on permanent hosting.

## Review

- Explore Home, Services & Prices, About, Gallery, Location & Contact, Policies, and Design notes.
- Try the service and gallery filters, room-experience tabs, gift-card amounts, package preview, and language selector.
- Review on a phone and computer. English, Ukrainian, and Russian cover all page content, services, packages, policies, forms, chat previews, and dialogs. Brand names and contact details stay unchanged; Lillia should review final wording.
- The palette follows the December 6 logo: ivory `#FBF8F1`, deep blue `#406375`, and warm gold `#C99A43`. Large headings and display text use the logo gold. Blue controls use ivory text, and body copy uses dark blue. The light footer keeps the transparent gold-and-blue logo readable. The full-menu, gallery, and policies action buttons use the same filled, rounded style as the main contact button. All site buttons have rounded corners; click fireworks and ripples are removed. Contact and location details use line icons.
- Packages follow the owner's current cards: Perfect Pair $235 / six months; Monthly Manicure $330 / three prepaid visits (expiry not supplied); Holiday Package $650 / three months. No unverified savings claims are advertised.
- Six owner-supplied nail-work photos appear in the home gallery, full gallery, and manicure/design previews. Home, Services, and Gallery use consistent square nail-photo crops with per-photo focal positions. Captions sit below the image. Home and Gallery link to the uncropped original image.
- Portraits of Lillia Bright, Olesia Karpets, and Nataliia appear on Home and About. Reviews, salon interiors, and pedicure photos are still pending.
- The homepage starts with the blue/accent manicure clip, then the rose manicure clip, and repeats continuously. The two clips are joined in `assets/almond-home-loop-blue-first.mp4` for uninterrupted playback. Both original clips also appear in the gallery with manual playback controls. The full portrait frame is retained, with a soft backdrop, silent looping playback, pause/play controls, and a poster fallback. Reduced-motion preference disables autoplay. It appears above the introduction on phones. See `assets/credits.json` for provenance.
- The gold-and-blue almond/leaf logo in `assets/almond-logo-gold-transparent.png` comes from the owner’s December 6 image. Its background was removed with the built-in image editor and retained as PNG alpha transparency. Header and footer show the same artwork directly against the site colors; CSS crops only transparent outer margins.
- Fresha booking wiring is ready, but `site-config.js` still needs ALMOND’s verified direct booking URL. No booking link is displayed while it is missing. Payments are not connected. Form and chat submissions are browser-only demonstrations and do not send messages. Actual phone, text, WhatsApp, email, and directions links open the appropriate external application.

## Run locally

No build or installation is required:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`.

Run the regression checks with `node --test tests/*.test.cjs`. These cover export compatibility, full translation coverage, service filters, document language, shared package data, the corrected address, Fresha configuration, and reduced-motion video behavior. The exported page-update hook has been adapted to the supplied runtime, which passes previous props without previous state.

## Deploy

GitHub Pages publishes the root of the `codex/draft` branch. `.nojekyll` keeps the export buildless. Push changes to `codex/draft` to update the preview. The preview includes a `noindex` request for search engines and has no custom domain attached.

The source is the supplied HTML export and its generated `support.js` runtime. `copy.js` and `i18n.js` share static and dynamic translations; `site-config.js` holds the corrected address, opening status, and Fresha link; `packages.js` holds package facts; `media.js` maps the supplied portfolio and team portraits; `icons.js` renders decorative line icons. The runtime loads pinned React and Babel browser bundles from unpkg; fonts load from Google Fonts. Both full-color Google Maps embeds and directions links use `2629 Connecticut Ave NW, Suite 200, Washington, DC 20008` and selected language without an API key. No paid hosting service, analytics, form backend, or chat provider is configured.

Before launch, replace placeholders, approve prices and policies, review translations, add ALMOND’s verified Fresha direct link, configure messaging providers, and remove the preview labels and search-engine exclusion.

## Connect Fresha

In ALMOND’s Fresha account, use **Online presence → Direct links → Create link**, choose appointments and the salon’s location/services/team, then copy the public link. Set `freshaBookingUrl` in `site-config.js` to that exact verified link. All primary actions then show “Book now”; the dialog opens Fresha in a new tab. Do not use a competitor’s link or guess a venue ID.

Opening status is separate: keep `openingConfirmed: false` until Lillia confirms the salon is open. Connecting booking must not turn the opening banner into an unverified “Now open” claim.

Official setup instructions: https://www.fresha.com/help-center/knowledge-base/online-presence/101325-create-direct-links
