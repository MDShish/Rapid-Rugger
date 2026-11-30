# Rapid-Rugger: what the team should be able to explain

## The main product decision

The prototype treats a spoken description as a draft, not as trusted inventory. It shows the transcript and extracted fields, asks for missing required details, and sends `confirmed: true` only after the seller reviews the listing. The API validates the required fields before saving. Buyer results come from that catalog and show the saved values and confirmation time.

## The request path

1. The browser Speech Recognition API produces text after the seller grants microphone access.
2. `public/app.js` runs a small explicit parser for common size, colour, material, price, stock and Hindi-English number patterns. A seller can add a local colour/material synonym in the shop dictionary; that explicit synonym is checked in later seller and buyer transcripts.
3. The seller edits the transcript or fields. Missing fields get a visible and spoken follow-up.
4. The seller may attach a JPEG, PNG or WebP photo (up to 2 MB), reviews all fields and confirms. The photo is a visual listing attachment, not an input to automated product recognition.
5. The browser sends the reviewed listing to `POST /api/listings`.
6. `src/http-app.js` validates the request and photo, assigns a new ID and confirmation time, then asks `src/file-store.js` to write the record and any image to the Docker data volume.
7. A buyer request goes to `POST /api/search`. The API filters the catalog and returns actual stored records. The browser explains the fields that matched and shows the seller photo when one exists.
8. A seller opens a catalog item's stock panel, dictates the **current count left** into its focused transcript with Wispr Flow or the browser mic, reviews the parsed count, and confirms. `PATCH /api/listings/:id/stock` validates the count and updates the confirmation time. Zero stock is kept as a record but omitted from buyer search.

## Architecture

- `public/` contains the responsive interface and the client-side Hindi-English parser, edit/review states and speech input paths.
- `src/catalog.js` owns catalog validation, normalized comparisons and stock-aware matching.
- `src/file-store.js` owns the JSON catalog, image validation/storage and serialized catalog mutations.
- `src/http-app.js` owns the keyless Node HTTP routes and safe static/media serving.
- `server.js` is the process entry point. Docker Compose persists catalog data in a named volume.

Wispr Flow is not an embedded transcription API in this build. Its installed desktop dictation writes into the focused transcript when the user invokes their configured shortcut. This avoids asking builders for a Flow or AI key and does not overstate the integration.

## Why no LLM is in this prototype

The prompt is short and the catalog fields are structured. A deterministic parser keeps the demo free of secret keys and paid model calls, and makes it clear when the parser does not understand something. It handles only a limited vocabulary. A real pilot should measure correction rates before deciding whether a model would improve results enough to justify its cost, latency and language risks.

## Known limits to disclose

- Sample listings are synthetic. They do not represent a real seller's current stock or prove demand.
- The browser controls speech quality and language support. Hindi-English code-switching may need transcript edits.
- The demo has no user accounts, separate seller catalogs, inventory synchronization, checkout or payment.
- The demo can manually update the current count after a seller checks it. It does not know that a sale occurred and does not automatically decrement stock.
- Photos are optional, limited to 2 MB, and do not power visual search or automatic attribute extraction.
- The public photo gallery contains eleven user-supplied visual references, kept separate from synthetic listing fields, prices and stock. A photo with another store's watermark is excluded; none of the gallery photos are asserted to be current store inventory.
- Shop vocabulary and usage counters are stored in browser local storage; they are not shared across devices or accounts.
- The activity panel counts prototype actions on one browser. It does not measure sales, time saved or customer impact.
- Sellers must confirm a new count when stock changes. A timestamp cannot guarantee that an item is still available.
- The first language scope is Hindi, Hindi-English and English (India). Kannada is not supported in this prototype.

## Questions to rehearse before recording

- Why does voice help this seller during a customer interaction?
- What stops a misheard price or colour from silently becoming a listing?
- Where does the confirmation timestamp come from, and what does it not guarantee?
- What happens if speech recognition is unavailable or expensive?
- Which parts work without speech or an external service?
- What data would be required to test whether this improves the seller's day?

## Code ownership

AI tools are allowed for this hackathon, but each teammate should read the code and make changes they can explain. Do not present generated code as a contribution you personally wrote without reviewing and owning that work.
