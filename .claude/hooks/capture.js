#!/usr/bin/env node
/*
 * Agent capture hook for Claude Code (8x assignment).
 *
 * Fires automatically via .claude/settings.json:
 *   - UserPromptSubmit  -> `node capture.js prompt`   (records the verbatim prompt)
 *   - Stop              -> `node capture.js response` (records the final response only)
 *
 * Captures ONLY the prompt and the final assistant text for that turn.
 * No thinking, no tool calls, no intermediate steps.
 *
 * Writes one file per session to .agent-logs/ :
 *   YYYY-MM-DD_HH-MM-SS_<session-id>.md
 *
 * The script never writes to stdout (that would be injected into the model's
 * context). Errors go to stderr and it always exits 0 so it can't block a turn.
 */

const fs = require("fs");
const path = require("path");

function main() {
  const mode = process.argv[2]; // "prompt" | "response"
  const raw = fs.readFileSync(0, "utf8"); // stdin
  let hook;
  try {
    hook = JSON.parse(raw);
  } catch {
    hook = {};
  }

  const projectDir = process.env.CLAUDE_PROJECT_DIR || hook.cwd || process.cwd();
  const logDir = path.join(projectDir, ".agent-logs");
  fs.mkdirSync(logDir, { recursive: true });

  const sessionId = hook.session_id || "unknown-session";
  const shortId = sessionId.slice(0, 8);
  const project = path.basename(projectDir);
  const author = "HaythamSaba";
  const tool = "claude-code";

  const now = new Date();
  const nowIso = now.toISOString();

  // ---- locate or create this session's file ---------------------------------
  let file = findSessionFile(logDir, sessionId);
  let body;
  if (file && fs.existsSync(file)) {
    body = stripFrontmatter(fs.readFileSync(file, "utf8"));
  } else {
    const stamp = fileStamp(now);
    file = path.join(logDir, `${stamp}_${sessionId}.md`);
    body =
      `# Session Log - ${nowIso.slice(0, 10)}\n\n` +
      `Session: \`${shortId}\` | Project: \`${project}\` | Author: \`${author}\`\n\n` +
      `---\n`;
  }

  // ---- build the new entry --------------------------------------------------
  let content = "";
  let model = "";

  if (mode === "prompt") {
    content = (hook.prompt != null ? String(hook.prompt) : "").replace(/\s+$/, "");
    model = lastModelFromTranscript(hook.transcript_path) || "claude-sonnet-5";
    const num = countEntries(body, "PROMPT") + 1;
    body += entryBlock("PROMPT", num, shortId, nowIso, model, content);
  } else if (mode === "response") {
    const r = finalResponseFromTranscript(hook.transcript_path);
    content = (r.text || "(no final assistant text found in transcript)").replace(/\s+$/, "");
    model = r.model || lastModelFromTranscript(hook.transcript_path) || "claude-sonnet-5";
    const num = countEntries(body, "RESPONSE") + 1;
    body += entryBlock("RESPONSE", num, shortId, nowIso, model, content);
  } else {
    process.stderr.write(`capture.js: unknown mode "${mode}"\n`);
    return;
  }

  // ---- regenerate frontmatter from the full body --------------------------
  const promptTs = [...body.matchAll(/\[LOG_ENTRY type=PROMPT [^\]]*\]\ntimestamp: (\S+)/g)].map((m) => m[1]);
  const models = [...body.matchAll(/^model: (.+)$/gm)].map((m) => m[1].trim());
  const firstPromptTime = promptTs[0] || nowIso;
  const lastPromptTime = promptTs[promptTs.length - 1] || nowIso;
  const latestModel = models[models.length - 1] || model || "claude-sonnet-5";

  const frontmatter =
    `---\n` +
    `session_id: ${sessionId}\n` +
    `date: ${firstPromptTime.slice(0, 10)}\n` +
    `author: ${author}\n` +
    `model: ${latestModel}\n` +
    `tool: ${tool}\n` +
    `project: ${project}\n` +
    `total_exchanges: ${promptTs.length}\n` +
    `first_prompt_time: ${firstPromptTime}\n` +
    `last_prompt_time: ${lastPromptTime}\n` +
    `---\n\n`;

  fs.writeFileSync(file, frontmatter + body, "utf8");
}

