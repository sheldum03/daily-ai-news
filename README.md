# Daily AI News

AI-powered daily news aggregator for Claude Code — delivers formatted reports with smart deduplication and trend tracking.

[![Claude Code Skill](https://img.shields.io/badge/Claude_Code-Skill-7C3AED)](https://claude.ai/code)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-339933)](https://nodejs.org/)

## Features

- **Smart aggregation** from 10+ configurable AI news sources
- **Cross-day deduplication** — never see the same story twice
- **Trend tracking** — see what topics are heating up over time
- **AI-generated illustrations** and data charts (via Gemini API, optional)
- **3 output formats** — Obsidian, Markdown (blog), Newsletter (email)
- **Parallel fetching** for speed
- **Fully configurable** sources, weights, and settings

## Quick Start

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/daily-ai-news.git

# 2. Add as a Claude Code skill
cd your-project
cp -r /path/to/daily-ai-news .claude/skills/daily-ai-news

# 3. (Optional) Set up AI image generation
export GEMINI_API_KEY=your-key-from-aistudio.google.com

# 4. Use — just ask Claude:
#    "Give me today's AI news"
#    "给我今天的AI资讯"
#    "AI news in markdown format"
#    "Generate AI newsletter"
#    "AI trends this week"
```

## Output Formats

| Format | Best For | Features |
|:-------|:---------|:---------|
| **Obsidian** | Personal knowledge base | Callouts, wikilinks, frontmatter, highlights, image embeds |
| **Markdown** | Blog, GitHub Pages, static sites | Standard Markdown, TL;DR section, source links |
| **Newsletter** | Email (Substack, Mailchimp) | Compact, no images, "Today's Top 3", under 800 words |

## Configuration

Edit `config/sources.json` to customize news sources:

```jsonc
{
  "sources": [
    {
      "name": "VentureBeat AI",
      "url": "https://venturebeat.com/category/ai/",
      "category": "general",
      "weight": 5,        // 1-5, higher = fetched first
      "language": "en",
      "enabled": true      // set false to skip
    }
    // ... add your own sources
  ],
  "settings": {
    "max_sources_per_run": 5,
    "max_articles": 15,
    "lookback_hours": 48,
    "image_count": 3,
    "default_template": "obsidian"  // or "markdown", "newsletter"
  }
}
```

## Project Structure

```
daily-ai-news/
├── SKILL.md              # Skill definition & workflow
├── SETUP.md              # Environment setup guide
├── config/
│   └── sources.json      # Configurable news sources & settings
├── data/
│   └── history.json      # Dedup & trend history (auto-generated)
├── scripts/
│   ├── generate-image.mjs   # AI image generation (Gemini API)
│   ├── dedupe.mjs           # Deduplication engine
│   └── history.mjs          # History & trend management
├── templates/
│   ├── obsidian.md       # Obsidian vault format
│   ├── markdown.md       # Blog/GitHub format
│   └── newsletter.md     # Email newsletter format
└── references/
    └── chart-prompts.md  # Chart generation guidelines
```

## How It Works

```
1. Configure  →  Load sources, settings, choose output format
       ↓
2. Gather     →  Parallel fetch from top sources + web search
       ↓
3. Dedupe     →  Remove duplicates (URL match + title similarity)
               →  Exclude previously reported stories via history
       ↓
4. Categorize →  Sort into 5 categories (Announcements, Research,
                 Industry, Tools, Policy)
       ↓
5. Illustrate →  Generate 2-3 AI images (optional, non-blocking)
       ↓
6. Render     →  Apply chosen template (Obsidian/Markdown/Newsletter)
       ↓
7. Save       →  Write report + update history for future dedup
```

## Trend Analysis

After running for a few days, use trend analysis to see patterns:

```
"AI trends this week"    →  Category breakdown, top keywords, daily activity
"What's been hot?"       →  Recurring topics and emerging themes
```

This runs `node scripts/history.mjs trends --days 7` under the hood.

## Customization

| Option | Choices | Default |
|:-------|:--------|:--------|
| Output format | `obsidian`, `markdown`, `newsletter` | `obsidian` |
| Focus area | All, Research only, Products/tools, Industry/funding | All |
| Depth level | Brief, Standard, Deep (with analysis) | Standard |
| Time range | Last 24 hours, Last 3 days, Last week | 24 hours |
| Language | Chinese, English, Mixed | Chinese |
| Images | On (with API key), Off | On if key exists |

## Requirements

- [Claude Code](https://claude.ai/code) (CLI, desktop app, or IDE extension)
- Node.js 18+ (for helper scripts)
- Gemini API key (optional, for AI-generated images — get one at [Google AI Studio](https://aistudio.google.com))

## License

MIT

## Contributing

Contributions are welcome. To get started:

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Make your changes
4. Submit a pull request

Ideas for contributions: new output templates, additional news sources, localization, improved deduplication algorithms.
