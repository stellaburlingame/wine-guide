// Loads the wine list from a published Google Sheet (CSV).
// If the sheet can't be read, it uses the last good copy saved in this browser,
// then the JSON files in public/assets.

// Paste the two "Publish to web" CSV links here:
const WINES_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRuXvAq1uGbKuOmSAiemtNlujIj09qjm23oljeJDmcB2Wne3WnPwuoskuzqbxQN_9ys-jBQpGX6LdRN/pub?gid=742945462&single=true&output=csv";
const REVIEWS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vRuXvAq1uGbKuOmSAiemtNlujIj09qjm23oljeJDmcB2Wne3WnPwuoskuzqbxQN_9ys-jBQpGX6LdRN/pub?gid=502565178&single=true&output=csv";

const CACHE_KEY = "wineSheetCache";
const WINE_FILES = ["italiano", "rosso", "bianco", "sparkling"];

const LISTS = ["Categories", "Top Icons"];
const NUMBERS = ["Glass_Price", "Bottle_Price"]; // blank = 0
const OPTIONAL_NUMBERS = ["Half_Bottle_Price", "Glass Position"]; // blank = left out
const BOOLEANS = ["DOCG", "DOC", "Vegan"]; // blank = false
const OPTIONAL_BOOLEANS = ["New Wine", "Top Glass", "Top Bottle"]; // blank = left out

// Handles quotes, commas and line breaks inside cells
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        cell += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += c;
    }
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const headers = (rows.shift() || []).map((h) => h.trim());
  return rows.map((r) =>
    Object.fromEntries(
      headers.map((h, i) => [h, (r[i] || "").trim()]).filter(([h]) => h)
    )
  );
}

// "$1,250" -> 1250, blank or "NV" -> null
const toNumber = (v) => {
  const n = parseFloat(String(v || "").replace(/[$,\s]/g, ""));
  return Number.isNaN(n) ? null : n;
};
const toBoolean = (v) => /^(true|yes|y|x|1)$/i.test(v || "");
// 12/1/2026 -> 2026-12-01
const toDate = (v) => {
  const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : v;
};

export function buildWines(wineRows, reviewRows) {
  const reviews = {};
  reviewRows.forEach((r) => {
    const points = toNumber(r.points);
    if (!r["Wine Name"] || points === null) return;
    const review = { points, reviewer: r.reviewer || "" };
    const vintage = toNumber(r.vintage);
    if (vintage !== null) review.vintage = vintage;
    if (r.description) review.description = r.description;
    (reviews[r["Wine Name"]] = reviews[r["Wine Name"]] || []).push(review);
  });

  return wineRows
    .filter((r) => r["Wine Name"])
    .map((r) => {
      const wine = { ...r, Vintage: toNumber(r.Vintage) };
      LISTS.forEach((k) => {
        wine[k] = (r[k] || "").split(",").map((s) => s.trim()).filter(Boolean);
      });
      NUMBERS.forEach((k) => {
        wine[k] = toNumber(r[k]) || 0;
      });
      OPTIONAL_NUMBERS.forEach((k) => {
        const n = toNumber(r[k]);
        if (n === null) delete wine[k];
        else wine[k] = n;
      });
      BOOLEANS.forEach((k) => {
        wine[k] = toBoolean(r[k]);
      });
      OPTIONAL_BOOLEANS.forEach((k) => {
        if (toBoolean(r[k])) wine[k] = true;
        else delete wine[k];
      });
      if (r.introduced) wine.introduced = toDate(r.introduced);
      else delete wine.introduced;
      // WineCard calls .split() on this one, so it must always be text
      wine["Stella Recommended"] = r["Stella Recommended"] || "";
      if (reviews[r["Wine Name"]]) wine.Reviews = reviews[r["Wine Name"]];
      return wine;
    });
}

const getText = (url) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error(`Google Sheet returned ${res.status}`);
    return res.text();
  });

async function loadFromSheet() {
  const [wineCsv, reviewCsv] = await Promise.all([
    getText(WINES_CSV_URL),
    REVIEWS_CSV_URL
      ? getText(REVIEWS_CSV_URL).catch(() => "")
      : Promise.resolve(""),
  ]);
  const wines = buildWines(parseCSV(wineCsv), parseCSV(reviewCsv));
  if (!wines.length || !wines.some((w) => w["Wine Type"])) {
    throw new Error("Wine sheet is empty or its header row was changed");
  }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(wines));
  } catch (err) {
    // storage full or blocked, carry on without a saved copy
  }
  return wines;
}

const loadFromJson = () =>
  Promise.all(
    WINE_FILES.map((type) =>
      fetch(`${process.env.PUBLIC_URL}/assets/${type}.json`).then((res) =>
        res.json()
      )
    )
  ).then((results) => results.flat());

async function load() {
  if (!WINES_CSV_URL) return loadFromJson();
  try {
    return await loadFromSheet();
  } catch (err) {
    console.error("Wine sheet failed, using backup:", err);
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) {
      // no usable saved copy
    }
    return loadFromJson();
  }
}

// One download per page load, shared by every page
let pending;
export function loadWines() {
  if (!pending) {
    pending = load().catch((err) => {
      pending = undefined;
      throw err;
    });
  }
  return pending.then((wines) => wines.slice());
}
