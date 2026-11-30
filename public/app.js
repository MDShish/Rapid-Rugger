const SHOP_TERMS_KEY = "rapid-rugger.shop-terms.v1";
const ACTIVITY_KEY = "rapid-rugger.activity.v1";
const THEME_KEY = "rapid-rugger.theme.v1";

function readLocalJson(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    return saved ?? fallback;
  } catch {
    return fallback;
  }
}

const savedTerms = readLocalJson(SHOP_TERMS_KEY, []);
const savedActivity = readLocalJson(ACTIVITY_KEY, {});

const state = {
  listings: [],
  speechRecognition: null,
  toastTimer: null,
  searchFilters: null,
  photoData: "",
  photoReading: false,
  parsedSnapshot: null,
  shopTerms: Array.isArray(savedTerms) ? savedTerms.filter((term) => term && typeof term.alias === "string" && typeof term.meaning === "string" && ["color", "material"].includes(term.kind)) : [],
  metrics: {
    listings: Math.max(0, Number(savedActivity.listings) || 0),
    searches: Math.max(0, Number(savedActivity.searches) || 0),
    matchedSearches: Math.max(0, Number(savedActivity.matchedSearches) || 0),
    stockUpdates: Math.max(0, Number(savedActivity.stockUpdates) || 0)
  }
};

const fields = {
  size: document.querySelector("#field-size"),
  color: document.querySelector("#field-color"),
  material: document.querySelector("#field-material"),
  price: document.querySelector("#field-price"),
  stock: document.querySelector("#field-stock")
};

const listingQuestions = {
  size: ["What size is this carpet?", "Carpet ka size kya hai?"],
  color: ["What colour should buyers look for?", "Is carpet ka rang kya hai?"],
  material: ["What is the carpet made from?", "Yeh carpet kis material ka hai?"],
  price: ["What price should we show in rupees?", "Iski keemat kitne rupaye hai?"],
  stock: ["How many pieces are available?", "Kitne pieces stock mein hain?"]
};

const colorWords = {
  red: ["red", "लाल", "lal"], blue: ["blue", "नीला", "नीली", "neela", "nila"],
  green: ["green", "हरा", "हरी", "hara", "hari"], black: ["black", "काला", "काली", "kala", "kali"],
  white: ["white", "सफेद", "safed"], cream: ["cream", "क्रीम", "ivory", "आइवरी"],
  beige: ["beige", "बेज"], brown: ["brown", "भूरा", "भूरी", "bhura"],
  maroon: ["maroon", "मैरून"], rust: ["rust", "रस्ट"], indigo: ["indigo", "इंडिगो"]
};

const materials = ["wool blend", "cotton blend", "jute blend", "polyester", "acrylic", "silk", "wool", "cotton", "jute"];
const materialWords = {
  "wool blend": ["wool blend"], "cotton blend": ["cotton blend"], "jute blend": ["jute blend"],
  polyester: ["polyester", "पॉलिएस्टर"], acrylic: ["acrylic", "ऐक्रेलिक"], silk: ["silk", "रेशम"],
  wool: ["wool", "ऊन", "un"], cotton: ["cotton", "कॉटन", "सूती"], jute: ["jute", "जूट"]
};
const numberWords = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  ek: "1", eka: "1", do: "2", teen: "3", char: "4", chaar: "4", paanch: "5", panch: "5", chhe: "6", saat: "7", sat: "7", aath: "8", nau: "9", das: "10",
  एक: "1", दो: "2", तीन: "3", चार: "4", पांच: "5", पाँच: "5", छह: "6", सात: "7", आठ: "8", नौ: "9", दस: "10"
};

function normalizeNumbers(text) {
  const normalized = String(text || "")
    .replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)))
    .replace(/\b[a-zA-Z]+\b|[\u0900-\u097F]+/g, (word) => numberWords[word.toLocaleLowerCase("en-IN")] || word);
  return normalized
    .replace(/\b(\d{1,2})\s+(?:thousand|hazaar|hazar|हजार|हज़ार)\s+(\d{1,2})\s+(?:hundred|sau|सौ)\b/gi, (_, thousands, hundreds) => String(Number(thousands) * 1000 + Number(hundreds) * 100))
    .replace(/\b(\d{1,2})\s+(?:thousand|hazaar|hazar|हजार|हज़ार)\b/gi, (_, thousands) => String(Number(thousands) * 1000))
    .replace(/\b(\d{1,2})\s+(?:hundred|sau|सौ)\b/gi, (_, hundreds) => String(Number(hundreds) * 100));
}

