#!/usr/bin/env node

/**
 * History Manager for Daily AI News
 *
 * Subcommands:
 *   add     — Append articles to history (reads JSON from stdin)
 *   trends  — Show topic trends over recent days
 *   clean   — Remove entries older than N days
 *
 * Usage:
 *   echo '[{"title":"...","url":"...","date":"2026-05-14","category":"research"}]' | node scripts/history.mjs add
 *   node scripts/history.mjs trends --days 7
 *   node scripts/history.mjs clean --days 30
 */

import { readFile, writeFile, mkdir } from "fs/promises";
import { parseArgs } from "util";
import { dirname } from "path";
import { fileURLToPath } from "url";

const HISTORY_PATH = new URL("../data/history.json", import.meta.url);
const DATA_DIR = dirname(fileURLToPath(HISTORY_PATH));

const { values, positionals } = parseArgs({
  options: {
    days: { type: "string", short: "d", default: "7" },
    top: { type: "string", short: "n", default: "10" },
  },
  allowPositionals: true,
});

const command = positionals[0];

async function loadHistory() {
  try {
    const raw = await readFile(HISTORY_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { version: 1, articles: [] };
  }
}

async function saveHistory(data) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(HISTORY_PATH, JSON.stringify(data, null, 2) + "\n");
}

async function addArticles() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const articles = JSON.parse(Buffer.concat(chunks).toString("utf-8"));
  const history = await loadHistory();
  const existingUrls = new Set(history.articles.map((a) => a.url));
  let added = 0;

  for (const article of articles) {
    if (article.url && existingUrls.has(article.url)) continue;
    history.articles.push({
      title: article.title || "",
      url: article.url || "",
      date: article.date || new Date().toISOString().slice(0, 10),
      category: article.category || "general",
      added_at: new Date().toISOString(),
    });
    existingUrls.add(article.url);
    added++;
  }

  await saveHistory(history);
  console.log(
    `Added ${added} articles (${articles.length - added} skipped as duplicates). Total: ${history.articles.length}`
  );
}

async function showTrends() {
  const days = parseInt(values.days);
  const top = parseInt(values.top);
  const history = await loadHistory();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const recent = history.articles.filter(
    (a) => a.date >= cutoffStr || a.added_at >= cutoffStr
  );

  if (recent.length === 0) {
    console.log(`No articles found in the last ${days} days.`);
    return;
  }

  // Category breakdown
  const categories = {};
  for (const a of recent) {
    categories[a.category] = (categories[a.category] || 0) + 1;
  }

  console.log(`\n📊 Trends — Last ${days} days (${recent.length} articles)\n`);
  console.log("Category Breakdown:");
  const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  for (const [cat, count] of sorted) {
    const bar = "█".repeat(Math.min(count, 30));
    console.log(`  ${cat.padEnd(20)} ${bar} ${count}`);
  }

  // Keyword extraction from titles
  const stopwords = new Set([
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
    "has", "have", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "can", "its", "it", "this", "that", "these",
    "those", "new", "how", "what", "why", "who", "when", "where", "not",
    "no", "more", "most", "just", "than", "into", "over", "about", "up",
    "out", "all", "also", "as", "s", "ai",
  ]);

  const wordFreq = {};
  for (const a of recent) {
    const words = a.title
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !stopwords.has(w));
    const unique = new Set(words);
    for (const w of unique) {
      wordFreq[w] = (wordFreq[w] || 0) + 1;
    }
  }

  const topKeywords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, top);

  console.log(`\nTop Keywords:`);
  for (const [word, count] of topKeywords) {
    console.log(`  ${word.padEnd(20)} ${count} mentions`);
  }

  // Daily activity
  const daily = {};
  for (const a of recent) {
    daily[a.date] = (daily[a.date] || 0) + 1;
  }
  console.log(`\nDaily Activity:`);
  const dates = Object.keys(daily).sort();
  for (const d of dates) {
    const bar = "▓".repeat(Math.min(daily[d], 30));
    console.log(`  ${d}  ${bar} ${daily[d]}`);
  }
}

async function cleanHistory() {
  const days = parseInt(values.days);
  const history = await loadHistory();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const before = history.articles.length;
  history.articles = history.articles.filter(
    (a) => a.date >= cutoffStr || a.added_at >= cutoffStr
  );
  const removed = before - history.articles.length;

  await saveHistory(history);
  console.log(
    `Cleaned ${removed} articles older than ${days} days. Remaining: ${history.articles.length}`
  );
}

switch (command) {
  case "add":
    await addArticles();
    break;
  case "trends":
    await showTrends();
    break;
  case "clean":
    await cleanHistory();
    break;
  default:
    console.error("Usage: node history.mjs <add|trends|clean> [options]");
    console.error("  add              Read articles from stdin and append to history");
    console.error("  trends [--days N]  Show topic trends (default: 7 days)");
    console.error("  clean [--days N]   Remove old entries (default: 30 days)");
    process.exit(1);
}
