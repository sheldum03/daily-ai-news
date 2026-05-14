#!/usr/bin/env node

/**
 * Deduplication Engine for Daily AI News
 *
 * Checks articles against history.json to filter out previously reported stories.
 * Uses URL exact match + normalized title similarity.
 *
 * Usage:
 *   echo '[{"title":"...","url":"...","summary":"..."}]' | node scripts/dedupe.mjs
 *   node scripts/dedupe.mjs --input articles.json
 */

import { readFile } from "fs/promises";
import { parseArgs } from "util";

const { values } = parseArgs({
  options: {
    input: { type: "string", short: "i" },
    threshold: { type: "string", short: "t", default: "0.85" },
  },
});

const SIMILARITY_THRESHOLD = parseFloat(values.threshold);

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function similarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  if (!na || !nb) return 0;

  const wordsA = new Set(na.split(" "));
  const wordsB = new Set(nb.split(" "));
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

const history = await loadHistory();
const articles = await loadInput();
const historyUrls = new Set(history.articles.map((a) => a.url));
const historyTitles = history.articles.map((a) => a.title);

const deduplicated = articles.filter((article) => {
  // Exact URL match
  if (article.url && historyUrls.has(article.url)) {
    process.stderr.write(`[dedup] URL match, skipping: ${article.title}\n`);
    return false;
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

const removed = articles.length - deduplicated.length;
process.stderr.write(
  `[dedup] ${articles.length} in → ${deduplicated.length} out (${removed} duplicates removed)\n`
);
process.stdout.write(JSON.stringify(deduplicated, null, 2) + "\n");
