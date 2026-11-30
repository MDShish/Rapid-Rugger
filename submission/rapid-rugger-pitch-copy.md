# Rapid-Rugger - Round 2 pitch copy

## Slide 1 - Rapid-Rugger

### Voice-confirmed carpet stock for Bengaluru

Rapid-Rugger helps small carpet sellers in Bengaluru turn a natural Hindi or Hindi-English description into a confirmed listing, attach a photo of the actual carpet and help buyers search by speaking. A seller-managed shop dictionary can map local colour or material phrases to catalog terms.

**Round 2 extension of the Round 1 idea**  
**Theme:** Livelihoods and small business  
**Team base:** Karnataka  
**Market connection:** Carpets sourced from Uttar Pradesh and sold by local sellers in Bengaluru

## Slide 2 - The problem in a carpet shop

Small carpet sellers can describe their stock aloud, but a digital listing asks them to enter separate details such as size, colour, material, price and pieces in stock. Doing this while serving customers can interrupt the sale.

Buyers often start with a plain-language need: a size for a room, a preferred colour or a budget. A filter-based catalog makes them translate that request into fields before they can see what is available.

This is a problem hypothesis grounded in the team's local carpet-selling context, not a claim that every shop works this way. The pilot will observe how often sellers face the entry task and whether buyers find a useful match.

## Slide 3 - A voice-confirmed path to a real listing

1. A seller says, for example, "Ek red carpet, five by seven feet, wool, price six thousand eight hundred, two pieces in stock."
2. Rapid-Rugger shows an editable transcript and extracts only details it can identify from the words spoken.
3. It asks one short question for each required detail that remains missing. The seller can answer aloud or edit the field.
4. If a seller uses a local colour or material phrase, the seller can teach a shop-specific mapping once in the browser. The explicit mapping is checked in later transcripts; it is not automatic learning.
5. The seller may attach a photo of the actual item, then reviews size, colour, material, price and stock and confirms. The app saves the listing, optional photo and confirmation time.
6. A buyer speaks a preference. The app searches saved catalog facts and shows the listed details, availability, item photo when supplied and reason for each match.
7. When stock changes, a seller dictates the **current count left**, reviews the parsed number and confirms. The app updates the stock-check time; zero stock is hidden from buyer search. This is a seller-checked update, not automatic sale detection.

If the app finds no match, it says so and asks whether the buyer wants to change a preference. It never fills in an unknown product attribute or invents a result.

The photo is only a visual listing attachment. The prototype does not use computer vision to read carpet details or perform image-similarity search.

## Slide 4 - Users and first pilot

**Sellers:** Small carpet sellers in Bengaluru who source carpets from Uttar Pradesh and currently explain stock to customers in person. The first pilot target is one seller, followed by up to three if the workflow proves useful.

**Buyers:** People in Bengaluru who want to compare locally available carpets by size, colour, material or budget without typing several filters.

**Pilot targets, not current usage:** Start with 15 to 20 confirmed listings and observe 20 buyer searches over two weeks. Record which searches return an available match, how many listing fields need correction, and the time from first description to saved listing.

The team has not yet verified a citywide count of eligible sellers. It will map nearby carpet shops during the pilot before making a larger market-size claim. Prototype activity counts stay in browser storage and are not evidence of sales or impact.

## Slide 5 - What the prototype depends on

The catalog and API run in Node.js and store demo listings and uploaded photos in the mounted local data volume. Docker Compose starts the app. No paid AI model, cloud database, API key, checkout or payment service is required. Shop vocabulary and prototype activity counts are stored in the current browser only; they are not shared across devices.

Voice capture uses the browser's Speech Recognition API when the browser supports it and the user grants microphone access. Spoken questions use browser text-to-speech. Recognition quality, supported languages and internet requirements vary by browser.

The Hindi-English prototype keeps the transcript and extracted fields editable. Wispr Flow is used through its installed desktop app: the user focuses the transcript, invokes the shortcut configured in Flow and reviews the dictated words. This is not an embedded Flow API integration. Browser mic is an alternate path and typing remains available. The app starts without a Wispr, AI or other secret key. Photos are attached to listings but are not automatically analysed. Current stock can be changed only when a seller checks and confirms it; the app does not detect or decrement a sale automatically. If speech recognition becomes costly or unavailable, the same confirmation flow remains usable with typed input or a replaceable provider selected for a later pilot. Cormorant Garamond, DM Sans and Manrope load from Google Fonts for visual styling; local serif and sans-serif fallbacks keep the app readable if those fonts are unavailable.

## Slide 6 - Launch, measurement and risk

Begin with a seller already reachable through the team's local carpet network. With consent, replace synthetic demo records with that seller's confirmed stock and photos; share a simple catalog link with nearby buyers. Teach only the local product terms the seller wants to map. Invite nearby sellers only after the first seller can list stock and buyers can find it reliably. After an in-person sale, the seller must check and confirm the new remaining count; automatic sales and inventory synchronization are outside this prototype.

**Pilot measures:** Compare listing time with the seller's current manual process; track corrections before confirmation; count searches that return an actually available match; and record stock mismatches reported by buyers. Initial targets are 15 to 20 confirmed items and 20 buyer searches in two weeks. These targets test usefulness; they do not claim sales growth.

**Main risks:** Speech can mishear a colour, size, price or remaining count; a seller-managed vocabulary mapping can be wrong; a photo can be stale; and stock can change after confirmation. The prototype keeps transcripts and fields editable, requires confirmation for listings and stock updates, shows when details were checked and never treats a sample listing as real inventory. It cannot detect a sale or sync multiple shops' inventory. The activity panel counts only actions on the current browser and does not establish business impact.

The current catalog uses synthetic sample data. It demonstrates the flow, not real demand, production readiness or increased carpet sales.
