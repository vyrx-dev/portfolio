---
title: "Bulk-rename"
tagline: "a cli command to rename many files at once"
tech: [Go, Cobra]
image: ./image.png
imageAlt: "Bulk-rename terminal session showing a dry run that renames IMG_ files to trip- files."
repo: https://github.com/vyrx-dev/bulk-rename
category: tools
highlights:
  - "orders swaps and chains so no file is overwritten mid-run"
  - "reads src/dest pairs from stdin, so it composes with fzf, find, or any tool"
  - "rename in $EDITOR or through a command like sed"
  - "every move is still a real mv(1) call, so all mv flags work"
order: 7
featured: false
status: completed
accent: text-terminal-orange
---
