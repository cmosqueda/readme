---
title: "herdr-always-open"
category: "Workflow Integration"
role: "Product Owner & Developer"
status: "Completed"
description: "I built a tiny background daemon in Go that allows agent sessions to survive in Herdr desktop after a shutdown. This reduces my mental overhead trying to remember all the agent sessions I ran in multiple panes before the last shutdown."
tools:
  - "Go"
  - "Powershell"
  - "Herdr"
workflow:
  - "Agentic Development"
details:
  - label: "Tool"
    value: "Herdr desktop"
order: 0
draft: false
---

# herdr-always-open: bringing my agent sessions back after a shutdown

I've tried a bunch of ADE tools, multiplexers, terminals, and other stuff to help with my dev workflow, but **Herdr desktop really had me in a chokehold** because of how simple and lightweight it is. It's basically just terminals you can use for agentic coding. It doesn't hand you everything the way VSCode or Orca does, so you configure and customize it yourself. The community even has "Recipes" that anyone can contribute to.

## The Problem: My Sessions Didn't Survive a Shutdown

Plain Herdr desktop keeps your panes after a shutdown, including how many you had open in each project. But the programs inside them stop, so your agent sessions don't come back on their own.

I mostly use Claude, and yes, there's `claude --resume`. But I still had to remember **which session belonged to which pane**. That's mental overhead I didn't want every time I turned my machine on.

## Introducing herdr-always-open

So I built [herdr-always-open](https://github.com/rocketpuncher1000/herdr-always-open), a tiny background daemon that brings your agent sessions back after a shutdown. I started it in PowerShell, then rewrote it in Go to make it lighter.

1. While you work, it notes what each pane is running and in which folder.
2. After a reboot, Herdr brings the panes back as fresh shells.
3. The daemon types the resume command into the right pane for you.

- **Exact Claude sessions:** each pane gets `claude --resume` with its own session id.
- **More agents and dev servers:** Codex, OpenCode and Antigravity matching is best effort, and only allow-listed commands like `npm run dev` are restarted.
- **Careful by design:** it never replays a prompt, and it leaves a pane alone if something is already running there.

## What Makes Mine Different

I'm not the first to tackle this, and I credit two related projects in my README. The main difference is that **mine needs no hooks**: it reads what herdr-core already records. It also restarts allow-listed dev servers, which neither of their READMEs mentions doing.

|  | herdr-always-open (mine) | [herdr-agent-resume](https://github.com/mikhailsal/herdr-agent-resume) | [herdr-claude-resume](https://github.com/syntaxerror00100/herdr-claude-resume) |
| --- | --- | --- | --- |
| Platform | Windows (Go); a separate Linux version I haven't tested | Linux; macOS untried on a real Mac | Windows 10/11 |
| Agents | Claude, Codex, OpenCode, Antigravity | Claude, Codex, Cursor, Antigravity | Claude |
| How it captures | Background daemon that polls | Agent hooks sending OSC 7577 reports | Claude hooks and a PowerShell profile |
| Dev servers | Yes, allow-listed | Not mentioned | Not restored |

**Where theirs may suit you better:** herdr-agent-resume covers Cursor and runs on Linux. herdr-claude-resume runs no polling daemon, and by default it drops the skip-permissions flags on resume, while mine keeps them.

If you'd rather not use a daemon at all, try theirs. Credit where it's due.

## How to Try It

On Windows 10 or 11 you need the Herdr desktop app, Git and Go 1.27 or newer. No admin rights needed.

```powershell
git clone https://github.com/rocketpuncher1000/herdr-always-open
cd herdr-always-open
powershell -ExecutionPolicy Bypass -File go\install.ps1
```

Don't want to install Go? The original PowerShell version still works with `scripts\install.ps1`, but only for Claude, Codex and dev servers.

## FAQs

- **Is it heavy?** On my machine the Go version used about 19 MB of private memory (the PowerShell one used about 67 MB) and under 0.5% of one CPU core, not counting the short `hc` calls it makes.
- **Does it open Herdr for me?** Only if you set "start\_app": true in `config.json`. Otherwise it waits until you open Herdr.
- **What has been tested?** Windows works, including a real reboot. My Claude and Antigravity sessions came back; Codex resumed too, but waited at its own update prompt. OpenCode hasn't been tried live.
- **Linux?** There's a version in the `linux` folder, but I haven't tested it yet.

## Come Contribute

This is my small contribution to the Herdr community. If you try it, especially on Linux or with OpenCode, tell me what breaks or send a PR.
