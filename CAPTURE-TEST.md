# CAPTURE-TEST

Status: **GREEN — hook installed, unit-tested, and confirmed by two independent live canary sessions.**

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

## 3. Log files the canaries landed in

| Canary | Session | File |
|---|---|---|
| A | `711f1a39-1c29-4192-ba25-adf4ed4e9b0d` | `.agent-logs/2026-08-27_08-55-42_711f1a39-1c29-4192-ba25-adf4ed4e9b0d.md` |
| B | `a550f69d-edd6-4845-94db-9dc4b5a79f33` | `.agent-logs/2026-08-27_08-59-30_a550f69d-edd6-4845-94db-9dc4b5a79f33.md` |

Both files were created fresh by the `UserPromptSubmit` hook (new-file path),
then appended to by the `Stop` hook in the same turn. Both turns used tools
(`Read`, `Bash`), so both exercise the "skip tool calls / keep only closing
assistant text" path rather than the no-tools path.

## 4. Canary entries (raw)

### Canary A — first session

`````
---
session_id: 711f1a39-1c29-4192-ba25-adf4ed4e9b0d
date: 2026-08-27
author: HaythamSaba
model: claude-sonnet-5
tool: claude-code
project: sideshift-rebuild
total_exchanges: 2
first_prompt_time: 2026-08-27T08:55:42.181Z
last_prompt_time: 2026-08-27T09:04:21.442Z
---

# Session Log - 2026-08-27

Session: `711f1a39` | Project: `sideshift-rebuild` | Author: `HaythamSaba`

---

[LOG_ENTRY type=PROMPT num=1 session=711f1a39]
timestamp: 2026-08-27T08:55:42.181Z
model: claude-sonnet-5

   CAPTURE TEST — 8x assignment, Haytham Saba


[LOG_ENTRY type=RESPONSE num=1 session=711f1a39]
timestamp: 2026-08-27T08:56:00.129Z
model: claude-sonnet-5

Canary confirmed working on the prompt side. The `UserPromptSubmit` hook already wrote this session's log file:

- **File:** `.agent-logs/2026-08-27_08-55-42_711f1a39-1c29-4192-ba25-adf4ed4e9b0d.md`
- **Prompt captured:** verbatim, including the leading whitespace — `   CAPTURE TEST — 8x assignment, Haytham Saba`
- **Frontmatter:** regenerated correctly (`total_exchanges: 1`, model `claude-sonnet-5`, author `HaythamSaba`, `tool: claude-code`)

The `Stop` hook will append this reply as `[LOG_ENTRY type=RESPONSE num=1]` when the turn ends. Since this turn used tools (Read, Bash), that's also a live test of the "skip interim narration, keep only closing text" logic — this paragraph is the only trailing assistant text block, so it's what should land in the log.

To finish going green: check the file after this turn to confirm the response entry appended, then run one fresh second session (Canary B) and fill in sections 3–4 of `CAPTURE-TEST.md`.


[LOG_ENTRY type=PROMPT num=2 session=711f1a39]
timestamp: 2026-08-27T09:04:21.442Z
model: claude-sonnet-5

Both canaries confirmed independently:

Canary A: .agent-logs/2026-08-27_08-55-42_711f1a39-1c29-4192-ba25-adf4ed4e9b0d.md
Canary B: .agent-logs/2026-08-27_08-59-30_a550f69d-edd6-4845-94db-9dc4b5a79f33.md

Paste both raw entries into CAPTURE-TEST.md sections 3–4, flip the status header to green/confirmed, and commit everything (hook, settings, both log files, CAPTURE-TEST.md) with a clear commit message.
`````

### Canary B — second, fresh session

`````
---
session_id: a550f69d-edd6-4845-94db-9dc4b5a79f33
date: 2026-08-27
author: HaythamSaba
model: claude-sonnet-5
tool: claude-code
project: sideshift-rebuild
total_exchanges: 1
first_prompt_time: 2026-08-27T08:59:30.706Z
last_prompt_time: 2026-08-27T08:59:30.706Z
---

# Session Log - 2026-08-27

Session: `a550f69d` | Project: `sideshift-rebuild` | Author: `HaythamSaba`

---

[LOG_ENTRY type=PROMPT num=1 session=a550f69d]
timestamp: 2026-08-27T08:59:30.706Z
model: claude-sonnet-5

   CAPTURE TEST — 8x assignment, Haytham Saba


[LOG_ENTRY type=RESPONSE num=1 session=a550f69d]
timestamp: 2026-08-27T08:59:57.682Z
model: claude-sonnet-5

The capture hook is live and working. Here's the state:

**Prompt capture (`UserPromptSubmit`) — confirmed.** This session's prompt was written verbatim to a fresh log file:

```
.agent-logs/2026-08-27_08-59-30_a550f69d-edd6-4845-94db-9dc4b5a79f33.md
```

Frontmatter regenerated correctly (`total_exchanges: 1`, matching `first_prompt_time` / `last_prompt_time`, `model: claude-sonnet-5`, `author: HaythamSaba`, `tool: claude-code`).

**Response capture (`Stop`) — fires when this turn ends.** The hook will parse the transcript, locate this closing assistant text (skipping the `Read`/`Bash` tool calls I made above), and append it as `[LOG_ENTRY type=RESPONSE num=1]`. So this session exercises the tool-call-skipping path, not just the no-tools path.

**Wiring verified:**
- `.claude/settings.json` — both hooks registered, repo-scoped and committed.
- `.claude/hooks/capture.js` — Node, zero deps, never writes stdout, always exits 0 (can't block a turn).
- `.agent-logs/` — not in `.gitignore`; one file per session, stable filename across appends.

After this turn completes, check the log file above — it should have both a PROMPT and a RESPONSE entry with `total_exchanges: 1`. That's Canary A green. A second fresh session (Canary B) will confirm the new-file path independently, after which sections 3–4 of `CAPTURE-TEST.md` can be filled in.
`````

_(The Canary B session labelled its own run "Canary A" in the final line — a
self-reference slip in that session's narration. The file paths and session ids
are correct; it is the second, independent canary.)_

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
