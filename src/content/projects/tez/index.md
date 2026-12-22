---
title: "Tez"
tagline: "A typing game with a stretchy blob."
detail: "I separated the motion maths from Raylib so I can test how the blob moves at different frame rates without opening a window."
tech: [Go, Raylib]
image: ./image.png
imageAlt: "A pink blob stretching between words in Tez."
repo: https://github.com/vyrx-dev/tez
video: true
highlights:
  - "stretchy two-point blob that pulls apart as you race through words"
  - "framerate-independent exponential easing so it feels the same on every monitor"
  - "blob maths unit-tested without raylib or a window"
  - "audio embedded in the binary, plus prebuilt binaries, an aur package and a nix flake"
order: 2
featured: true
status: completed
accent: text-terminal-yellow
---

## Keeping the blob in sync

Type a word and the blob chases it. The head moves first. The tail takes a moment to catch up.

Moving a fixed fraction of the remaining distance on every frame would give fast monitors a faster blob. Instead, I calculate that fraction from the time since the last frame using exponential easing.

The movement code only needs numbers. [The Go tests](https://github.com/vyrx-dev/tez/blob/main/logic_test.go) run the same one-second chase at 30, 60 and 144 frames per second and compare where the blob ends up. No window or graphics context required.
