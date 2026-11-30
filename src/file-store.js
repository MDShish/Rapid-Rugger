const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const DEMO_LISTINGS = [
  { id: "demo-01", category: "Carpet", size: "5 × 7 ft", color: "Rust", material: "Wool blend", price: 6800, stock: 2, seller: "Demo seller · Bengaluru", confirmedAt: "2026-11-26T03:30:00.000Z", demo: true },
  { id: "demo-02", category: "Carpet", size: "6 × 9 ft", color: "Indigo", material: "Cotton", price: 9200, stock: 1, seller: "Demo seller · Bengaluru", confirmedAt: "2026-11-26T02:45:00.000Z", demo: true },
  { id: "demo-03", category: "Carpet", size: "5 × 7 ft", color: "Ivory", material: "Jute blend", price: 5400, stock: 3, seller: "Demo seller · Bengaluru", confirmedAt: "2026-11-25T10:20:00.000Z", demo: true },
  { id: "demo-04", category: "Carpet", size: "4 × 6 ft", color: "Maroon", material: "Wool", price: 7200, stock: 1, seller: "Demo seller · Bengaluru", confirmedAt: "2026-11-25T07:10:00.000Z", demo: true },
  { id: "demo-05", category: "Carpet", size: "6 × 9 ft", color: "Beige", material: "Cotton blend", price: 8100, stock: 2, seller: "Demo seller · Bengaluru", confirmedAt: "2026-11-24T05:30:00.000Z", demo: true }
];

function createFileStore(dataDir) {
  const listingsFile = path.join(dataDir, "listings.json");
  const imagesDir = path.join(dataDir, "images");
  let initPromise;
  let mutationQueue = Promise.resolve();

  async function ensureStore() {
    if (!initPromise) {
      initPromise = (async () => {
        await fs.mkdir(imagesDir, { recursive: true });
        try {
          await fs.access(listingsFile);
        } catch {
          await fs.writeFile(listingsFile, JSON.stringify(DEMO_LISTINGS, null, 2), { encoding: "utf8", flag: "wx" }).catch(async (error) => {
            if (error.code !== "EEXIST") throw error;
          });
        }
      })();
    }
    return initPromise;
  }

  async function list() {
    await ensureStore();
    const records = JSON.parse(await fs.readFile(listingsFile, "utf8"));
    if (!Array.isArray(records)) throw new Error("The catalog data file is invalid.");
    return records;
  }

  async function write(records) {
    const temporaryFile = path.join(dataDir, ".listings-" + crypto.randomUUID() + ".tmp");
    await fs.writeFile(temporaryFile, JSON.stringify(records, null, 2), "utf8");
    try {
      await fs.rename(temporaryFile, listingsFile);
    } catch (error) {
      await fs.rm(temporaryFile, { force: true }).catch(() => {});
      throw error;
    }
  }

  function mutate(mutator) {
    const operation = mutationQueue.then(async () => {
      const records = await list();
      const result = await mutator(records);
      if (result.write) await write(records);
      return result.value;
    });
    mutationQueue = operation.catch(() => {});
    return operation;
  }

  async function saveImage(dataUrl) {
    if (!dataUrl) return "";
    const match = String(dataUrl).match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!match) throw Object.assign(new Error("Use a JPEG, PNG or WebP carpet photo."), { statusCode: 400 });
    const [, format, encoded] = match;
    const image = Buffer.from(encoded, "base64");
    if (!image.length || image.length > MAX_IMAGE_BYTES || image.toString("base64") !== encoded) {
      throw Object.assign(new Error("The photo must be a valid image no larger than 2 MB."), { statusCode: 400 });
    }
    const signatures = {
      jpeg: image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff,
      png: image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      webp: image.subarray(0, 4).toString("ascii") === "RIFF" && image.subarray(8, 12).toString("ascii") === "WEBP"
    };
    if (!signatures[format]) throw Object.assign(new Error("The photo content does not match its file type."), { statusCode: 400 });
    const filename = crypto.randomUUID() + "." + (format === "jpeg" ? "jpg" : format);
    await fs.writeFile(path.join(imagesDir, filename), image, { flag: "wx" });
    return { url: "/media/" + filename, filename };
  }

  async function createListing(details, imageData) {
    const image = await saveImage(imageData);
    try {
      return await mutate((records) => {
        const listing = {
          id: crypto.randomUUID(),
          category: "Carpet",
          ...details,
          ...(image ? { imageUrl: image.url } : {}),
          seller: "Demo seller · Bengaluru",
          confirmedAt: new Date().toISOString(),
          demo: true
        };
        records.unshift(listing);
        return { value: listing, write: true };
      });
    } catch (error) {
      if (image) await fs.rm(path.join(imagesDir, image.filename), { force: true }).catch(() => {});
      throw error;
    }
  }

  async function updateStock(id, stock) {
    return mutate((records) => {
      const listing = records.find((record) => record.id === id);
      if (!listing) return { value: null, write: false };
      listing.stock = stock;
      listing.confirmedAt = new Date().toISOString();
      return { value: listing, write: true };
    });
  }

  async function getImage(filename) {
    if (!/^[0-9a-f-]{36}\.(?:jpg|png|webp)$/i.test(filename)) return null;
    try {
      const data = await fs.readFile(path.join(imagesDir, filename));
      const extension = path.extname(filename).toLowerCase();
      const type = extension === ".jpg" ? "image/jpeg" : extension === ".png" ? "image/png" : "image/webp";
      return { data, type };
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw error;
    }
  }

  return { ensureStore, list, createListing, updateStock, getImage };
}

module.exports = { createFileStore, DEMO_LISTINGS };

