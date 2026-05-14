# Daily AI News Setup

## Required

- **Node.js 18+** — for deduplication, history tracking, and image generation scripts
- **Claude Code** — CLI, desktop app, or IDE extension

## Optional

### AI Image Generation

```bash
export GEMINI_API_KEY=your-key
```

Get a key from [Google AI Studio](https://aistudio.google.com). Without this, reports generate normally but skip illustrations.

## Configuration

1. Edit `config/sources.json` to customize news sources, weights, and settings
2. Set `default_template` to your preferred format: `obsidian`, `markdown`, or `newsletter`
3. For Obsidian output, update the vault path in `config/sources.json` or tell Claude when prompted

## Verify Setup

```bash
# Check Node.js version
node --version  # Should be 18+

# Verify scripts
node --check scripts/dedupe.mjs
node --check scripts/history.mjs
node --check scripts/generate-image.mjs

# Test history (should create empty history)
echo '[]' | node scripts/history.mjs add

# Test trend analysis
node scripts/history.mjs trends --days 7
```
