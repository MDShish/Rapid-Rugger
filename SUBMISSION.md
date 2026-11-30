# Round 2 submission checklist

## Form fields

- **Build type:** An extension of the Round 1 idea
- **Project name:** Rapid-Rugger
- **Theme:** Livelihoods and small business
- **State:** Karnataka (the team is based in Bengaluru; Uttar Pradesh is the carpet sourcing connection)
- **Code:** Public GitHub repository containing this app and `docker-compose.yml`
- **Demo:** Public or unlisted YouTube video, 3 minutes or less
- **Pitch deck:** `submission/rapid-rugger-pitch.pdf`
- **Live link:** Optional; this prototype is not hosted yet

## Suggested demo run of show (under 3 minutes)

1. **0:00-0:20 - Set the context.** Explain the local problem: carpet details are often explained in conversation, while listing them online means entering separate fields. Bengaluru is the team's base; Uttar Pradesh is the carpet-sourcing connection. State that the visible catalog is synthetic demo data.
2. **0:20-0:35 - Show Wispr Flow use.** Click “Use Wispr Flow” so the transcript is focused. Invoke the shortcut configured in the Flow desktop app, dictate a short description, and show the words arriving in the editable transcript. Do not claim the prototype calls a Flow API.
3. **0:35-1:15 - Add a listing.** Dictate naturally in Hindi + Hinglish. Leave one required detail out so Rapid-Rugger asks for it; answer it, optionally attach a carpet photo, review all attributes and confirm. Show the listing and its confirmation time.
4. **1:15-1:40 - Confirm changed stock.** On a catalog card, open “Update stock by voice”, dictate the current count left, review the parsed number and confirm. Use a demo item and explain that zero stock will remove it from buyer matches; this is a seller-confirmed count, not automatic sale tracking.
5. **1:40-2:15 - Search as a buyer.** Dictate a need such as a 5 by 7 carpet under INR 7,000. Show the actual matching sample listing, price, stock and the exact fields that match.
6. **2:15-2:30 - Show the honest failure case.** Search for an unavailable size or colour. Explain that the prototype says no match instead of inventing inventory.
7. **2:30-2:55 - Explain dependencies and limits.** Browser mic is an alternate; the app starts with no API key. Photos display but are not analyzed. The catalog and shop vocabulary are prototype data, and current stock changes only when a seller checks and confirms them.

Record the actual app screen and actual behavior. If microphone recognition is not available, use Wispr Flow dictation into the focused transcript. If Flow is unavailable too, use the visible text fallback and disclose that it was typed.

## Before the one-time submission

- Confirm the repository is public and contains the current build.
- From a clean download, run `docker compose up --build` and confirm the main screen loads at `http://localhost:8080`.
- Demonstrate the seller flow, a real catalog match, and a no-match result in the video.
- Keep the video public or unlisted and within three minutes.
- Upload the PDF pitch deck and confirm it stays below 10 MB.
- Keep all links public and working through 2 Dec.