function cleanNumber(text) {
  const parsed = Number(String(text || "").replace(/[₹,\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : "";
}

function extractSize(text) {
  const normalized = normalizeNumbers(text).toLowerCase();
  const match = normalized.match(/(\d+(?:\.\d+)?)\s*(?:feet|foot|ft|फीट)?\s*(?:by|x|×|का|की)\s*(\d+(?:\.\d+)?)(?:\s*(?:feet|foot|ft|फीट))?/i);
  return match ? `${match[1]} × ${match[2]} ft` : "";
}

function extractColor(text) {
  const normalized = String(text || "").toLocaleLowerCase("en-IN");
  const custom = findShopTerm(normalized, "color");
  if (custom) return custom.meaning;
  for (const [canonical, synonyms] of Object.entries(colorWords)) {
    if (synonyms.some((word) => phraseIsPresent(normalized, word.toLocaleLowerCase("en-IN")))) return canonical[0].toUpperCase() + canonical.slice(1);
  }
  return "";
}

function extractMaterial(text) {
  const normalized = String(text || "").toLowerCase();
  const custom = findShopTerm(normalized, "material");
  if (custom) return custom.meaning;
  return materials.find((material) => materialWords[material].some((word) => phraseIsPresent(normalized, word))) || "";
}

function phraseIsPresent(text, phrase) {
  const alias = String(phrase || "").trim();
  if (!alias) return false;
  if (!/[a-z0-9]/i.test(alias)) return text.includes(alias.toLocaleLowerCase("en-IN"));
  const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(text);
}

function findShopTerm(text, kind) {
  return state.shopTerms
    .filter((term) => term.kind === kind)
    .sort((left, right) => right.alias.length - left.alias.length)
    .find((term) => phraseIsPresent(text, term.alias));
}

function extractPrice(text, allowSingleNumber = false) {
  const normalized = normalizeNumbers(text).toLowerCase().replace(/,/g, "");
  const patterns = [
    /(?:price|cost|at|for|rupees?|rs\.?|₹|कीमत|दाम|budget|under|below|within|upto|up to|तक)\s*[:=]?\s*(\d{2,7})/i,
    /(\d{2,7})\s*(?:rupees?|rs\.?|रुपये|रुपए)/i
  ];
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match) return cleanNumber(match[1]);
  }
  if (allowSingleNumber) {
    const numbers = normalized.match(/\d+/g) || [];
    if (numbers.length === 1) return cleanNumber(numbers[0]);
  }
  return "";
}

function extractStock(text) {
  const normalized = normalizeNumbers(text).toLowerCase();
  const match = normalized.match(/(\d+)\s*(?:pieces?|pcs|items?|पीस|in stock|stock|स्टॉक|available|रखे|हैं)/i) || normalized.match(/(?:stock|स्टॉक|available)\s*(?:is|है)?\s*(\d+)/i);
  return match ? cleanNumber(match[1]) : "";
}

function extractRemainingStock(text) {
  const normalized = normalizeNumbers(text).toLowerCase();
  const remaining = "(?:left|remaining|available|in stock|bacha|bache|bachi|baaki|बचा|बचे|बची|बाकी|उपलब्ध)";
  let match = normalized.match(new RegExp(remaining + "\\s*(?:(?:hue|hain|hai)\\s*)?(\\d+)", "i"));
  if (match) return cleanNumber(match[1]);
  match = normalized.match(new RegExp("(\\d+)\\s*(?:(?:pieces?|pcs|items?|पीस)\\s*)?" + remaining, "i"));
  if (match) return cleanNumber(match[1]);
  const stockLabel = normalized.match(/(?:stock|स्टॉक)\s*(?:is|hai|है)?\s*(\d+)/i);
  return stockLabel ? cleanNumber(stockLabel[1]) : "";
}

function extractSellerDetails(text) {
  return {
    size: extractSize(text),
    color: extractColor(text),
    material: extractMaterial(text),
    price: extractPrice(text),
    stock: extractStock(text)
  };
}

function extractBuyerPreferences(text) {
  const normalized = String(text || "").toLowerCase();
  return {
    size: extractSize(text),
    color: extractColor(text),
    material: extractMaterial(text),
    maxPrice: extractPrice(text) || (/(?:under|below|within|upto|up to|budget|तक)/i.test(normalized) ? extractPrice(text, true) : "")
  };
}

function fieldValue(key) {
  return String(fields[key].value || "").trim();
}

function firstMissingField() {
  return Object.keys(fields).find((key) => !fieldValue(key));
}

function updateSellerReview() {
  for (const [key, input] of Object.entries(fields)) {
    const wrapper = input.closest(".data-field");
    wrapper.classList.toggle("missing", !String(input.value).trim());
  }
  const missing = firstMissingField();
  const save = document.querySelector("#save-listing");
  const title = document.querySelector("#missing-title");
  const prompt = document.querySelector("#missing-prompt");
  save.disabled = Boolean(missing);
  if (missing) {
    title.textContent = `Still needed: ${missing === "color" ? "colour" : missing === "stock" ? "pieces in stock" : missing}.`;
    prompt.textContent = listingQuestions[missing][document.querySelector("#seller-language").value === "hi-IN" ? 1 : 0];
  } else {
    title.textContent = "All details are ready for your confirmation.";
    prompt.textContent = "Read the details above. Confirm to save this listing to the demo catalog.";
  }
}

function setFields(values) {
  for (const key of Object.keys(fields)) {
    if (values[key] !== "" && values[key] != null) fields[key].value = values[key];
  }
  updateSellerReview();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  const toggle = document.querySelector("#theme-toggle");
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    toggle.querySelector(".theme-glyph").textContent = isDark ? "☀" : "☾";
    toggle.querySelector(".theme-label").textContent = isDark ? "Light mode" : "Dark mode";
  }
  try { localStorage.setItem(THEME_KEY, isDark ? "dark" : "light"); } catch { /* Theme still works for this page if storage is disabled. */ }
}

