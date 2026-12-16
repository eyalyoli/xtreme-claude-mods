# mobile-mode

A Claude Code mod with two modes for when your attention is limited:

- **Mobile mode** (`/phone`): you're on your phone. Replies are short, fit a small screen, and read well through text-to-speech.
- **Tired mode** (`/tired`): you're at your desk but tired. Replies are dead simple and stick to one thread, and visuals are welcome.

Both modes keep Claude to one thing at a time. You can turn on either one or both.

## Install

1. Clone this repo, e.g. into `~/mods/xtreme-claude-mods`.
2. Add the mod's folder as a local marketplace and install:
   ```
   claude plugin marketplace add ~/mods/xtreme-claude-mods/mobile-mode
   claude plugin install mobile-mode@mobile-mode
   ```
3. Restart Claude Code.

To pick up changes to the files, run `/reload-plugins`.

## Commands

| Command | What it does |
|---|---|
| `/phone on` | Turns mobile mode on |
| `/phone off` | Turns it off |
| `/phone auto` | The default. Mobile mode is on only while a phone app is attached to the session |
| `/tired on` | Turns tired mode on |
| `/tired off` | Turns it off |
| `/phone` or `/tired` | Shows the current mode |

The status line shows `📱 mobile` and `😴 tired` while they are on. Both settings are saved across sessions.

## What both modes do

- **Short:** replies are 1–5 lines, with the answer first.
- **One thread at a time:** Claude finishes or parks the current topic before it opens another.
- **Ping-pong:** at most one question per message. When several decisions are pending, Claude raises the most important one and says how many remain ("1 of 3").
- **One item at a time:** no full plans or long lists of findings in one message. Claude gives the first item and offers the next.

Claude still does the full work with its tools. Only the replies are trimmed.

## Mobile mode adds

- **Screen-friendly:** no tables. Short bullets or `Label: value` lines instead, and no long code blocks, paths, URLs or wide text.
- **Speech-friendly:** plain sentences, no emoji or decorative symbols, no nested lists.

## Tired mode adds

- **Dead simple:** plain everyday words and no jargon. Claude explains a technical term in a few words where one can't be avoided, and says what a point means for you and what to do next.
- **Visuals welcome:** a small table, a simple diagram, or an artifact when a picture explains faster. When mobile mode is also on, its screen rules win.

## How it works

The rules are attached to each message you type, where only Claude reads them, and slash commands don't get them. They override other reply-format instructions, such as table rules in your CLAUDE.md. The mod doesn't change the system prompt, because some organization-managed plugins skip plugin hooks on it.
