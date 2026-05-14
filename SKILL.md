---
name: daily-ai-news
description: |
  AI-powered daily news aggregator that delivers formatted reports with
  deduplication, trend tracking, and multiple output formats.

  Supports: Obsidian, Markdown (blog), Newsletter (email).
  Features: Smart deduplication, configurable sources, trend analysis.

  Triggers: "today's AI news", "AI updates", "daily AI briefing",
  "给我今天的AI资讯", "AI有什么新动态", "AI news report"
---

# Daily AI News Briefing

AI-powered news aggregator with smart deduplication, trend tracking, and multi-format output.

## Prerequisites

- **Node.js** 18+ (for scripts)
- **GEMINI_API_KEY** (optional) — enables AI image generation via Gemini API

## Quick Start

```
"今天AI有什么新闻？"           → Obsidian report (default)
"AI news in markdown format"  → Blog-ready markdown
"Generate AI newsletter"      → Email newsletter format
"AI trends this week"         → Trend analysis from history
```

## Workflow

```
Phase 0: Configuration
  ├─ Load config/sources.json
  ├─ Check GEMINI_API_KEY (optional)
  └─ Confirm output format & paths
      ↓
Phase 1: Information Gathering
  ├─ Parallel WebFetch from enabled sources (by weight)
  └─ Parallel WebSearch with configured queries
      ↓
Phase 2: Deduplication & Filtering
  ├─ node scripts/dedupe.mjs
  ├─ Exclude already-reported via history.json
  └─ Quality filter (remove stale/marketing/low-quality)
      ↓
Phase 3: Categorization (5 categories)
      ↓
Phase 4: Image Generation (optional, non-blocking)
      ↓
Phase 5: Report Generation (template-based)
      ↓
Phase 6: Save & History
```

---

## Phase 0: Configuration

Read `config/sources.json` to load all runtime settings.

```jsonc
// config/sources.json (example structure)
{
  "sources": [
    { "name": "VentureBeat AI", "url": "https://venturebeat.com/category/ai/", "enabled": true, "weight": 10 },
    { "name": "TechCrunch AI", "url": "https://techcrunch.com/category/artificial-intelligence/", "enabled": true, "weight": 9 }
  ],
  "search_queries": [
    "AI news today",
    "AI research paper breakthrough",
    "AI startup funding",
    "new AI tool launch"
  ],
  "output": {
    "default_format": "obsidian",
    "obsidian_vault": "<YOUR_OBSIDIAN_VAULT>/AI-info/"
  }
}
```

**Steps:**

1. Load `config/sources.json`. If missing, fall back to hardcoded defaults.
2. Check if `GEMINI_API_KEY` is set. If not, log a note and proceed without images.
3. Confirm output format with user (default: `obsidian`). Options: `obsidian`, `markdown`, `newsletter`.
4. If `obsidian` format, confirm vault path exists. If not, ask the user.

**Output:** Resolved config object with sources, queries, format, and paths.

---

## Phase 1: Information Gathering

### Step 1.1: Fetch from Sources (Parallel)

Filter `sources` where `enabled: true`, sort by `weight` descending, take top 5.

Use **parallel** `WebFetch` calls — one per source. Prompt each with:
> "Extract all AI news headlines, summaries, dates, and links from this page."

### Step 1.2: Web Search (Parallel)

Use **parallel** `WebSearch` calls for each query in `config.search_queries`.
Always include current date in queries. Prioritize last 24-48 hours.

### Step 1.3: Fetch Full Articles

For the top 10-15 most relevant stories, use `WebFetch` to retrieve full content
for accurate summarization.

**Output:** Raw article list (title, summary, url, date, source).

---

## Phase 2: Deduplication & Filtering

### Step 2.1: Deduplication

```bash
echo '<raw_articles_json>' | node scripts/dedupe.mjs
```

The script outputs deduplicated articles, merging sources for the same story.

### Step 2.2: History Exclusion

```bash
node scripts/history.mjs check --urls '<comma_separated_urls>'
```

Remove articles already present in `history.json` (previously reported).

### Step 2.3: Quality Filter

Remove articles that are:
- Older than 3 days (unless highly significant)
- Marketing fluff or promotional content
- Tangentially related to AI
- Low-substance (listicles, click-bait)

**Output:** Filtered, deduplicated article list (typically 10-20 articles).

---

## Phase 3: Categorization

Organize filtered articles into 5 categories, each with 2-4 items:

| Category | Content Types |
|:---------|:-------------|
| Major Announcements | Product launches, model releases, major company news |
| Research & Papers | Academic breakthroughs, new papers, novel techniques, benchmarks |
| Industry & Business | Funding, M&A, partnerships, market trends |
| Tools & Applications | New frameworks, practical applications, open source releases |
| Policy & Ethics | Regulations, safety, social impact, government initiatives |

If a category has no items, omit it. Each article gets:
- Concise summary (2-3 sentences)
- Key highlights marked with `==text==`
- Source attribution with link

**Output:** Categorized article map.