function speak(text, lang = "hi-IN", onEnd = null) {
  if (!("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.93;
  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
  return true;
}

function startVoiceCapture(button, status, language, onTranscript) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    status.textContent = "Speech input is unavailable in this browser. Type in the transcript or use Wispr Flow dictation.";
    showToast("Microphone speech is not supported here. The text field still works.");
    return;
  }
  if (state.speechRecognition) state.speechRecognition.abort();
  const recognition = new SpeechRecognition();
  state.speechRecognition = recognition;
  recognition.lang = language;
  recognition.interimResults = true;
  recognition.continuous = false;
  button.classList.add("listening");
  status.textContent = "Listening… speak now. You can edit the transcript after.";
  recognition.onresult = (event) => {
    const transcript = Array.from(event.results).map((result) => result[0].transcript).join(" ").trim();
    onTranscript(transcript);
  };
  recognition.onerror = (event) => {
    const message = event.error === "not-allowed" ? "Microphone access was blocked. Type the words or allow mic access in your browser." : "I couldn’t hear that clearly. Please try again or edit the text.";
    status.textContent = message;
  };
  recognition.onend = () => {
    button.classList.remove("listening");
    if (status.textContent.startsWith("Listening")) status.textContent = "Transcript ready. Please check it before continuing.";
  };
  try { recognition.start(); } catch { button.classList.remove("listening"); status.textContent = "Voice capture could not start. Type the transcript instead."; }
}

function setActiveMode(mode) {
  const seller = mode === "seller";
  document.querySelector("#seller-tab").classList.toggle("active", seller);
  document.querySelector("#buyer-tab").classList.toggle("active", !seller);
  document.querySelector("#seller-tab").setAttribute("aria-selected", String(seller));
  document.querySelector("#buyer-tab").setAttribute("aria-selected", String(!seller));
  document.querySelector("#seller-panel").classList.toggle("hidden", !seller);
  document.querySelector("#buyer-panel").classList.toggle("hidden", seller);
}

function money(value) {
  return `₹${Number(value).toLocaleString("en-IN")}`;
}

