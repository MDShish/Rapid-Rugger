# Rapid-Rugger

Rapid-Rugger is a voice-first carpet listing and discovery prototype for small sellers in Bengaluru who source carpets from Uttar Pradesh. A seller adds stock in Hindi or Hindi-English, checks the extracted details, fills any missing values and confirms before saving. A buyer describes size, colour, material or budget and searches the confirmed demo catalog.

The product's distinctive step is a **voice-confirmed stock receipt**: every saved listing carries the time it was confirmed, and the buyer sees only attributes and availability that exist in the catalog. Sellers can attach an optional photo of the actual item. A small shop dictionary lets a seller map a local colour or material phrase to the term used in the catalog; it is stored in that browser and checked against later transcripts. The prototype does not guess a product detail, infer attributes from a photo, or claim a match that is absent from its data.

This is a separate Round 2 prototype. It does not change the existing Rapid-Rugger marketplace, live backend, checkout or payment flow.

## Start the app

Requirements: Docker Desktop with Compose. A local run needs Node.js 20 or later.

```sh
docker compose up --build
```

Open <http://localhost:8080>. The app starts without API keys. The first run creates a local JSON catalog containing clearly labelled synthetic demo records. Newly confirmed listings persist in the Docker volume.

For a local run with Node.js 20 or later, use `npm start`; the JSON catalog is created in the project's `data/` directory.

## Voice and fallback behavior

- The browser Speech Recognition API captures speech when the user taps a microphone and grants browser microphone access.
- Choose Hindi + Hinglish or English (India). The prototype accepts common Hindi, English and mixed-language colour and number words, then shows an editable transcript and fields.
- Free-form speech remains the starting point; fields are a review and correction step, not a required menu of choices. A seller may attach one JPEG, PNG or WebP photo up to 2 MB to a listing. The photo is shown to buyers but is not analysed to fill product details.
- **Wispr Flow path:** click “Use Wispr Flow” to focus the relevant transcript, then invoke the shortcut configured in the installed Wispr Flow app. Flow dictates into the focused field; review the inserted transcript before parsing or saving. This is a device-level dictation workflow, not an embedded Wispr API integration. The app does not require a Wispr or AI key.
- **Current-stock check:** open “Update stock by voice” on a catalog card, say how many pieces are currently left, review the count and confirm. Setting stock to zero hides that listing from buyer search. This changes only the prototype catalog; it does not process sales or decrement stock automatically.
- The shop dictionary and prototype activity counts are saved in browser local storage. They are per-browser demo settings, not shared accounts or real seller-performance metrics.
- Browser support and recognition quality vary. If speech recognition is unavailable or unclear, the user can type into the transcript or use a voice typing tool such as Wispr Flow, then edit before continuing.
- Spoken follow-up questions can use browser text-to-speech. The text question stays visible if speech output is unavailable.
- There is no paid AI model, cloud speech API key, checkout, payment integration or connection to the existing live marketplace.

## API

- `GET /api/health` reports whether the keyless demo service is running.
- `GET /api/listings` returns the synthetic catalog and seller-confirmed prototype listings.
- `POST /api/listings` saves a listing only when `confirmed: true` and all required fields pass validation.
- `PATCH /api/listings/:id/stock` updates the current available count only when `confirmed: true`; it refreshes the seller-confirmed timestamp. A count of zero excludes the listing from buyer results.
- `POST /api/search` filters the current catalog by exact size and optional colour, material and maximum price. Out-of-stock items never appear in results.
- Confirmed listing photos are stored in the Docker data volume and served from `/media/<generated-id>`. The server accepts only validated JPEG, PNG and WebP image data up to 2 MB.

All records are demo data. Do not represent the sample items or prices as real shop inventory. The prototype covers adding a listing, manually confirming a current stock count and finding it. It does not know when a sale takes place and does not automatically decrement stock.

## How the flow works

```text
Seller speech
  -> browser transcript
  -> editable detail extraction
  -> visible follow-up for missing fields
  -> seller confirmation
  -> Node API validation and JSON save
  -> optional current-stock dictation and seller confirmation
  -> buyer speech and catalog search
  -> result with listed facts and confirmation time
```

The browser parser uses explicit vocabulary and number patterns; it is not an AI model. This keeps the demo keyless and makes its behavior inspectable. It will not understand every accent or phrase, so the transcript and fields remain editable. The shop dictionary is a user-managed synonym list, not automatic learning. Uploaded photos are shown with their own confirmed listing; buyers search by confirmed text fields, not image similarity. Wispr Flow is used through its installed desktop dictation and the focused transcript field; the prototype does not claim direct access to Flow's speech engine.

## Store link and demo imagery

The Rapid-Rugger interface links directly to the [Shamir Carpet Store Google Maps listing](https://www.google.com/maps/place/Shahmir+Carpet+Store/@13.0424919,77.5498626,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae3df827f889ad:0x40fa164a9db52f8f!8m2!3d13.0424919!4d77.5498626!16s%2Fg%2F11tmjfpt2m) for public photos and directions. Those photos stay on Google Maps, where their source and listing context are visible; they are not copied into this repository or presented as current inventory. The catalog's built-in patterned swatches are explicitly illustrations for synthetic demo listings. An uploaded photo appears only on the listing its seller confirms.
