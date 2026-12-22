---
title: "Tarang"
tagline: "Animate text in a terminal UI."
detail: "Some characters take up two terminal cells. If you overwrite half of one, the renderer clears the other half too."
tech: [Go, Bubble Tea]
image: ./image.png
imageAlt: "Tarang terminal showcase with a pixel-art title and a list of animation effects."
repo: https://github.com/vyrx-dev/tarang
live: https://vyrx-dev.github.io/tarang
video: true
highlights:
  - "38 built-in text animation effects"
  - "Works with Bubble Tea v2 or your own render loop"
  - "Zero allocations during playback"
  - "Customizable colors, gradients, timing, and easing"
order: 3
featured: true
status: completed
accent: text-terminal-aqua
---

## Half a character

A terminal animation might replace one letter at a time. That gets tricky when a single character spans two columns. What happens if the next frame writes a space over just the right side?

In [the frame buffer](https://github.com/vyrx-dev/tarang/blob/main/frame.go), I mark the first cell with a width of two and the next with a width of zero. That second cell belongs to its neighbour.

Writing over either cell clears the pair first. If only one column is left at the edge of a row, the renderer skips the wide character altogether.
