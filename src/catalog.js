function normalize(value) {
  return String(value ?? "").trim().toLocaleLowerCase("en-IN").replace(/\s+/g, " ");
}

function normalizeSize(value) {
  return normalize(value).replace(/\s*(?:x|×)\s*/g, " × ").replace(/\s+/g, " ").trim();
}

function numericInput(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return NaN;
}

function validateListing(input) {
  const source = input && typeof input === "object" ? input : {};
  const listing = {
    size: typeof source.size === "string" ? source.size.trim() : "",
    color: typeof source.color === "string" ? source.color.trim() : "",
    material: typeof source.material === "string" ? source.material.trim() : "",
    price: numericInput(source.price),
    stock: numericInput(source.stock)
  };
  const missing = ["size", "color", "material"].filter((key) => !listing[key]);
  if (!Number.isInteger(listing.price) || listing.price < 1 || listing.price > 10000000) missing.push("price");
  if (!Number.isInteger(listing.stock) || listing.stock < 1 || listing.stock > 9999) missing.push("stock");
  if (missing.length) return { error: "Check these details before saving: " + missing.join(", ") + ".", missing };
  if (listing.size.length > 40 || listing.color.length > 40 || listing.material.length > 60) {
    return { error: "One of the details is too long. Please shorten it." };
  }
  return { listing };
}

function validateStockCount(value) {
  if ((typeof value !== "number" && typeof value !== "string") || value === "" || (typeof value === "string" && !value.trim())) return { error: "Enter the current available stock count." };
  const stock = Number(value);
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
    return { error: "Available stock must be a whole number from 0 to 9,999." };
  }
  return { stock };
}

function validateSearch(input) {
  const source = input && typeof input === "object" ? input : {};
  const filters = {
    size: typeof source.size === "string" ? source.size.trim() : "",
    color: typeof source.color === "string" ? source.color.trim() : "",
    material: typeof source.material === "string" ? source.material.trim() : "",
    maxPrice: source.maxPrice === "" || source.maxPrice == null ? "" : Number(source.maxPrice)
  };
  if (source.maxPrice !== "" && source.maxPrice != null && (!Number.isInteger(numericInput(source.maxPrice)) || numericInput(source.maxPrice) < 1 || numericInput(source.maxPrice) > 10000000)) {
    return { error: "Enter a whole-number budget between 1 and 10,000,000 rupees." };
  }
  if (filters.size.length > 40 || filters.color.length > 40 || filters.material.length > 60) {
    return { error: "One of the search preferences is too long." };
  }
  if (!filters.size && !filters.color && !filters.material && !filters.maxPrice) {
    return { error: "Say or enter at least one preference, such as size or budget." };
  }
  return { filters };
}

function matchesListing(listing, filters) {
  if (filters.size && normalizeSize(listing.size) !== normalizeSize(filters.size)) return false;
  if (filters.color && !normalize(listing.color).includes(normalize(filters.color))) return false;
  if (filters.material && !normalize(listing.material).includes(normalize(filters.material))) return false;
  if (filters.maxPrice && listing.price > Number(filters.maxPrice)) return false;
  return listing.stock > 0;
}

module.exports = { normalize, normalizeSize, validateListing, validateStockCount, validateSearch, matchesListing };

