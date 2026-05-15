# Automation Setup

GitHub Actions workflow for automated daily AI news report generation.

## Required Secrets

Add these in **Settings > Secrets and variables > Actions**:

| Secret | Required | Purpose |
|:-------|:---------|:--------|
| `ANTHROPIC_API_KEY` | Yes | Claude Code CLI authentication |
| `GEMINI_API_KEY` | No | AI image generation (Gemini API) |

## Schedule

The workflow runs daily at **8:00 AM UTC** by default.

To change the schedule, edit the cron expression in `.github/workflows/daily-news.yml`:

```yaml
schedule:
  - cron: '0 8 * * *'  # minute hour day month weekday
```

Examples:
- `'0 14 * * *'` -- 2:00 PM UTC (10:00 AM ET)
- `'0 6 * * 1-5'` -- 6:00 AM UTC, weekdays only
- `'0 */12 * * *'` -- every 12 hours

## Manual Trigger

1. Go to **Actions > Daily AI News Report** in your repository
2. Click **Run workflow**
3. Select options:
   - **format**: `obsidian`, `markdown`, or `newsletter` (default: `markdown`)
   - **depth**: `brief`, `standard`, or `deep` (default: `standard`)
4. Click **Run workflow** to start

## Artifacts

Reports are uploaded as GitHub Actions artifacts after each run.

- **Name**: `ai-news-report-YYYY-MM-DD`
- **Contents**: the `output/` directory (report file + any generated images in `assets/`)
- **Retention**: 30 days

To download: go to the workflow run page and find the artifact in the **Artifacts** section.

## Claude Code CLI Setup

The workflow includes a placeholder for the Claude Code CLI step. To enable full
report generation:

1. Install Claude Code CLI on a self-hosted runner, or use a setup action
2. Ensure `ANTHROPIC_API_KEY` is set as a repository secret
3. Uncomment / add the Claude CLI step in the workflow

The command used for generation:

```bash
claude -p "Generate today's AI news report in <format> format with <depth> depth"
```

## What Runs Without Claude Code

Even without the CLI configured, the workflow will:
- Run trend analysis from existing history data
- Commit any history updates back to the repository
- Upload whatever is in `output/` as an artifact