function timeLabel(value) {
  const time = new Date(value);
  if (Number.isNaN(time.getTime())) return "time unavailable";
  const minutes = Math.floor((Date.now() - time.getTime()) / 60000);
  if (minutes < 2) return "Confirmed just now";
  if (minutes < 60) return `Confirmed ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Confirmed ${hours}h ago`;
  return `Checked ${time.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
}

function colorClass(color) {
  const palette = { rust: "#a95136", indigo: "#465471", ivory: "#c9bda7", maroon: "#713f4b", beige: "#b7996c", red: "#a95238", blue: "#465471", cream: "#c9bda7" };
  return palette[String(color || "").toLowerCase()] || "#9a7555";
}

function safeImageUrl(value) {
  return /^\/media\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/i.test(String(value || "")) ? value : "";
}

function renderCatalog() {
  const grid = document.querySelector("#catalog-grid");
  const items = state.listings;
  document.querySelector("#catalog-count").textContent = `${items.length} sample listings`;
  grid.innerHTML = items.map((item, index) => `
    <article class="product-card">
      <div class="product-image-wrap">
      ${safeImageUrl(item.imageUrl)
        ? `<img class="product-photo" src="${escapeHtml(item.imageUrl)}" alt="Seller photo of ${escapeHtml(item.color)} carpet" loading="lazy">`
        : `<div class="swatch-art swatch-${index % 5}" style="--rug-color:${colorClass(item.color)}" role="img" aria-label="Illustrative ${escapeHtml(item.color)} carpet swatch; sample data, no product photo"><span class="swatch-caption">Illustrative swatch · sample</span><span class="swatch-medallion" aria-hidden="true">✦</span></div>`}
      </div>
      <div class="product-info">
        <div class="product-topline"><strong>${escapeHtml(item.color)} carpet</strong><span class="freshness">${escapeHtml(timeLabel(item.confirmedAt))}</span></div>
        <p>${escapeHtml(item.size)} · ${escapeHtml(item.material)}<br>${escapeHtml(item.seller)}</p>
        <div class="product-bottom"><strong>${money(item.price)}</strong><span class="stock-count ${Number(item.stock) === 0 ? "out-of-stock" : ""}">${Number(item.stock) === 0 ? "Out of stock" : `${Number(item.stock)} available`}</span></div>
        <button class="stock-update-trigger" type="button" data-stock-action="open" data-listing-id="${escapeHtml(item.id)}">Update stock by voice <span aria-hidden="true">↗</span></button>
        <div class="stock-update-panel hidden" data-stock-panel="${escapeHtml(item.id)}">
          <p>Say the <strong>current number left</strong> for this listing. The demo sample changes only after you confirm.</p>
          <div class="stock-update-controls">
            <button class="mic-button mic-button-small" type="button" data-stock-action="mic" data-listing-id="${escapeHtml(item.id)}">Browser mic</button>
            <button class="wispr-button wispr-button-small" type="button" data-stock-action="wispr" data-listing-id="${escapeHtml(item.id)}">Use Wispr Flow</button>
          </div>
          <label class="field-label" for="stock-transcript-${escapeHtml(item.id)}">Transcript · current stock count</label>
          <textarea id="stock-transcript-${escapeHtml(item.id)}" rows="2" data-stock-transcript="${escapeHtml(item.id)}" placeholder="For example: ab ek piece bacha hai"></textarea>
          <p class="wispr-hint" data-stock-status="${escapeHtml(item.id)}">For Flow, focus this transcript, then use the shortcut configured in the Wispr Flow app.</p>
          <div class="stock-update-actions"><button type="button" class="text-button" data-stock-action="parse" data-listing-id="${escapeHtml(item.id)}">Review count</button><span data-stock-review="${escapeHtml(item.id)}" aria-live="polite"></span><button type="button" class="button button-primary" data-stock-action="confirm" data-listing-id="${escapeHtml(item.id)}" disabled>Confirm stock</button><button type="button" class="text-button" data-stock-action="close" data-listing-id="${escapeHtml(item.id)}">Cancel</button></div>
        </div>
      </div>
    </article>`).join("");
  grid.querySelectorAll("img.product-photo").forEach((image) => image.addEventListener("error", () => {
    image.hidden = true;
    image.closest(".product-image-wrap")?.classList.add("photo-missing");
  }, { once: true }));
}

function renderDialogCatalog() {
  const grid = document.querySelector("#dialog-catalog-grid");
  if (!grid) return;
  if (!state.listings.length) {
    grid.innerHTML = '<p class="no-results">No demo listings are available yet. Add a listing by voice to see it here.</p>';
    return;
  }
  grid.innerHTML = state.listings.map((item, index) => `
    <article class="dialog-product-card">
      <div class="dialog-product-image">
        ${safeImageUrl(item.imageUrl)
          ? `<img src="${escapeHtml(item.imageUrl)}" alt="Seller photo of ${escapeHtml(item.color)} carpet" loading="lazy">`
          : `<div class="swatch-art swatch-${index % 5}" style="--rug-color:${colorClass(item.color)}" role="img" aria-label="Illustrative ${escapeHtml(item.color)} carpet swatch; sample data, no product photo"><span class="swatch-caption">Illustrative swatch · sample</span><span class="swatch-medallion" aria-hidden="true">✦</span></div>`}
      </div>
      <div class="dialog-product-info"><span class="dialog-product-kicker">DEMO STOCK · CONFIRMED</span><strong>${escapeHtml(item.color)} carpet</strong><p>${escapeHtml(item.size)} · ${escapeHtml(item.material)}<br>${Number(item.stock)} available</p><div><b>${money(item.price)}</b><small>${escapeHtml(timeLabel(item.confirmedAt))}</small></div></div>
    </article>`).join("");
}

function persistShopTerms() {
  try { localStorage.setItem(SHOP_TERMS_KEY, JSON.stringify(state.shopTerms)); } catch { /* Storage can be disabled in private browsing. */ }
}

function persistMetrics() {
  try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(state.metrics)); } catch { /* The counters remain available for this page session. */ }
}

function renderShopTools() {
  const list = document.querySelector("#shop-term-list");
  if (!state.shopTerms.length) {
    list.innerHTML = '<p class="term-empty">No shop words yet. Add a term your sellers or buyers actually use.</p>';
  } else {
    list.innerHTML = state.shopTerms.map((term, index) => `
      <span class="term-chip"><span>${escapeHtml(term.alias)} → <strong>${escapeHtml(term.meaning)}</strong> · ${term.kind === "color" ? "colour" : "material"}</span><button type="button" data-remove-term="${index}" aria-label="Remove ${escapeHtml(term.alias)}">×</button></span>`).join("");
  }
  document.querySelector("#metric-listings").textContent = Number(state.metrics.listings || 0);
  document.querySelector("#metric-searches").textContent = Number(state.metrics.searches || 0);
  document.querySelector("#metric-matches").textContent = Number(state.metrics.matchedSearches || 0);
  document.querySelector("#metric-stock-updates").textContent = Number(state.metrics.stockUpdates || 0);
  document.querySelector("#metric-terms").textContent = state.shopTerms.length;
  list.querySelectorAll("[data-remove-term]").forEach((button) => button.addEventListener("click", () => {
    state.shopTerms.splice(Number(button.dataset.removeTerm), 1);
    persistShopTerms();
    renderShopTools();
    showToast("Shop word removed from this browser.");
  }));
}

function addShopTerm(event) {
  event.preventDefault();
  const alias = document.querySelector("#term-alias").value.trim();
  const meaning = document.querySelector("#term-meaning").value.trim();
  const kind = document.querySelector("#term-kind").value;
  if (!alias || !meaning) return;
  state.shopTerms = state.shopTerms.filter((term) => !(term.alias.toLocaleLowerCase("en-IN") === alias.toLocaleLowerCase("en-IN") && term.kind === kind));
  state.shopTerms.push({ alias, meaning, kind });
  persistShopTerms();
  renderShopTools();
  event.currentTarget.reset();
  showToast("Shop word saved. It will be checked in new voice descriptions and searches.");
}

function clearListingPhoto() {
  state.photoData = "";
  document.querySelector("#seller-photo").value = "";
  document.querySelector("#seller-photo-image").removeAttribute("src");
  document.querySelector("#seller-photo-preview").classList.add("hidden");
}

function handlePhotoChoice(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    clearListingPhoto();
    return showToast("Choose a JPEG, PNG or WebP photo.");
  }
  if (file.size > 2 * 1024 * 1024) {
    clearListingPhoto();
    return showToast("Choose a photo smaller than 2 MB.");
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.photoData = String(reader.result || "");
    document.querySelector("#seller-photo-image").src = state.photoData;
    document.querySelector("#seller-photo-preview").classList.remove("hidden");
  };
  reader.onerror = () => {
    clearListingPhoto();
    showToast("That photo could not be opened. Choose another image.");
  };
  reader.readAsDataURL(file);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

async function loadListings() {
  const status = document.querySelector("#service-status");
  try {
    const response = await fetch("/api/listings");
    if (!response.ok) throw new Error("Catalog could not be loaded.");
    const body = await response.json();
    state.listings = body.listings || [];
    renderCatalog();
    status.textContent = "Demo catalog ready · no keys needed";
  } catch (error) {
    status.textContent = "Demo catalog unavailable · start the app again";
    document.querySelector("#catalog-grid").innerHTML = `<p class="no-results">${escapeHtml(error.message)}</p>`;
  }
}

function updateTranscriptStatus(element, text) {
  element.textContent = text || "";
}

function askMissingDetail() {
  const missing = firstMissingField();
  if (!missing) {
    speak("All details are ready. Please review and confirm.", document.querySelector("#seller-language").value);
    return;
  }
  const language = document.querySelector("#seller-language").value;
  const question = listingQuestions[missing][language === "hi-IN" ? 1 : 0];
  document.querySelector("#missing-title").textContent = `Question ${missing === "color" ? "about colour" : `about ${missing}`}`;
  document.querySelector("#missing-prompt").textContent = question;
  speak(question, language);
  fields[missing].focus();
}

function captureMissingAnswer() {
  const missing = firstMissingField();
  if (!missing) return askMissingDetail();
  const language = document.querySelector("#seller-language").value;
  const question = listingQuestions[missing][language === "hi-IN" ? 1 : 0];
  const mic = document.querySelector("#seller-mic");
  const status = document.querySelector("#seller-listen-status");
  const startListening = () => startVoiceCapture(mic, status, language, (transcript) => {
    if (!transcript) return;
    setFieldFromVoice(missing, transcript);
    status.textContent = `Answer heard for ${missing}. Check the field before confirming.`;
    const next = firstMissingField();
    if (next) askMissingDetail();
  });
  if (!speak(question, language, startListening)) startListening();
}

function applySellerTranscript() {
  const transcript = document.querySelector("#seller-transcript").value.trim();
  if (!transcript) {
    showToast("Say or type a description first.");
    return;
  }
  document.querySelector("#seller-review").classList.remove("hidden");
  for (const input of Object.values(fields)) input.value = "";
  const extracted = extractSellerDetails(transcript);
  setFields(extracted);
  state.parsedSnapshot = Object.fromEntries(Object.keys(fields).map((key) => [key, fieldValue(key)]));
  const missing = firstMissingField();
  if (missing) {
    askMissingDetail();
    document.querySelector("#seller-listen-status").textContent = "Details found where the words were clear. Fill or answer the highlighted missing fields.";
  } else {
    document.querySelector("#seller-listen-status").textContent = "Review the extracted details. Nothing is saved until you confirm.";
  }
  document.querySelector("#seller-review").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function saveListing() {
  updateSellerReview();
  if (firstMissingField()) return showToast("Fill every detail before confirming.");
  const okay = window.confirm(`Add this carpet to the demo catalog?\n\n${fieldValue("color")} · ${fieldValue("size")} · ${fieldValue("material")}\n${money(fieldValue("price"))} · ${fieldValue("stock")} in stock`);
  if (!okay) return;
  const body = {
    category: "Carpet",
    size: fieldValue("size"),
    color: fieldValue("color"),
    material: fieldValue("material"),
    price: fieldValue("price"),
    stock: fieldValue("stock"),
    confirmed: true
  };
  if (state.photoData) body.imageData = state.photoData;
  try {
    const response = await fetch("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Listing could not be saved.");
    await loadListings();
    state.metrics.listings = Number(state.metrics.listings || 0) + 1;
    persistMetrics();
    renderShopTools();
    showToast("Confirmed. The carpet is now in the demo catalog.");
    document.querySelector("#seller-transcript").value = "";
    for (const input of Object.values(fields)) input.value = "";
    state.parsedSnapshot = null;
    clearListingPhoto();
    updateSellerReview();
  } catch (error) {
    showToast(error.message);
  }
}

function applyBuyerTranscript() {
  const transcript = document.querySelector("#buyer-transcript").value.trim();
  if (!transcript) {
    showToast("Say or type what you are looking for first.");
    return;
  }
  state.searchFilters = extractBuyerPreferences(transcript);
  document.querySelector("#filter-size").value = state.searchFilters.size;
  document.querySelector("#filter-color").value = state.searchFilters.color;
  document.querySelector("#filter-material").value = state.searchFilters.material;
  document.querySelector("#filter-price").value = state.searchFilters.maxPrice;
  document.querySelector("#buyer-filters").classList.remove("hidden");
  document.querySelector("#buyer-results").classList.add("hidden");
  const count = Object.values(state.searchFilters).filter(Boolean).length;
  const followup = document.querySelector("#buyer-followup");
  followup.textContent = count ? "Check the transcript-derived preferences, then search." : "I couldn’t identify a filter. Add one detail below, or correct the transcript.";
  if (!count) {
    const question = "What size, colour, material or budget should I search for?";
    speak(question, document.querySelector("#buyer-language").value);
  }
}

function buyerFilters() {
  return {
    size: document.querySelector("#filter-size").value.trim(),
    color: document.querySelector("#filter-color").value.trim(),
    material: document.querySelector("#filter-material").value.trim(),
    maxPrice: document.querySelector("#filter-price").value.trim()
  };
}

function describeMatch(listing, filters) {
  const reasons = [];
  if (filters.size && listing.size.toLowerCase() === filters.size.toLowerCase()) reasons.push(`size ${listing.size}`);
  if (filters.color && listing.color.toLowerCase().includes(filters.color.toLowerCase())) reasons.push(`${listing.color} colour`);
  if (filters.material && listing.material.toLowerCase().includes(filters.material.toLowerCase())) reasons.push(listing.material);
  if (filters.maxPrice && listing.price <= Number(filters.maxPrice)) reasons.push(`within ${money(filters.maxPrice)}`);
  return reasons.length ? `Matches your ${reasons.join(" and ")} request.` : "Available in the confirmed catalog for your search.";
}

async function searchCatalog() {
  const filters = buyerFilters();
  if (!Object.values(filters).some(Boolean)) {
    document.querySelector("#buyer-followup").textContent = "Choose at least one detail so the catalog can find a real match.";
    return;
  }
  const resultArea = document.querySelector("#buyer-results");
  const followup = document.querySelector("#buyer-followup");
  followup.textContent = "Checking confirmed sample stock…";
  try {
    const response = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(filters) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Search could not run.");
    state.metrics.searches = Number(state.metrics.searches || 0) + 1;
    if (result.matches.length) state.metrics.matchedSearches = Number(state.metrics.matchedSearches || 0) + 1;
    persistMetrics();
    renderShopTools();
    resultArea.classList.remove("hidden");
    if (!result.matches.length) {
      resultArea.innerHTML = `<div class="no-results"><strong>No confirmed sample listing matches those details.</strong><br>Try changing one preference. We won’t create a match that is not in the catalog.</div>`;
      followup.textContent = "No match in this sample catalog.";
      speak("No confirmed sample listing matches. Would you like to change a preference?", document.querySelector("#buyer-language").value);
      return;
    }
    resultArea.innerHTML = `
      <div class="results-title"><h4>${result.matches.length} confirmed ${result.matches.length === 1 ? "match" : "matches"}</h4><span>Demo catalog · synthetic stock</span></div>
      <div class="result-list">${result.matches.map((item) => `
        <article class="result-item">
          ${safeImageUrl(item.imageUrl)
            ? `<img class="result-photo" src="${escapeHtml(item.imageUrl)}" alt="Seller photo of ${escapeHtml(item.color)} carpet" loading="lazy">`
            : `<div class="result-swatch swatch-result" style="--rug-color:${colorClass(item.color)}" role="img" aria-label="Illustrative ${escapeHtml(item.color)} carpet swatch; sample data, no product photo"><span>Sample swatch</span></div>`}
          <div><strong>${escapeHtml(item.color)} carpet · ${escapeHtml(item.size)}</strong><p>${escapeHtml(item.material)} · ${Number(item.stock)} available · ${escapeHtml(timeLabel(item.confirmedAt))}<br>${escapeHtml(describeMatch(item, filters))}</p></div>
          <div class="result-price"><strong>${money(item.price)}</strong><span>listed price</span></div>
        </article>`).join("")}</div>`;
    followup.textContent = "Matches use the listed size, colour, material, price and stock details.";
  } catch (error) {
    resultArea.classList.remove("hidden");
    resultArea.innerHTML = `<div class="no-results">${escapeHtml(error.message)}</div>`;
    followup.textContent = "Search unavailable.";
  }
}

function focusForWispr(textarea, status) {
  textarea.focus();
  const end = textarea.value.length;
  textarea.setSelectionRange(end, end);
  status.textContent = "Transcript focused. Use the shortcut configured in Wispr Flow; check the inserted words before continuing.";
  showToast("Transcript ready for Wispr Flow. Use your configured Flow shortcut.");
}

function openStockUpdate(id) {
  const panel = document.querySelector(`[data-stock-panel="${CSS.escape(id)}"]`);
  if (!panel) return;
  document.querySelectorAll("[data-stock-panel]").forEach((item) => { if (item !== panel) item.classList.add("hidden"); });
  panel.classList.toggle("hidden");
  if (!panel.classList.contains("hidden")) panel.querySelector("textarea").focus();
}

function reviewStockCount(id) {
  const panel = document.querySelector(`[data-stock-panel="${CSS.escape(id)}"]`);
  if (!panel) return;
  const transcript = panel.querySelector("textarea").value.trim();
  const parsed = extractRemainingStock(transcript);
  const review = panel.querySelector(`[data-stock-review="${CSS.escape(id)}"]`);
  const confirm = panel.querySelector('[data-stock-action="confirm"]');
  panel.dataset.stockValue = parsed === "" ? "" : String(parsed);
  confirm.disabled = parsed === "";
  review.textContent = parsed === "" ? "I couldn’t identify a remaining count. Say “one piece left” or type the current available number." : `Current available stock: ${parsed} ${parsed === 1 ? "piece" : "pieces"}.`;
}

async function confirmStockUpdate(id) {
  const panel = document.querySelector(`[data-stock-panel="${CSS.escape(id)}"]`);
  const listing = state.listings.find((item) => item.id === id);
  if (!panel || !listing || panel.dataset.stockValue === "") return;
  const stock = Number(panel.dataset.stockValue);
  const message = stock === 0 ? "Mark this demo listing out of stock? Buyers will no longer see it in search." : `Confirm that ${stock} ${stock === 1 ? "piece is" : "pieces are"} currently available?`;
  if (!window.confirm(message)) return;
  const status = panel.querySelector(`[data-stock-status="${CSS.escape(id)}"]`);
  status.textContent = "Saving confirmed stock count…";
  try {
    const response = await fetch(`/api/listings/${encodeURIComponent(id)}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock, confirmed: true })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Stock could not be updated.");
    state.metrics.stockUpdates = Number(state.metrics.stockUpdates || 0) + 1;
    persistMetrics();
    await loadListings();
    renderShopTools();
    showToast(stock === 0 ? "Stock confirmed as zero. This listing is hidden from buyer matches." : "Current stock confirmed and its check time updated.");
  } catch (error) {
    status.textContent = error.message;
  }
}

