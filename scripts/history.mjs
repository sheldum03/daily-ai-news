#!/usr/bin/env node

/**
 * History Manager for Daily AI News
 *
 * Subcommands:
 *   add       — Append articles to history (reads JSON from stdin)
 *   trends    — Show topic trends over recent days
 *   correlate — Cross-day correlation analysis (reads today's articles from stdin)
 *   clean     — Remove entries older than N days
 *
 * Usage:
 *   echo '[{"title":"...","url":"...","date":"2026-05-14","category":"research"}]' | node scripts/history.mjs add
 *   node scripts/history.mjs trends --days 7
 *   echo '<articles_json>' | node scripts/history.mjs correlate --days 7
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

// --- Correlation helpers (tokenize/similarity ported from dedupe.mjs) ---

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(normalizedText) {
  const tokens = [];
  for (const chunk of normalizedText.split(" ")) {
    if (!chunk) continue;
    if (/[\u4e00-\u9fff]/.test(chunk)) {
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

function jaccardSimilarity(a, b) {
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

// Reuse the same stopword list from showTrends
const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
  "has", "have", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "can", "its", "it", "this", "that", "these",
  "those", "new", "how", "what", "why", "who", "when", "where", "not",
  "no", "more", "most", "just", "than", "into", "over", "about", "up",
  "out", "all", "also", "as", "s", "ai",
]);

function extractKeywords(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

async function correlate() {
  const days = parseInt(values.days);

  // Read today's articles from stdin
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const todayArticles = JSON.parse(Buffer.concat(chunks).toString("utf-8"));

  const history = await loadHistory();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const recent = history.articles.filter(
    (a) => a.date >= cutoffStr || a.added_at >= cutoffStr
  );

  // --- Recurring topics ---
  // Build keyword -> { count, days, articles } from history
  const histKeywordMap = {}; // keyword -> { dates: Set, count: number }
  for (const a of recent) {
    const kws = new Set(extractKeywords(a.title));
    for (const kw of kws) {
      if (!histKeywordMap[kw]) histKeywordMap[kw] = { dates: new Set(), count: 0 };
      histKeywordMap[kw].dates.add(a.date);
      histKeywordMap[kw].count++;
    }
  }

  // Extract today's keywords
  const todayKeywordSet = new Set();
  const todayKeywordToArticles = {}; // keyword -> [article titles]
  for (const a of todayArticles) {
    const kws = new Set(extractKeywords(a.title));
    for (const kw of kws) {
      todayKeywordSet.add(kw);
      if (!todayKeywordToArticles[kw]) todayKeywordToArticles[kw] = [];
      todayKeywordToArticles[kw].push(a.title);
    }
  }

  const todayStr = todayArticles.length > 0 && todayArticles[0].date
    ? todayArticles[0].date
    : new Date().toISOString().slice(0, 10);

  // Recurring: keywords in today + appeared 3+ times across history days
  const recurringTopics = [];
  for (const kw of todayKeywordSet) {
    const hist = histKeywordMap[kw];
    if (!hist) continue;
    const totalOccurrences = hist.count + (todayKeywordToArticles[kw]?.length || 0);
    if (totalOccurrences < 3) continue;

    const allDays = [...hist.dates];
    if (!allDays.includes(todayStr)) allDays.push(todayStr);
    allDays.sort();

    // Determine trend: compare first-half vs second-half frequency
    const sortedDates = [...hist.dates].sort();
    let trend = "stable";
    if (sortedDates.length >= 2) {
      const mid = Math.floor(sortedDates.length / 2);
      // Count articles per half
      let firstHalf = 0, secondHalf = 0;
      for (const a of recent) {
        const kws = new Set(extractKeywords(a.title));
        if (!kws.has(kw)) continue;
        if (a.date <= sortedDates[mid]) firstHalf++;
        else secondHalf++;
      }
      // Today's articles count toward second half
      secondHalf += (todayKeywordToArticles[kw]?.length || 0);
      if (secondHalf > firstHalf) trend = "rising";
      else if (secondHalf < firstHalf) trend = "declining";
    }

    recurringTopics.push({
      keyword: kw,
      occurrences: totalOccurrences,
      days_seen: allDays,
      trend,
      today_articles: todayKeywordToArticles[kw] || [],
    });
  }

  // Sort by occurrences descending
  recurringTopics.sort((a, b) => b.occurrences - a.occurrences);

  // --- Continuing stories ---
  const SIMILARITY_THRESHOLD = 0.4;
  const continuingStories = [];
  for (const todayArticle of todayArticles) {
    const relatedHistory = [];
    for (const histArticle of recent) {
      const sim = jaccardSimilarity(todayArticle.title, histArticle.title);
      if (sim >= SIMILARITY_THRESHOLD) {
        relatedHistory.push({
          title: histArticle.title,
          date: histArticle.date,
          similarity: Math.round(sim * 100) / 100,
        });
      }
    }
    if (relatedHistory.length > 0) {
      // Sort related by date descending
      relatedHistory.sort((a, b) => b.date.localeCompare(a.date));
      continuingStories.push({
        today_title: todayArticle.title,
        related_history: relatedHistory.map(({ title, date }) => ({ title, date })),
        connection: "continuation",
      });
    }
  }

  // --- New topics ---
  const historicalKeywords = new Set(Object.keys(histKeywordMap));
  const newTopics = [...todayKeywordSet].filter((kw) => !historicalKeywords.has(kw));
  newTopics.sort();

  // --- Category shift ---
  const todayCategories = {};
  for (const a of todayArticles) {
    const cat = a.category || "general";
    todayCategories[cat] = (todayCategories[cat] || 0) + 1;
  }

  const histCategories = {};
  for (const a of recent) {
    const cat = a.category || "general";
    histCategories[cat] = (histCategories[cat] || 0) + 1;
  }

  const dominantToday = Object.entries(todayCategories).sort((a, b) => b[1] - a[1])[0];
  const dominantWeek = Object.entries(histCategories).sort((a, b) => b[1] - a[1])[0];

  let shiftNote = "";
  if (dominantToday && dominantWeek) {
    if (dominantToday[0] !== dominantWeek[0]) {
      shiftNote = `Today's focus shifted toward ${dominantToday[0]}, vs. ${dominantWeek[0]}-heavy week`;
    } else {
      shiftNote = `Consistent focus on ${dominantToday[0]} — same as this week's dominant category`;
    }
  } else if (dominantToday) {
    shiftNote = `Today's focus is on ${dominantToday[0]} (no prior history for comparison)`;
  }

  const categoryShift = {
    dominant_today: dominantToday ? dominantToday[0] : "",
    dominant_week: dominantWeek ? dominantWeek[0] : "",
    shift_note: shiftNote,
  };

  const result = {
    recurring_topics: recurringTopics,
    continuing_stories: continuingStories,
    new_topics: newTopics,
    category_shift: categoryShift,
  };

  console.log(JSON.stringify(result, null, 2));
}

async function checkUrls() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const input = Buffer.concat(chunks).toString("utf-8").trim();
  if (!input) {
    console.error("Usage: echo '<url1>,<url2>,...' | node history.mjs check");
    console.error("   or: echo '[\"url1\",\"url2\"]' | node history.mjs check");
    process.exit(1);
  }

  // Accept both comma-separated string and JSON array
  let urls;
  try {
    urls = JSON.parse(input);
    if (!Array.isArray(urls)) urls = [urls];
  } catch {
    urls = input.split(",").map((u) => u.trim()).filter(Boolean);
  }

  const history = await loadHistory();
  const existingUrls = new Set(history.articles.map((a) => a.url));

  const found = [];
  const notFound = [];
  for (const url of urls) {
    if (existingUrls.has(url)) {
      found.push(url);
    } else {
      notFound.push(url);
    }
  }

  console.log(JSON.stringify({ found, not_found: notFound }, null, 2));
}

switch (command) {
  case "add":
    await addArticles();
    break;
  case "check":
    await checkUrls();
    break;
  case "trends":
    await showTrends();
    break;
  case "correlate":
    await correlate();
    break;
  case "clean":
    await cleanHistory();
    break;
  default:
    console.error("Usage: node history.mjs <add|check|trends|correlate|clean> [options]");
    console.error("  add                Read articles from stdin and append to history");
    console.error("  check              Check URLs against history (reads from stdin)");
    console.error("  trends [--days N]  Show topic trends (default: 7 days)");
    console.error("  correlate [--days N]  Cross-day correlation (reads today's articles from stdin)");
    console.error("  clean [--days N]   Remove old entries (default: 30 days)");
    process.exit(1);
}
