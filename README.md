<p align="center">
  <img src="docs/media/rapid-rugger-banner.svg" alt="Rapid-Rugger — Your voice is your interface" width="100%">
</p>

<h1 align="center">Rapid-Rugger</h1>
<p align="center"><strong>Voice-first commerce for the businesses that India runs on.</strong></p>
<p align="center">
  <a href="https://www.youtube.com/watch?v=LAqIZti9J88"><img alt="Watch demo" src="https://img.shields.io/badge/Watch%20Demo-YouTube-CC181E?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://script.google.com/macros/s/AKfycbw2MwJhsWKG9LJohR9Ap9E51-z0FuBOb6q3kKcTo4FMN1_m0IHGUUcq18puBhbfNBkW/exec"><img alt="Live storefront" src="https://img.shields.io/badge/Open-Live%20Storefront-355B47?style=for-the-badge"></a>
  <a href="submission/rapid-rugger-pitch.pdf"><img alt="Pitch deck" src="https://img.shields.io/badge/Read-Pitch%20Deck-A76A46?style=for-the-badge"></a>
</p>
<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="Docker" src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black">
  <img alt="Wispr Flow" src="https://img.shields.io/badge/Wispr%20Flow-Dictation-6150A8">
  <img alt="Keyless build" src="https://img.shields.io/badge/Build-No%20API%20Keys-355B47">
</p>
<p align="center"><a href="#quick-start--one-command-no-secret-keys">Quick start</a> · <a href="#what-makes-rapid-rugger-different">Features</a> · <a href="#technical-architecture">Architecture</a> · <a href="#business-impact-and-launch-plan">Business impact</a></p>

---

> **India runs on voice. Why should its businesses depend on keyboards?**

**A voice-first commerce prototype for independent carpet retailers and interior décor shoppers.**

Built for **India Runs on Voice — Round 2**, under the **Livelihoods and Small Business** theme. Our team is based in Bengaluru, Karnataka, with a carpet-sourcing connection to Uttar Pradesh.

