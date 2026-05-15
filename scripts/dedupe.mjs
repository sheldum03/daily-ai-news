#!/usr/bin/env node

/**
 * Deduplication Engine for Daily AI News
 *
 * 1. Merges same-story articles from different sources (multi-source coverage scoring)
 * 2. Checks against history.json to filter out previously reported stories
 *
 * Output articles gain `source_count` (number of sources) and `sources` (array of
 * {name, url}) fields. Articles covered by 3+ sources are flagged as high-coverage.
 *
 * Usage:
 *   echo '[{"title":"...","url":"...","summary":"...","source":"..."}]' | node scripts/dedupe.mjs
 *   node scripts/dedupe.mjs --input articles.json
 *   node scripts/dedupe.mjs --merge-threshold 0.55   # adjust within-batch merge sensitivity
 */

import { readFile } from "fs/promises";
import { parseArgs } from "util";

const { values } = parseArgs({
  options: {
    input: { type: "string", short: "i" },
    threshold: { type: "string", short: "t", default: "0.85" },
    "merge-threshold": { type: "string", short: "m", default: "0.3" },
  },
});

const SIMILARITY_THRESHOLD = parseFloat(values.threshold);
const MERGE_THRESHOLD = parseFloat(values["merge-threshold"]);

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Tokenize text into comparable units.
 * English: split by spaces into words.
 * Chinese: split into individual characters (since we have no segmentation library).
 * Mixed text: both strategies combined.
 */
function tokenize(normalizedText) {
  const tokens = [];
  // Split by spaces first to get word-level chunks
  for (const chunk of normalizedText.split(" ")) {
    if (!chunk) continue;
    // Check if chunk contains Chinese characters
    if (/[\u4e00-\u9fff]/.test(chunk)) {
      // Split mixed chunks: extract Chinese chars individually, keep English words
      let eng = "";
      for (const ch of Array.from(chunk)) {
        if (/[\u4e00-\u9fff]/.test(ch)) {
          if (eng) { tokens.push(eng); eng = ""; }
          tokens.push(ch);
        } else {
          eng += ch;
        }
      }
      if (eng) tokens.push(eng);
    } else {
      tokens.push(chunk);
    }
  }
  return tokens;
}

function similarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  if (!na || !nb) return 0;

  const wordsA = new Set(tokenize(na));
  const wordsB = new Set(tokenize(nb));
  const intersection = [...wordsA].filter((w) => wordsB.has(w));
  const union = new Set([...wordsA, ...wordsB]);
  return intersection.length / union.size;
}

async function loadHistory() {
  try {
    const raw = await readFile(
      new URL("../data/history.json", import.meta.url),
      "utf-8"
    );
    return JSON.parse(raw);
  } catch {
    return { version: 1, articles: [] };
  }
}

async function loadInput() {
  if (values.input) {
    const raw = await readFile(values.input, "utf-8");
    return JSON.parse(raw);
  }
  // Read from stdin
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

/**
 * Merge articles within the current batch that cover the same story.
 * Groups by title similarity, keeps the article with the longest summary as
 * the representative, and collects all sources into a `sources` array.
 * Each merged article gets a `source_count` field.
 */
function mergeWithinBatch(articles) {
  const groups = []; // each group: { representative: article, sources: [{name, url}] }

  for (const article of articles) {
    let merged = false;
    for (const group of groups) {
      const rep = group.representative;
      if (
        (article.url && article.url === rep.url) ||
        (article.title && rep.title && similarity(article.title, rep.title) >= MERGE_THRESHOLD)
      ) {
        // Merge into this group
        group.sources.push({ name: article.source || "Unknown", url: article.url || "" });
        // Keep the longer summary as representative
        const repLen = (rep.summary || "").length;
        const artLen = (article.summary || "").length;
        if (artLen > repLen) {
          group.representative = { ...article, source: rep.source, url: rep.url };
          // Preserve the original representative's summary if the new one replaces it
          if (rep.summary && artLen > repLen) {
            group.representative.summary = article.summary;
          }
        }
        process.stderr.write(
          `[merge] "${article.title}" (${article.source || "?"}) → merged with "${rep.title}"\n`
        );
        merged = true;
        break;
      }
    }
    if (!merged) {
      groups.push({
        representative: article,
        sources: [{ name: article.source || "Unknown", url: article.url || "" }],
      });
    }
  }

  return groups.map((g) => ({
    ...g.representative,
    source_count: g.sources.length,
    sources: g.sources,
  }));
}

const history = await loadHistory();
const articles = await loadInput();

// Step 1: Merge same-story articles from different sources
const merged = mergeWithinBatch(articles);
const mergedCount = articles.length - merged.length;
if (mergedCount > 0) {
  process.stderr.write(
    `[merge] ${articles.length} articles → ${merged.length} unique stories (${mergedCount} merged)\n`
  );
}
const highCoverage = merged.filter((a) => a.source_count >= 3);
if (highCoverage.length > 0) {
  process.stderr.write(
    `[coverage] ${highCoverage.length} high-coverage stories (3+ sources): ${highCoverage.map((a) => a.title).join(", ")}\n`
  );
}

// Step 2: Sort by source_count descending (coverage-based importance)
merged.sort((a, b) => b.source_count - a.source_count);

// Step 3: Filter against history
const historyUrls = new Set(history.articles.map((a) => a.url));
const historyTitles = history.articles.map((a) => a.title);

const deduplicated = merged.filter((article) => {
  // Exact URL match (check all source URLs)
  const allUrls = (article.sources || []).map((s) => s.url).concat(article.url || []);
  for (const url of allUrls) {
    if (url && historyUrls.has(url)) {
      process.stderr.write(`[dedup] URL match, skipping: ${article.title}\n`);
      return false;
    }
  }
  // Title similarity
  if (article.title) {
    for (const ht of historyTitles) {
      if (similarity(article.title, ht) >= SIMILARITY_THRESHOLD) {
        process.stderr.write(
          `[dedup] Title similar to "${ht}", skipping: ${article.title}\n`
        );
        return false;
      }
    }
  }
  return true;
});

const removed = merged.length - deduplicated.length;
process.stderr.write(
  `[dedup] ${merged.length} in → ${deduplicated.length} out (${removed} history duplicates removed)\n`
);
process.stdout.write(JSON.stringify(deduplicated, null, 2) + "\n");
