# CAPTURE-TEST

Status: **hook installed and unit-tested; awaiting two live canary sessions to go green.**

---

## 1. Tool and model

| | |
|---|---|
| Tool | **Claude Code** (CLI), v2.1.247 |
| Model | **claude-sonnet-5** — same model plans and executes (no separate planner/executor split in this setup) |
| Automatic mechanism | **Yes** — Claude Code hooks in `.claude/settings.json`. The `UserPromptSubmit` event fires on every prompt; the `Stop` event fires at the end of every turn and receives the session transcript path on stdin. |

A mid-session model switch (e.g. `/model`) is visible in the log because every
entry records the `model:` taken from the transcript at capture time.

## 2. Mechanism and config

| | |
|---|---|
| Config file changed | `.claude/settings.json` (repo-scoped, committed) |
| Hook script | `.claude/hooks/capture.js` (Node, no dependencies) |
| `UserPromptSubmit` hook | `node .claude/hooks/capture.js prompt` — receives `{session_id, transcript_path, cwd, prompt}` on stdin, appends the **verbatim** prompt |
| `Stop` hook | `node .claude/hooks/capture.js response` — receives `{session_id, transcript_path}` on stdin, parses the transcript JSONL and appends **only the closing assistant text** of the turn |

What the `Stop` hook extracts: the last genuine user prompt is located, then the
last tool call / tool result after it, then every assistant `text` block after
*that*. Thinking blocks, `tool_use`, `tool_result`, and interim narration
between tool calls are all skipped. If the turn used no tools, the whole
assistant reply is the response. Only trailing whitespace is trimmed; nothing
else is altered, truncated, or summarised.

Output: one file per session at `.agent-logs/YYYY-MM-DD_HH-MM-SS_<session-id>.md`,
in the format given in the assignment. Frontmatter (`total_exchanges`,
`first_prompt_time`, `last_prompt_time`, `model`) is regenerated from the file's
own entries on every append. `.agent-logs/` is **not** in `.gitignore`.

## 3. Log file the canaries landed in

_Pending — filled in after the live canary run below._

## 4. Canary entries (raw)

### Canary A — this session

_Pending._

### Canary B — a second, fresh session

_Pending._

## 5. What was tried first / notes

- **Unit-tested the script before wiring it live.** Drove `capture.js` with
  synthetic hook payloads (prompt + Stop) against a hand-written transcript
  containing interim narration, a `tool_use`, and a `tool_result` in the middle
  of the turn. Confirmed: verbatim prompt captured, only the closing text
  captured, `num=` counters increment per type, frontmatter regenerates, and the
  session filename is stable across appends.
- **First test failed on my own bad fixtures, not the script:** I piped JSON
  built in bash with `$TEMP` expanding to a Windows path — the backslashes made
  invalid JSON escapes, so `session_id` and `transcript_path` came through
  empty. Rebuilt the fixtures as real files with forward-slash paths and it
  passed.
- **Real Claude Code transcripts** contain many non-message line types
  (`mode`, `permission-mode`, `atis-latch`, `file-history-snapshot`,
  `attachment`, `last-prompt`, `ai-title`, `file-history-delta`, …). The parser
  guards for a missing `.message` and ignores everything that isn't a
  `user`/`assistant` message.
- **This session's own first prompt (the assignment brief) is not in the log** —
  the hook did not exist yet when it was sent. Capture starts from the first
  prompt after the hook was approved.
- Hooks added to project settings must be **approved once** in Claude Code
  (via `/hooks`, or restart the session) before they run.