[Watch the YouTube demo](https://www.youtube.com/watch?v=LAqIZti9J88) · [Open the live storefront](https://script.google.com/macros/s/AKfycbw2MwJhsWKG9LJohR9Ap9E51-z0FuBOb6q3kKcTo4FMN1_m0IHGUUcq18puBhbfNBkW/exec) · [Submission guide](SUBMISSION.md) · [Technical notes](PROJECT_NOTES.md) · [Repository pitch deck](submission/rapid-rugger-pitch.pdf)

## Watch Rapid-Rugger in action

<p align="center">
  <a href="https://www.youtube.com/watch?v=LAqIZti9J88"><img src="https://i.ytimg.com/vi/LAqIZti9J88/hqdefault.jpg" alt="Watch Rapid-Rugger's hackathon demo on YouTube" width="640"></a>
</p>
<p align="center"><a href="https://www.youtube.com/watch?v=LAqIZti9J88"><strong>▶ Watch the project demonstration</strong></a></p>

## Inspired by real craftsmanship

<table>
<tr>
<td width="33%"><img src="public/carpets/carpet-01.jpg" alt="Carpet reference photograph 1" width="100%"></td>
<td width="33%"><img src="public/carpets/carpet-02.jpg" alt="Carpet reference photograph 2" width="100%"></td>
<td width="33%"><img src="public/carpets/carpet-03.jpg" alt="Carpet reference photograph 3" width="100%"></td>
</tr>
<tr>
<td><img src="public/carpets/carpet-04.jpg" alt="Carpet reference photograph 4" width="100%"></td>
<td><img src="public/carpets/carpet-06.jpg" alt="Carpet reference photograph 6" width="100%"></td>
<td><img src="public/carpets/carpet-07.jpg" alt="Carpet reference photograph 7" width="100%"></td>
</tr>
</table>

*Actual reference photographs already included in the repository; not asserted to be current shop inventory.*

## The problem

Traditional carpet sellers know their products, but translating that knowledge into digital listings requires repetitive typing, multiple form fields and consistent stock updates. Customers face similar friction when searching by colour, size, material and budget.

Rapid-Rugger turns everyday conversations into structured, reviewable business actions. The goal is to make small-business digitization more accessible, especially for sellers who are comfortable speaking Hindi or Hinglish.

## What makes Rapid-Rugger different

**Wispr Flow is the input. Action is the output.** A spoken description becomes a draft, not trusted inventory. The seller reviews and confirms the extracted details before the system saves them.

The core innovation is a **voice-confirmed stock receipt**: every confirmed listing or stock update carries a server-generated confirmation timestamp. Buyers search actual stored attributes and positive stock counts rather than invented recommendations. The timestamp indicates the last seller confirmation; it does not guarantee real-time availability.

### Seller experience

- Dictate a product in Hindi, Hinglish or English, using Wispr Flow or supported browser speech recognition.
- Extract size, colour, material, price and stock into editable fields.
- Resolve missing details using visible follow-up questions and optional spoken prompts.
- Attach an optional actual product photo (JPEG, PNG or WebP, up to 2 MB).
- Review and confirm before saving a timestamped listing.
- Update current stock by voice; zero-stock items are excluded from buyer search.
- Add local colour/material synonyms to a browser-local shop dictionary.

### Buyer experience

- Describe a desired carpet naturally rather than filling several filters manually.
- Review or correct the extracted preferences.
- Search by size, colour, material and maximum price.
- See matching catalog records, available stock and confirmation time.
- Receive an explicit no-match result if no eligible item exists.

## Quick start — one command, no secret keys

This repository contains the independently runnable **Round 2 Node.js prototype**. It does not require a Wispr API key, LLM API key, Google account or paid backend service.

Prerequisite: Docker with Docker Compose.

```bash
git clone https://github.com/MDShish/Rapid-Rugger.git
cd Rapid-Rugger
docker compose up --build
```

Open **http://localhost:8080** in your browser.

The Docker named volume persists listings and uploaded photos. The initial catalog contains clearly labelled synthetic demonstration records. To run without Docker, use Node.js 20+ and run `npm start` from the repository root. The local data directory is `data/`.

Health endpoint: http://localhost:8080/api/health

## Try it in three minutes

| Step | Action |
| --- | --- |
| 1. Dictate | Click **Use Wispr Flow**, invoke your configured desktop shortcut and speak a listing. |
| 2. Review | Try: "Red wool carpet, 6 by 9, 12 pieces in stock." Supply the missing price when prompted. |
| 3. Confirm | Correct any misheard attributes and save. Observe the confirmation timestamp. |
| 4. Search | Say: "Red wool carpet, 6 by 9, under 8000 rupees." Use a confirmed listing with a matching price. |
| 5. Verify stock | Open **Update stock by voice**, confirm zero available pieces and repeat the search. The listing should no longer match. |

### How Wispr Flow is used

The installed Wispr Flow desktop app inserts dictated text into a focused transcript field. The application then parses the text, surfaces editable fields and executes confirmed actions. This is **device-level dictation compatibility, not direct Wispr API integration**.

Browser speech recognition is an alternative and may require microphone permission and network availability. Typed text works as a fallback; spoken follow-up questions depend on browser text-to-speech availability. The app itself starts without any secret keys.

## Technical architecture

```mermaid
flowchart TD
    A["Wispr Flow / browser microphone / typed text"] --> B["Editable transcript"]
    B --> C["Deterministic intent parser + shop dictionary"]
    C --> D["Review / missing-field follow-up"]
    D --> E["User confirmation"]
    E --> F["Node.js HTTP API"]
    F --> G["Validated JSON catalog + photo storage"]
    G --> H["Stock-aware buyer search"]
    H --> I["Matching records / explicit no-match"]
```

| Layer | Technology / responsibility |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript |
| Voice input | Wispr Flow desktop dictation; browser Speech Recognition API |
| Intent processing | Explicit vocabulary, number patterns and editable user-managed synonyms |
| Backend | Node.js HTTP API, input validation and stock-aware filtering |
| Persistence | JSON catalog and validated image files; Docker named volume |
| Deployment | Docker Compose, non-root container and health check |

### API reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Keyless service status |
| GET | `/api/listings` | Read the demonstration catalog |
| POST | `/api/listings` | Validate and save a confirmed listing |
| PATCH | `/api/listings/:id/stock` | Confirm the current available count |
| POST | `/api/search` | Return matching in-stock records |
| GET | `/media/<generated-id>` | Serve a saved listing photo |

Both listing creation and stock updates require `confirmed: true`. Required fields, numeric ranges and photo uploads are validated by the server. Search uses normalized comparisons and does not return out-of-stock listings.

### Project structure

```text
Rapid-Rugger/
├── public/             # UI, voice workflow and client parser
├── src/
│   ├── catalog.js      # Validation and matching
│   ├── file-store.js   # Catalog and photo persistence
│   └── http-app.js     # HTTP routes
├── data/               # Initial demo catalog
├── server.js           # Application entry point
├── Dockerfile
├── docker-compose.yml
├── PROJECT_NOTES.md
├── SUBMISSION.md
└── submission/        # Repository pitch material
```

## Companion storefront: Drip Drip Go

The optional [live storefront](https://script.google.com/macros/s/AKfycbw2MwJhsWKG9LJohR9Ap9E51-z0FuBOb6q3kKcTo4FMN1_m0IHGUUcq18puBhbfNBkW/exec) showcases a separate upgraded commerce experience, designed around sunrise/sunset themes, scroll-responsive motion, glassmorphism and conversational shopping.

The separately developed Batch 2 architecture uses Google Apps Script and a private Google Sheets database, with source-level implementations of email OTP, owner authenticator-based 2FA, role-based access, stock reservation, authoritative pricing and duplicate-order prevention. These are not dependencies of the Docker submission. Live authentication and production load have not been independently verified. Seller voice stock updates are demonstrated in the Node prototype; the upgraded inventory workspace uses authenticated forms.

## Business impact and launch plan

Rapid-Rugger targets independent carpet retailers and décor shoppers. Potential benefits include less repetitive data entry, multilingual accessibility, more relevant product discovery and better stock visibility.

- **Pilot:** Work with local carpet sellers to evaluate realistic Hindi/Hinglish listing and search tasks.
- **Measure:** Compare time per listing, correction rate, stock accuracy and search-to-cart conversion against the existing workflow.
- **Monetize:** Evaluate retailer subscriptions and optional transaction fees after validating demand.
- **Expand:** Extend the voice-to-action workflow to furnishings, handicrafts and interior décor.

These are proposed outcomes and business models, not measured traction or realized revenue.

## Current limitations and roadmap

The submitted prototype uses a deterministic parser, not an LLM. It supports a limited vocabulary; accents and code-switching can require correction. Sample inventory and prices are synthetic. Gallery images are supplied visual references, not claims of current stock. Uploaded photos are displayed, not analysed. The Node demo has no customer accounts, automated sale tracking, checkout or payment integration. The browser-local dictionary and activity counters are not shared across devices. A seller must manually confirm updated stock.

Future work includes seller pilots, broader Indian-language support, managed authentication, scalable inventory synchronization, semantic product discovery, visual search and authorized catalog imagery. Advanced AI should be evaluated against measurable improvements before adoption.

## Team

- MD Shish
- Sumit Kumar Pandey
- Md Shafaque

**Rapid-Rugger — Turning India's voice into business.**
