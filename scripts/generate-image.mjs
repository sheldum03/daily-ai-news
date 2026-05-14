#!/usr/bin/env node

/**
 * AI News Image Generator
 * Uses Google Gemini API to generate illustrations for AI news articles.
 *
 * Usage:
 *   node generate-image.mjs --prompt "description" --output "path/to/output.png" [--aspect "16:9"]
 *
 * Options:
 *   --prompt, -p     Image description (required)
 *   --output, -o     Output file path (required)
 *   --aspect, -a     Aspect ratio (default: "16:9")
 *   --resolution, -r Resolution (default: "2K")
 *   --format, -f     Image format (default: "png")
 *   --timeout, -t    Request timeout in ms (default: 30000)
 *   --model, -m      Gemini model name (default: "gemini-2.0-flash-exp")
 *
 * Environment:
 *   GEMINI_API_KEY must be set (get from https://aistudio.google.com)
 */

import { writeFile } from "fs/promises";
import { parseArgs } from "util";

const { values } = parseArgs({
  options: {
    prompt: { type: "string", short: "p" },
    output: { type: "string", short: "o" },
    aspect: { type: "string", short: "a", default: "16:9" },
    resolution: { type: "string", short: "r", default: "2K" },
    format: { type: "string", short: "f", default: "png" },
    timeout: { type: "string", short: "t", default: "30000" },
    model: { type: "string", short: "m", default: "gemini-2.0-flash-exp" },
  },
});

if (!values.prompt || !values.output) {
  console.error('Usage: node generate-image.mjs --prompt "..." --output "path.png" [--aspect 16:9] [--timeout 30000] [--model gemini-2.0-flash-exp]');
  process.exit(1);
}

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("Error: GEMINI_API_KEY not set. Get one from https://aistudio.google.com");
  process.exit(1);
}

const timeoutMs = parseInt(values.timeout, 10);
if (isNaN(timeoutMs) || timeoutMs <= 0) {
  console.error("Error: --timeout must be a positive integer (milliseconds)");
  process.exit(1);
}

const model = values.model;
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

/**
 * Build the request body for Gemini image generation.
 */
function buildBody(prompt) {
  return {
    contents: [{
      parts: [{ text: `Generate an illustration: ${prompt}. Aspect ratio: ${values.aspect}.` }]
    }],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
      responseMimeType: "image/png",
    }
  };
}

/**
 * Fetch with timeout using AbortController.
 */
async function fetchWithTimeout(targetUrl, fetchOptions, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(targetUrl, { ...fetchOptions, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Attempt a single image generation request. Returns image Buffer on success.
 */
async function attemptGeneration(prompt) {
  const body = buildBody(prompt);
  const startTime = Date.now();

  console.log(`  Model: "${model}", timeout: ${timeoutMs}ms`);

  const resp = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }, timeoutMs);

  const elapsed = Date.now() - startTime;

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Gemini API error (${resp.status}) [${elapsed}ms]: ${err}`);
  }

  const data = await resp.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  const imagePart = parts.find(p => p.inlineData);

  if (!imagePart) {
    throw new Error(`No image in response [${elapsed}ms]. Response: ${JSON.stringify(data, null, 2)}`);
  }

  console.log(`  Image generated in ${elapsed}ms`);
  return Buffer.from(imagePart.inlineData.data, "base64");
}

// --- Main ---

const fullPrompt = values.prompt;
const shortPrompt = fullPrompt.length > 100 ? fullPrompt.substring(0, 100) : fullPrompt;

console.log(`Generating: "${fullPrompt.substring(0, 60)}${fullPrompt.length > 60 ? "..." : ""}"`);

const totalStart = Date.now();
let lastError;

const attempts = [
  { label: "Attempt 1/2", prompt: fullPrompt },
  { label: "Attempt 2/2 (retry, shortened prompt)", prompt: shortPrompt },
];

for (const { label, prompt } of attempts) {
  try {
    console.log(`\n${label}: prompt="${prompt.substring(0, 60)}${prompt.length > 60 ? "..." : ""}"`);
    const buf = await attemptGeneration(prompt);
    await writeFile(values.output, buf);
    const totalElapsed = Date.now() - totalStart;
    console.log(`Saved: ${values.output} (total: ${totalElapsed}ms)`);
    process.exit(0);
  } catch (err) {
    lastError = err;
    const isAbort = err.name === "AbortError";
    console.error(`  ${label} failed: ${isAbort ? `Timed out after ${timeoutMs}ms` : err.message}`);
  }
}

// All attempts exhausted - graceful degradation
const totalElapsed = Date.now() - totalStart;
console.error(`\nAll attempts failed after ${totalElapsed}ms.`);
console.error(`Last error: ${lastError.message}`);
console.error(`\nTroubleshooting:`);
console.error(`  - Check GEMINI_API_KEY is valid`);
console.error(`  - Try increasing --timeout (current: ${timeoutMs}ms)`);
console.error(`  - Try a different --model`);
console.error(`  - Try a shorter --prompt`);
process.exit(1);
