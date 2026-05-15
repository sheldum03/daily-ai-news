#!/usr/bin/env node

/**
 * Unified Report Renderer for Daily AI News
 *
 * Reads a JSON report data object from stdin, renders it into the chosen
 * format (obsidian, markdown, or newsletter), and writes to stdout.
 *
 * Usage:
 *   echo '{ ... }' | node scripts/render.mjs --format obsidian
 *   node scripts/render.mjs --format markdown < report-data.json
 *   cat report-data.json | node scripts/render.mjs --format newsletter
 *
 * Formats:
 *   obsidian    - YAML frontmatter, [!type] callouts, ==highlights==, ![[image]] wikilinks
 *   markdown    - Standard ![alt](path) images, **bold** emphasis, > blockquotes
 *   newsletter  - Executive summary lead, bullet-point style, "Read more" links, no images
 *
 * Zero external dependencies — Node.js built-in modules only.
 */

import { parseArgs } from "util";

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const { values } = parseArgs({
  options: {
    format: { type: "string", short: "f", default: "obsidian" },
    help: { type: "boolean", short: "h", default: false },
  },
});

if (values.help) {
  console.log(`Usage: <json> | node scripts/render.mjs --format <obsidian|markdown|newsletter>`);
  process.exit(0);
}

const FORMAT = values.format;
if (!["obsidian", "markdown", "newsletter"].includes(FORMAT)) {
  console.error(`Error: unknown format "${FORMAT}". Use obsidian, markdown, or newsletter.`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Read JSON from stdin
// ---------------------------------------------------------------------------

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Return value or fallback when value is null/undefined/empty. */
function fallback(val, def = "") {
  if (val === null || val === undefined) return def;
  if (typeof val === "string" && val.trim() === "") return def;
  return val;
}

/** Return an array, or empty array if input is falsy. */
function ensureArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

/** Return object's own entries, or empty array if falsy. */
function entries(obj) {
  if (!obj || typeof obj !== "object") return [];
  return Object.entries(obj);
}

/** Safely get nested category articles. Returns [] if missing. */
function categoryArticles(categories, key) {
  return ensureArray(categories?.[key]);
}

/** Format a date string for display. */
function formatDateCN(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${year}年${month}月${day}日`;
}

/** Extract year from date string. */
function yearFrom(dateStr) {
  if (!dateStr) return new Date().getFullYear().toString();
  return dateStr.slice(0, 4);
}

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

const CATEGORY_META = {
  announcements: {
    emoji: "🔥",
    labelEN: "Major Announcements",
    labelCN: "重大公告",
    obsidianCallout: "danger",
    obsidianCalloutLabel: "今日头条",
  },
  research: {
    emoji: "🔬",
    labelEN: "Research & Papers",
    labelCN: "研究与论文",
    obsidianCallout: "tip",
    obsidianCalloutLabel: "本周研究焦点",
  },
  industry: {
    emoji: "💰",
    labelEN: "Industry & Business",
    labelCN: "行业与商业",
    obsidianCallout: "warning",
    obsidianCalloutLabel: "市场动态",
  },
  tools: {
    emoji: "🛠",
    labelEN: "Tools & Applications",
    labelCN: "工具与应用",
    obsidianCallout: "tip",
    obsidianCalloutLabel: "本周新工具",
  },
  policy: {
    emoji: "🌍",
    labelEN: "Policy & Ethics",
    labelCN: "政策与伦理",
    obsidianCallout: "warning",
    obsidianCalloutLabel: "监管关注",
  },
};

const CATEGORY_ORDER = ["announcements", "research", "industry", "tools", "policy"];

// ---------------------------------------------------------------------------
// Obsidian Renderer
// ---------------------------------------------------------------------------

function renderObsidian(data) {
  const lines = [];
  const date = fallback(data.date, "YYYY-MM-DD");
  const dateCN = formatDateCN(date);
  const year = yearFrom(date);
  const articleCount = fallback(data.article_count, 0);
  const sourcesCount = fallback(data.sources_count, 0);
  const tags = ensureArray(data.frontmatter_tags);
  const categories = data.categories || {};
  const trends = data.trends || {};
  const takeaways = ensureArray(data.takeaways);
  const sources = ensureArray(data.sources);
  const charts = ensureArray(data.charts);
  const coverImage = data.cover_image;

  // --- Frontmatter ---
  lines.push("---");
  lines.push("title: Daily AI News Briefing");
  lines.push(`date: ${date}`);
  lines.push("tags:");
  lines.push("  - ai-news");
  lines.push("  - daily-briefing");
  lines.push(`  - ${year}`);
  for (const tag of tags) {
    lines.push(`  - ${tag}`);
  }
  lines.push("coverage: Last 48 hours");
  lines.push(`sources_count: ${sourcesCount}`);
  lines.push("cssclasses:");
  lines.push("  - wide-page");
  lines.push("---");
  lines.push("");

  // --- Title ---
  lines.push("# Daily AI News Briefing");
  lines.push("");
  lines.push(`> [!info] ${dateCN}`);
  lines.push(`> **${articleCount}** 篇文章 | **${sourcesCount}** 个信源 | 覆盖最近 **48 小时**`);
  lines.push("");

  // --- Cover image ---
  if (coverImage) {
    lines.push(`![[${coverImage}]]`);
    lines.push("");
  }

  // --- Categories ---
  let chartIndex = 0;
  for (const key of CATEGORY_ORDER) {
    const articles = categoryArticles(categories, key);
    if (articles.length === 0) continue;

    const meta = CATEGORY_META[key];
    lines.push(`## ${meta.emoji} ${meta.labelEN} | ${meta.labelCN}`);
    lines.push("");
    lines.push(`> [!${meta.obsidianCallout}] ${meta.obsidianCalloutLabel}`);
    lines.push(`> ${articles[0]?.detail || articles[0]?.headline || ""}`);
    lines.push("");

    for (const article of articles) {
      const prefix = article.interest_match ? "⭐ " : "";
      const coverageBadge = (article.source_count >= 3) ? ` 🔥${article.source_count}源` : "";
      lines.push(`### ${prefix}${article.headline}${coverageBadge}`);
      lines.push("");
      if (article.detail) {
        lines.push(article.detail);
        lines.push("");
      }
      const allSources = ensureArray(article.sources);
      if (allSources.length > 1) {
        const srcLinks = allSources.map((s) => s.url ? `[${s.name}](${s.url})` : s.name).join("、");
        lines.push(`> [!quote] 来源（${allSources.length} 个信源报道）`);
        lines.push(`> ${srcLinks}`);
        lines.push("");
      } else if (article.source && article.url) {
        lines.push(`> [!quote] 来源`);
        lines.push(`> [${article.source}](${article.url})`);
        lines.push("");
      }
    }

    // Insert chart after research or industry if available
    if ((key === "research" || key === "industry") && chartIndex < charts.length) {
      const chart = charts[chartIndex];
      if (chart?.path) {
        lines.push(`![[${chart.path}]]`);
        lines.push("");
      }
      chartIndex++;
    }
  }

  // --- Trends ---
  const topKeywords = ensureArray(trends.top_keywords);
  if (topKeywords.length > 0 || trends.observation) {
    lines.push("## 📈 Trends | 本周趋势");
    lines.push("");
    if (topKeywords.length > 0) {
      const kwLine = topKeywords.map((k) => `==${k.keyword}== (${k.count})`).join("、");
      lines.push(`> [!tip] 热门关键词（过去 7 天）`);
      lines.push(`> ${kwLine}`);
      lines.push("");
    }
    if (trends.observation) {
      lines.push(`> [!note] 趋势观察`);
      lines.push(`> ${trends.observation}`);
      lines.push("");
    }
  }

  // --- Key Takeaways ---
  if (takeaways.length > 0) {
    lines.push("## 🎯 Key Takeaways | 今日要点");
    lines.push("");
    lines.push("> [!abstract]+ 核心结论（点击展开详情）");
    lines.push(">");
    takeaways.forEach((t, i) => {
      lines.push(`> ### ${i + 1}. ${t.title}`);
      lines.push(`> ${t.detail}`);
      lines.push(">");
    });
    lines.push("");
  }

  // --- Footer ---
  lines.push(`> [!info] 关于本报告`);
  lines.push(`> - **生成时间**：${date}`);
  lines.push(`> - **工具**：Claude Code + daily-ai-news skill`);
  if (sources.length > 0) {
    const srcList = sources.map((s) => s.title).join("、");
    lines.push(`> - **数据来源**：${srcList}`);
  }
  lines.push(`> - **下次更新**：明天同一时间`);
  lines.push("");
  lines.push("%%");
  lines.push(`Generated on: ${date}`);
  lines.push("Tool: Claude Code + daily-ai-news skill");
  lines.push("%%");

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Markdown Renderer
// ---------------------------------------------------------------------------

function renderMarkdown(data) {
  const lines = [];
  const date = fallback(data.date, "YYYY-MM-DD");
  const articleCount = fallback(data.article_count, 0);
  const sourcesCount = fallback(data.sources_count, 0);
  const tldr = ensureArray(data.tldr);
  const categories = data.categories || {};
  const trends = data.trends || {};
  const takeaways = ensureArray(data.takeaways);
  const sources = ensureArray(data.sources);
  const charts = ensureArray(data.charts);
  const coverImage = data.cover_image;

  // --- Title ---
  lines.push(`# Daily AI News Briefing — ${date}`);
  lines.push("");
  lines.push(`*${articleCount} articles | ${sourcesCount} sources | Covering the last 48 hours*`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // --- TL;DR ---
  if (tldr.length > 0) {
    lines.push("## TL;DR");
    lines.push("");
    for (const point of tldr) {
      lines.push(`- ${point}`);
    }
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  // --- Cover image ---
  if (coverImage) {
    lines.push(`![Daily AI News Cover](${coverImage})`);
    lines.push("");
  }

  // --- Categories ---
  let chartIndex = 0;
  for (const key of CATEGORY_ORDER) {
    const articles = categoryArticles(categories, key);
    if (articles.length === 0) continue;

    const meta = CATEGORY_META[key];
    lines.push(`## ${meta.emoji} ${meta.labelEN} | ${meta.labelCN}`);
    lines.push("");

    // Section intro from first article
    lines.push(`> **${meta.obsidianCalloutLabel}**: ${articles[0]?.detail || articles[0]?.headline || ""}`);
    lines.push("");

    for (const article of articles) {
      const coverageBadge = (article.source_count >= 3) ? ` (🔥 ${article.source_count} sources)` : "";
      lines.push(`### ${article.headline}${coverageBadge}`);
      lines.push("");
      if (article.detail) {
        lines.push(article.detail);
        lines.push("");
      }
      const allSources = ensureArray(article.sources);
      if (allSources.length > 1) {
        const srcLinks = allSources.map((s) => s.url ? `[${s.name}](${s.url})` : s.name).join(", ");
        lines.push(`**来源 (${allSources.length}):** ${srcLinks}`);
        lines.push("");
      } else if (article.source && article.url) {
        lines.push(`**来源:** [${article.source}](${article.url})`);
        lines.push("");
      }
    }

    // Insert chart after research or industry if available
    if ((key === "research" || key === "industry") && chartIndex < charts.length) {
      const chart = charts[chartIndex];
      if (chart?.path) {
        lines.push(`![${chart.alt || "Chart"}](${chart.path})`);
        lines.push("");
      }
      chartIndex++;
    }

    lines.push("---");
    lines.push("");
  }

  // --- Trends ---
  const topKeywords = ensureArray(trends.top_keywords);
  if (topKeywords.length > 0 || trends.observation) {
    lines.push("## 📈 Trends | 本周趋势");
    lines.push("");
    if (topKeywords.length > 0) {
      const kwLine = topKeywords.map((k) => `**${k.keyword}** (${k.count})`).join("、");
      lines.push(`**热门关键词（过去 7 天）：** ${kwLine}`);
      lines.push("");
    }
    if (trends.observation) {
      lines.push(`**趋势观察：** ${trends.observation}`);
      lines.push("");
    }
    lines.push("---");
    lines.push("");
  }

  // --- Key Takeaways ---
  if (takeaways.length > 0) {
    lines.push("## 🎯 Key Takeaways | 今日要点");
    lines.push("");
    takeaways.forEach((t, i) => {
      lines.push(`${i + 1}. **${t.title}** — ${t.detail}`);
    });
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  // --- Sources ---
  if (sources.length > 0) {
    lines.push("## Sources");
    lines.push("");
    sources.forEach((s, i) => {
      lines.push(`${i + 1}. [${s.title}](${s.url})`);
    });
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  // --- Footer ---
  lines.push(`*Generated on ${date} by Claude Code + daily-ai-news skill.*`);
  if (sources.length > 0) {
    const srcList = sources.map((s) => s.title).join(", ");
    lines.push(`*Data sources: ${srcList}. Next update: tomorrow.*`);
  }

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Newsletter Renderer
// ---------------------------------------------------------------------------

function renderNewsletter(data) {
  const lines = [];
  const date = fallback(data.date, "YYYY-MM-DD");
  const year = yearFrom(date);
  const categories = data.categories || {};
  const trends = data.trends || {};
  const takeaways = ensureArray(data.takeaways);
  const tldr = ensureArray(data.tldr);

  // --- Title ---
  lines.push(`# Daily AI News — ${date}`);
  lines.push("");
  lines.push("*Your daily dose of artificial intelligence news, curated by AI.*");
  lines.push("");
  lines.push("---");
  lines.push("");

  // --- Today's Top 3 (executive summary from tldr or first articles) ---
  const top3 = buildTop3(tldr, categories);
  if (top3.length > 0) {
    lines.push("## Today's Top 3");
    lines.push("");
    top3.forEach((item, i) => {
      lines.push(`**${i + 1}. ${item.headline}**`);
      lines.push(item.summary);
      lines.push("");
    });
    lines.push("---");
    lines.push("");
  }

  // --- Category sections (compact newsletter style) ---
  const newsletterSections = [
    { key: "announcements", label: "🔥 Major Announcements" },
    { key: "research", label: "🔬 Research" },
    { key: "industry", label: "💰 Industry" },
    { key: "tools", label: "🛠 Tools" },
    { key: "policy", label: "🌍 Policy" },
  ];

  for (const section of newsletterSections) {
    const articles = categoryArticles(categories, section.key);
    if (articles.length === 0) continue;

    lines.push(`## ${section.label}`);
    lines.push("");

    for (const article of articles) {
      const coverageTag = (article.source_count >= 3) ? ` [${article.source_count} sources]` : "";
      lines.push(`**${article.headline}**${coverageTag}`);
      if (article.detail) {
        lines.push(article.detail);
      }
      if (article.url) {
        lines.push(`[Read more](${article.url})`);
      }
      lines.push("");
    }
  }

  // --- Trends (inline) ---
  const topKeywords = ensureArray(trends.top_keywords);
  if (topKeywords.length > 0) {
    const kwLine = topKeywords.slice(0, 3).map((k) => k.keyword).join("、");
    lines.push("---");
    lines.push("");
    lines.push(`**📈 本周热词：** ${kwLine}`);
    lines.push("");
  }

  // --- Key Takeaways ---
  if (takeaways.length > 0) {
    lines.push("## 🎯 Key Takeaways");
    lines.push("");
    takeaways.forEach((t, i) => {
      lines.push(`${i + 1}. ${t.title}${t.detail ? " — " + t.detail : ""}`);
    });
    lines.push("");
  }

  // --- Footer ---
  lines.push("---");
  lines.push("");
  lines.push("*You're receiving this because you subscribed to Daily AI News.*");
  lines.push("*[Unsubscribe](<UNSUBSCRIBE_URL>) | [View in browser](<WEB_VERSION_URL>) | [Share](<SHARE_URL>)*");
  lines.push("");
  lines.push("*Generated by Claude Code + daily-ai-news skill*");
  lines.push(`*Copyright ${year} Daily AI News. All rights reserved.*`);

  return lines.join("\n");
}

/**
 * Build the "Today's Top 3" section for the newsletter.
 * Prioritizes tldr points if available, otherwise pulls the first article
 * from each category.
 */
function buildTop3(tldr, categories) {
  const top3 = [];

  // If we have tldr points with enough content, use those
  if (tldr.length >= 3) {
    for (let i = 0; i < 3; i++) {
      top3.push({ headline: tldr[i], summary: "" });
    }
    return top3;
  }

  // Otherwise pick the first article from the first 3 non-empty categories
  for (const key of CATEGORY_ORDER) {
    if (top3.length >= 3) break;
    const articles = categoryArticles(categories, key);
    if (articles.length > 0) {
      top3.push({
        headline: articles[0].headline,
        summary: articles[0].detail || "",
      });
    }
  }

  return top3;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const RENDERERS = {
  obsidian: renderObsidian,
  markdown: renderMarkdown,
  newsletter: renderNewsletter,
};

async function main() {
  let raw;
  try {
    raw = await readStdin();
  } catch (err) {
    console.error("Error reading stdin:", err.message);
    process.exit(1);
  }

  if (!raw.trim()) {
    console.error("Error: no input received on stdin. Pipe a JSON report data object.");
    process.exit(1);
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    console.error("Error parsing JSON:", err.message);
    process.exit(1);
  }

  const render = RENDERERS[FORMAT];
  const output = render(data);
  process.stdout.write(output + "\n");
}

main();