// ---------------------------------------------------------------------------

function entryBlock(type, num, shortId, iso, model, content) {
  return (
    `\n[LOG_ENTRY type=${type} num=${num} session=${shortId}]\n` +
    `timestamp: ${iso}\n` +
    `model: ${model}\n\n` +
    `${content}\n\n`
  );
}

function countEntries(body, type) {
  const re = new RegExp(`\\[LOG_ENTRY type=${type} `, "g");
  return (body.match(re) || []).length;
}

function stripFrontmatter(text) {
  const m = text.match(/^---\n[\s\S]*?\n---\n\n?([\s\S]*)$/);
  return m ? m[1] : text;
}

function fileStamp(d) {
  const p = (n) => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}_` +
    `${p(d.getUTCHours())}-${p(d.getUTCMinutes())}-${p(d.getUTCSeconds())}`
  );
}

function findSessionFile(logDir, sessionId) {
  if (!fs.existsSync(logDir)) return null;
  const hit = fs.readdirSync(logDir).find((f) => f.endsWith(`_${sessionId}.md`));
  return hit ? path.join(logDir, hit) : null;
}

function readTranscript(p) {
  if (!p || !fs.existsSync(p)) return [];
  return fs
    .readFileSync(p, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function lastModelFromTranscript(p) {
  const lines = readTranscript(p);
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i] && lines[i].message;
    if (m && m.role === "assistant" && m.model) return m.model;
  }
  return null;
}

/*
 * The final response = the assistant text that closes the turn: every text block
 * after the last tool call / tool result following the last genuine user prompt.
 * If the turn used no tools, that's simply all assistant text after the prompt.
 * Interim narration between tool calls, thinking, tool calls and tool results
 * are all excluded.
 */
function finalResponseFromTranscript(p) {
  const lines = readTranscript(p);

  // last genuine user prompt
  let lastUserIdx = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i] && lines[i].message;
    if (m && m.role === "user" && isGenuineUserPrompt(m)) {
      lastUserIdx = i;
      break;
    }
  }

  // last tool activity in that turn (assistant tool_use or user tool_result)
  let lastToolIdx = lastUserIdx;
  for (let i = lastUserIdx + 1; i < lines.length; i++) {
    const m = lines[i] && lines[i].message;
    if (!m) continue;
    const c = m.content;
    if (!Array.isArray(c)) continue;
    if (c.some((b) => b && (b.type === "tool_use" || b.type === "tool_result"))) {
      lastToolIdx = i;
    }
  }

  const collect = (from) => {
    const texts = [];
    let model = null;
    for (let i = from + 1; i < lines.length; i++) {
      const m = lines[i] && lines[i].message;
      if (!m || m.role !== "assistant") continue;
      if (m.model) model = m.model;
      const c = m.content;
      if (typeof c === "string") {
        if (c.trim()) texts.push(c.trim());
      } else if (Array.isArray(c)) {
        for (const b of c) {
          if (b && b.type === "text" && b.text && b.text.trim()) texts.push(b.text.trim());
        }
      }
    }
    return { text: texts.join("\n\n"), model };
  };

  let out = collect(lastToolIdx);
  if (!out.text) out = collect(lastUserIdx); // fallback: no closing text found
  return out;
}

function isGenuineUserPrompt(m) {
  const c = m.content;
  if (typeof c === "string") return c.trim().length > 0;
  if (!Array.isArray(c)) return false;
  if (c.some((b) => b && b.type === "tool_result")) return false;
  return c.some((b) => b && b.type === "text" && b.text && b.text.trim().length > 0);
}

try {
  main();
} catch (err) {
  process.stderr.write(`capture.js error: ${err && err.stack ? err.stack : err}\n`);
}
process.exit(0);
