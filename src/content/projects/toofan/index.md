---
title: "Toofan"
tagline: "A terminal typing test against your past self."
detail: "I save elapsed time and text length as you type. The ghost replays those points, including the pauses and backspaces."
tech: [Go]
image: ./image.png
imageAlt: "Toofan’s terminal dashboard showing personal bests, recent typing tests and an activity map."
repo: https://github.com/vyrx-dev/toofan
video: true
highlights:
  - "per-language lessons to practice typing specific syntax patterns"
  - "various time modes from quick 15s sprints to infinite sessions"
  - "detailed stats with last 10 results, personal bests, and a github-style activity heatmap to track consistency"
  - "11 color themes and easy backup/restore with simple keybindings"
  - "race against your own last 10 tests"
order: 1
featured: true
status: completed
accent: text-terminal-aqua
---

## Racing a ghost

An average speed tells you who won. It can't tell you when you got stuck on a word. For a race, I need to know where the other cursor was at each moment.

Toofan records a pair of numbers whenever the input changes: elapsed milliseconds and the length of the input. The length can go down as well as up. That small detail lets the ghost backspace.

During a replay, [the typing view](https://github.com/vyrx-dev/toofan/blob/master/internal/tui/typing.go) walks the points in order and stops at the first one in the future. Until the next point arrives, the ghost stays put. Even the awkward pauses are yours.
