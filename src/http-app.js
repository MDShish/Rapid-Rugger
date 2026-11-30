const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { createFileStore } = require("./file-store");
const { validateListing, validateStockCount, validateSearch, matchesListing } = require("./catalog");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(payload));
}

function readJsonBody(request, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let received = 0;
    let tooLarge = false;
    request.on("data", (chunk) => {
      received += chunk.length;
      if (received > maxBytes) {
        tooLarge = true;
        chunks.length = 0;
      } else if (!tooLarge) {
        chunks.push(chunk);
      }
    });
    request.on("end", () => {
      if (tooLarge) return reject(Object.assign(new Error("Request body is too large."), { statusCode: 413 }));
      try {
        const body = Buffer.concat(chunks).toString("utf8");
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(Object.assign(new Error("Send valid JSON."), { statusCode: 400 }));
      }
    });
    request.on("error", reject);
  });
}

function safeDecodePathname(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    throw Object.assign(new Error("The requested path is invalid."), { statusCode: 400 });
  }
}

function createHttpApp(options = {}) {
  const publicDir = path.resolve(options.publicDir || path.join(__dirname, "..", "public"));
  const dataDir = path.resolve(options.dataDir || path.join(__dirname, "..", "data"));
  const maxBodyBytes = options.maxBodyBytes || 4 * 1024 * 1024;
  const store = createFileStore(dataDir);

  async function handleApi(request, response, url) {
    if (request.method === "GET" && url.pathname === "/api/health") {
      return sendJson(response, 200, { ok: true, name: "Rapid-Rugger", mode: "demo", secretsRequired: false });
    }
    if (request.method === "GET" && url.pathname === "/api/listings") {
      return sendJson(response, 200, { listings: await store.list(), mode: "demo" });
    }
    if (request.method === "POST" && url.pathname === "/api/listings") {
      const input = await readJsonBody(request, maxBodyBytes);
      if (!input || typeof input !== "object" || Array.isArray(input)) return sendJson(response, 400, { error: "Send listing details as a JSON object." });
      if (input.confirmed !== true) return sendJson(response, 400, { error: "Confirm the listing details before saving." });
      const result = validateListing(input);
      if (result.error) return sendJson(response, 400, result);
      const listing = await store.createListing(result.listing, input.imageData);
      return sendJson(response, 201, { listing });
    }

    const stockMatch = url.pathname.match(/^\/api\/listings\/([a-zA-Z0-9-]{1,64})\/stock$/);
    if (request.method === "PATCH" && stockMatch) {
      const input = await readJsonBody(request, maxBodyBytes);
      if (!input || typeof input !== "object" || Array.isArray(input)) return sendJson(response, 400, { error: "Send the stock update as a JSON object." });
      if (input.confirmed !== true) return sendJson(response, 400, { error: "Confirm the stock count before saving." });
      const result = validateStockCount(input.stock);
      if (result.error) return sendJson(response, 400, result);
      const listing = await store.updateStock(stockMatch[1], result.stock);
      if (!listing) return sendJson(response, 404, { error: "That listing is no longer in the demo catalog." });
      return sendJson(response, 200, { listing });
    }
    if (request.method === "POST" && url.pathname === "/api/search") {
      const input = await readJsonBody(request, maxBodyBytes);
      if (!input || typeof input !== "object" || Array.isArray(input)) return sendJson(response, 400, { error: "Send search preferences as a JSON object." });
      const result = validateSearch(input);
      if (result.error) return sendJson(response, 400, result);
      const listings = await store.list();
      const matches = listings.filter((listing) => matchesListing(listing, result.filters));
      return sendJson(response, 200, { matches, filters: result.filters, count: matches.length });
    }
    return sendJson(response, 404, { error: "That API route does not exist." });
  }

  async function serveStatic(request, response, pathname) {
    const decoded = safeDecodePathname(pathname);
    const requestedPath = decoded === "/" ? "/index.html" : decoded;
    const filePath = path.resolve(publicDir, "." + requestedPath);
    const relativePath = path.relative(publicDir, filePath);
    if (relativePath === ".." || relativePath.startsWith(".." + path.sep) || path.isAbsolute(relativePath)) {
      response.writeHead(403);
      return response.end("Forbidden");
    }
    try {
      const data = await fs.readFile(filePath);
      response.writeHead(200, {
        "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
        "Content-Length": data.length
      });
      response.end(request.method === "HEAD" ? undefined : data);
    } catch (error) {
      if (error.code === "ENOENT") {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return response.end("Page not found");
      }
      throw error;
    }
  }

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://" + (request.headers.host || "localhost"));
      if (url.pathname.startsWith("/api/")) {
        await handleApi(request, response, url);
      } else if (url.pathname.startsWith("/media/") && ["GET", "HEAD"].includes(request.method)) {
        const filename = url.pathname.slice("/media/".length);
        const image = await store.getImage(filename);
        if (!image) {
          response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          return response.end("Image not found");
        }
        response.writeHead(200, {
          "Content-Type": image.type,
          "Content-Length": image.data.length,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=86400"
        });
        return response.end(request.method === "HEAD" ? undefined : image.data);
      } else if (["GET", "HEAD"].includes(request.method)) {
        await serveStatic(request, response, url.pathname);
      } else {
        response.writeHead(405, { Allow: "GET, HEAD, POST, PATCH" });
        response.end("Method not allowed");
      }
    } catch (error) {
      if (!response.headersSent) sendJson(response, error.statusCode || 500, { error: error.message || "Something went wrong." });
      else response.destroy(error);
    }
  });

  return server;
}

module.exports = { createHttpApp };