---

## Phase 4: Image Generation (Optional, Non-blocking)

Generate **2-3 images only**: 1 cover image + 1-2 data chart images.

If `GEMINI_API_KEY` is not set or generation fails, **skip entirely** — do not retry, do not block the report.

### Cover Image

```bash
GEMINI_API_KEY=$GEMINI_API_KEY node scripts/generate-image.mjs \
  --prompt "flat illustration style, <theme based on top story>, no text no letters" \
  --output "<output_dir>/assets/YYYY-MM-DD-cover.jpg" \
  --aspect "16:9" \
  --resolution "2K"
```

### Chart Images (1-2)

Use prompts from `references/chart-prompts.md`. Chinese-language prompts for data visualizations.

```bash
GEMINI_API_KEY=$GEMINI_API_KEY node scripts/generate-image.mjs \
  --prompt "<chart prompt from references/chart-prompts.md>" \
  --output "<output_dir>/assets/YYYY-MM-DD-chart-01.jpg" \
  --aspect "16:9" \
  --resolution "2K"
```

Generate images sequentially to avoid API rate limits.

**Output:** 0-3 image files in `assets/`.

---

## Phase 5: Report Generation

Render the report using the template matching the chosen format.

| Format | Template | Output Path |
|:-------|:---------|:------------|
| `obsidian` | `templates/obsidian.md` | `<vault>/AI-info/YYYY-MM-DD-AI-News.md` |
| `markdown` | `templates/markdown.md` | `output/YYYY-MM-DD-AI-News.md` |
| `newsletter` | `templates/newsletter.md` | `output/YYYY-MM-DD-AI-Newsletter.md` |

If the template file does not exist, fall back to `references/obsidian-template.md` for obsidian, or generate a clean markdown report for other formats.

### Format-specific Rules

**Obsidian:**
- Chinese (Simplified) body, English technical terms and section headers
- At least 4 different callout types
- `==text==` highlights for key numbers, product names, critical terms
- Valid YAML frontmatter with 3-5 dynamic tags
- Image embeds via `![[image]]` syntax

**Markdown (Blog):**
- Standard markdown with `![alt](path)` image syntax
- English or Chinese based on user preference
- Clean heading hierarchy, no Obsidian-specific syntax

**Newsletter:**
- Concise format optimized for email
- Lead with a 3-sentence executive summary
- Bullet-point style, minimal images
- Include "Read more" links for each story

**Output:** Formatted report string.

---

## Phase 6: Save & History

### Step 6.1: Save Report

```bash
mkdir -p <output_dir>/assets/
```

Write the report file to the resolved output path.

### Step 6.2: Record History

```bash
node scripts/history.mjs add --date YYYY-MM-DD --articles '<articles_json>'
```

Records reported article URLs and titles in `history.json` for future deduplication.

### Step 6.3: Open (Obsidian only)

```bash
open "obsidian://open?vault=<vault_name>&file=YYYY-MM-DD-AI-News"
```

**Output:** Saved file path, updated history.

---

## Additional Commands

### Trend Analysis

```bash
node scripts/history.mjs trends --days 7
```

Shows: most covered topics, recurring companies, emerging themes over the past N days.
Use this when the user asks for "AI trends", "what's been hot this week", etc.

### Clean History

```bash
node scripts/history.mjs clean --before YYYY-MM-DD
```

Removes history entries older than the specified date.

---

## Customization Options

| Option | Choices | Default |
|:-------|:--------|:--------|
| Output format | `obsidian`, `markdown`, `newsletter` | `obsidian` |
| Focus area | All, Research only, Products/tools, Industry/funding, Specific companies | All |
| Depth level | Brief (headlines + 1 sentence), Standard, Deep (with analysis) | Standard |
| Time range | Last 24 hours, Last 3 days, Last week | 24 hours |
| Language | Chinese, English, Mixed | Chinese |
| Image generation | On (with API key), Off | On if key exists |

---

## Quality Checklist

- [ ] No duplicate stories across categories
- [ ] All items have timestamps (preferably today)
- [ ] Summaries are accurate and sourced (not hallucinated)
- [ ] Image embeds reference existing files (if images were generated)
- [ ] Frontmatter is valid YAML (obsidian format)
- [ ] `==highlights==` used for key terms
- [ ] History updated via `scripts/history.mjs add`
- [ ] Report matches the chosen template format

## Error Handling

| Error | Action |
|:------|:-------|
| `config/sources.json` missing | Use hardcoded default sources |
| `WebFetch` fails for a source | Skip source, continue with others |
| `WebSearch` returns no results | Expand date range, try alternate queries |
| `GEMINI_API_KEY` not set | Skip all image generation, notify user |
| Image generation fails | Skip image, continue report |
| `scripts/dedupe.mjs` not found | Fall back to manual dedup in prompt |
| `scripts/history.mjs` not found | Skip history tracking, warn user |
| Obsidian vault not found | Ask user for vault path |
| Paywalled content | Use available excerpt, note limitation |