function handleCatalogAction(event) {
  const button = event.target.closest("[data-stock-action]");
  if (!button) return;
  const { stockAction: action, listingId: id } = button.dataset;
  const panel = document.querySelector(`[data-stock-panel="${CSS.escape(id)}"]`);
  if (action === "open") return openStockUpdate(id);
  if (!panel) return;
  if (action === "close") return panel.classList.add("hidden");
  const transcript = panel.querySelector("textarea");
  const status = panel.querySelector(`[data-stock-status="${CSS.escape(id)}"]`);
  if (action === "wispr") return focusForWispr(transcript, status);
  if (action === "parse") return reviewStockCount(id);
  if (action === "confirm") return confirmStockUpdate(id);
  if (action === "mic") {
    return startVoiceCapture(button, status, document.querySelector("#seller-language").value, (value) => {
      if (value) transcript.value = value;
    });
  }
}

function setFieldFromVoice(key, transcript) {
  const value = key === "size" ? extractSize(transcript)
    : key === "color" ? extractColor(transcript) || transcript.trim()
    : key === "material" ? extractMaterial(transcript) || transcript.trim()
    : key === "price" ? extractPrice(transcript, true)
    : extractStock(transcript) || extractPrice(transcript, true);
  if (value !== "") {
    fields[key].value = value;
    updateSellerReview();
  }
}

function wireEvents() {
  document.querySelector("#theme-toggle").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  const catalogDialog = document.querySelector("#catalog-dialog");
  const openCatalog = () => {
    renderDialogCatalog();
    if (!catalogDialog.open) catalogDialog.showModal();
  };
  document.querySelector("#open-catalog").addEventListener("click", openCatalog);
  document.querySelector("#open-catalog-inline").addEventListener("click", openCatalog);
  document.querySelector("#close-catalog").addEventListener("click", () => catalogDialog.close());
  catalogDialog.addEventListener("click", (event) => {
    if (event.target === catalogDialog) catalogDialog.close();
  });
  document.querySelectorAll(".mode-button").forEach((button) => button.addEventListener("click", () => setActiveMode(button.dataset.mode)));
  for (const input of Object.values(fields)) input.addEventListener("input", updateSellerReview);
  document.querySelector("#seller-parse").addEventListener("click", applySellerTranscript);
  document.querySelector("#ask-missing").addEventListener("click", captureMissingAnswer);
  document.querySelector("#save-listing").addEventListener("click", saveListing);
  document.querySelector("#seller-mic").addEventListener("click", () => startVoiceCapture(
    document.querySelector("#seller-mic"), document.querySelector("#seller-listen-status"), document.querySelector("#seller-language").value,
    (transcript) => { if (transcript) document.querySelector("#seller-transcript").value = transcript; }
  ));
  document.querySelector("#seller-wispr-focus").addEventListener("click", () => focusForWispr(document.querySelector("#seller-transcript"), document.querySelector("#seller-listen-status")));
  document.querySelector("#buyer-mic").addEventListener("click", () => startVoiceCapture(
    document.querySelector("#buyer-mic"), document.querySelector("#buyer-listen-status"), document.querySelector("#buyer-language").value,
    (transcript) => { if (transcript) document.querySelector("#buyer-transcript").value = transcript; }
  ));
  document.querySelector("#buyer-wispr-focus").addEventListener("click", () => focusForWispr(document.querySelector("#buyer-transcript"), document.querySelector("#buyer-listen-status")));
  document.querySelector("#buyer-parse").addEventListener("click", applyBuyerTranscript);
  document.querySelector("#search-catalog").addEventListener("click", searchCatalog);
  document.querySelector("#seller-photo").addEventListener("change", handlePhotoChoice);
  document.querySelector("#remove-photo").addEventListener("click", clearListingPhoto);
  document.querySelector("#shop-term-form").addEventListener("submit", addShopTerm);
  const catalogGrid = document.querySelector("#catalog-grid");
  catalogGrid.addEventListener("click", handleCatalogAction);
  catalogGrid.addEventListener("input", (event) => {
    if (!event.target.matches("[data-stock-transcript]")) return;
    const panel = event.target.closest("[data-stock-panel]");
    panel.dataset.stockValue = "";
    panel.querySelector('[data-stock-action="confirm"]').disabled = true;
    panel.querySelector("[data-stock-review]").textContent = "Review the new transcript before confirming.";
  });
}

applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
wireEvents();
renderShopTools();
loadListings();

let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    const progress = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    document.documentElement.style.setProperty("--scroll-lift", `${Math.round(Math.sin(progress * Math.PI * 2) * 12)}px`);
    document.documentElement.style.setProperty("--scroll-hue", `${Math.round(progress * 70)}deg`);
    scrollFrame = 0;
  });
}, { passive: true });
