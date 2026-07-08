---
title: I tried neovim for 2 years as a college student
date: 2026-07-09
tags: [neovim, productivity, linux]
readTime: 8 min
excerpt: two years with neovim during college. here's what that actually looked like.
---

![my neovim setup](/blog/neovim-1.webp)

Before you close this tab thinking it's another "I switched to neovim and now I'm 10x productive" post, relax. I'm not here to convert you. I'm a college student who was bored of VSCode, tried neovim, broke everything multiple times, and somehow ended up staying. This is that story.

Also, before the comments come in: yes, I know it's a text editor, not an IDE. I'm not going to fight you on that. Call it whatever makes you happy. I'm just going to talk about what happened when I used it.

## the "why would you do this" phase

VSCode was getting slow. Not unusably slow, but that kind of slow where you open a flutter project and go make chai while it loads. I kept seeing clips of devs flying through code without touching the mouse and thought "that looks fun." That's it. That was the entire reason. No productivity thesis, no grand philosophy.

The first week was genuinely awful. I couldn't select text, couldn't save, accidentally entered insert mode 47 times, and rage-quit to VSCode at least once a day. I distinctly remember spending 15 minutes trying to figure out how to close a split. The answer was `:q`. The same command I'd been using to quit. I wanted to throw my laptop out the window.

But here's the thing about being a college student: you have time you shouldn't have. Between classes and pretending to study, I had hours to burn. So I kept at it. By week two I could actually edit files. By week three, motions started feeling automatic. `ciw` to change a word, `dd` to kill a line, `yap` to yank a paragraph. My fingers just... knew. The moment I opened VSCode for a group project and instinctively pressed `Esc` then typed `:w` to save, I knew my brain had been rewired. There was no going back.

## lazyvim was a great starting point (but I outgrew it)

I started with LazyVim because everyone and their dog recommends it as a starting point. And honestly, it's brilliant for beginners. You get LSP, completion, telescope, treesitter, a file explorer, and like 50 other things working out of the box. It felt like VSCode but faster and cooler.

![my lazyvim setup](/blog/neovim-2.png)

I used it for about a year. A full year. And for most of that time, it was perfect. But slowly I started hitting walls. I wanted to change how a keybind worked and had to dig through three layers of abstraction to find where the config actually lived. When something broke after an update, I had no idea what changed because I didn't write most of the config. It was like living in someone else's house. Everything works but you can't rearrange the furniture without accidentally breaking a pipe in the wall.

So after about a year of lazyvim, I did the thing every neovim user eventually does: I rewrote my entire config from scratch. Took a weekend, a lot of `:checkhealth`, and an unreasonable amount of scrolling through plugin READMEs. But now every single line in my config is something I deliberately chose and understand. Nothing in there is magic I can't explain. If it breaks, I know exactly where to look. That shift from "it works and I don't know why" to "it works and I know exactly why" is genuinely one of the best feelings in programming.

## the plugins I actually use (and the ones I didn't pick)

Here's where I'll probably lose some people. I don't use telescope. I know, I know. Everyone uses telescope. It's the default fuzzy finder in basically every neovim starter config. But I went with **fzf-lua** instead and I haven't looked back.

![fzf-lua in action](/blog/neovim-3.png)

Why? It's fast. Like, noticeably fast. It uses native fzf under the hood, which is a C program that's been optimized for decades. Telescope is great and I have nothing against it, but fzf-lua just feels snappier to me, especially in larger projects. Plus, fewer dependencies. I don't need plenary.nvim, I don't need telescope-fzf-native. Just fzf-lua and web-devicons. Done. My `;r` does live grep, `<leader><leader>` opens files, `;a` switches buffers, and `;c` lets me preview and switch colorschemes instantly. That's 90% of what I need from a fuzzy finder.

I also lean heavily on **mini.nvim** plugins. echasnovski's mini ecosystem is one of the most underrated things in the neovim world. I use `mini.ai` for extended text objects, `mini.surround` for quick surround editing (`sa` to add, `sd` to delete, `sr` to replace), `mini.pairs` for auto-pairing, `mini.notify` for notifications, and `mini.icons` for file icons. The beauty of mini plugins is they're all lightweight, focused, and you can bundle them into a single file in your config. No bloat, no surprises.

For navigation I use **flash.nvim** (bound to `zn`) which is basically "teleport your cursor anywhere on screen in two keystrokes." I've also got my own plugin **[sloat](https://github.com/vyrx-dev/sloat)** for toggleable floating and bottom terminals that persist across buffers. Yes, I wrote a neovim plugin and use it in my own config. Does it work exactly how I want it to? Absolutely.

Other stuff in my setup: **lazygit** integration for git (because git in the terminal is already good but lazygit makes it much better), **gitsigns** for inline blame and hunk navigation, **zen-mode** for when I need to actually focus, **which-key** for when I forget my own keybinds (happens more than I'd like to admit), **treesitter** for syntax highlighting that actually understands code structure, and **alpha-nvim** for a dashboard that looks cool when I open neovim in front of people.

## the theme situation

I'm a gruvbox guy. Specifically **gruvbox-material** with the hard background. The material palette is just warmer and easier on the eyes than vanilla gruvbox. It's been my default for a while and I keep coming back to it no matter how many times I try something else.

But I also keep a bunch of other themes installed because I'm a sucker for good colorschemes and I like switching things up: **solarized-osaka** (currently my active default, craftzdog made something beautiful), **tokyonight** (night variant), **kanagawa**, **rose-pine**, **vague.nvim** (marked as my fav theme in the config comments, and yeah it is), and **black-metal-theme** for when I want to share my setups on reddit or maybe write markdown files but only when there is blur enabled in the compositor (yes on niri I have blur enabled but not on sway) .

Here's something I never expected to say: I use a light theme during the day. Someone on reddit said it's actually better for your eyes to use lighter themes in daylight and darker themes at night. I thought it was a joke. Tried **kanagawa lotus** (the light variant) for a week during daytime and... yeah, it's genuinely better. My eyes feel less strained. I still switch to dark mode the second the sun goes down, but I'm a daylight-light-theme convert now. Don't tell anyone.

## you don't have to use neovim (seriously)

Look, I'm not one of those people who thinks everyone should use neovim. There are so many genuinely wonderful editors out there right now. **Zed** is really fast and the multiplayer editing is cool. **Helix** has arguably more intuitive motions than vim (select-then-act vs act-then-select, it actually makes a lot of sense). JetBrains IDEs are incredibly powerful if you're doing Java/Kotlin/heavy framework stuff. And I hate to say this, but... **Emacs** is also a legitimate option. There, I said it. It physically hurt to type that but it's true :)

What I **will** strongly recommend regardless of your editor is: learn **vim motions**. Most major editors support them now. VSCode has a vim extension, JetBrains has IdeaVim, even Zed has vim mode. Once your fingers learn `hjkl`, `ciw`, `dd`, `%`, and visual block mode, you're faster in _any_ editor. It's the most transferable skill in the editor world. Helix motions are also great and more intuitive in some ways, but they're still missing support in some popular IDEs, so vim motions are the safer bet for now.

## how to actually make your own config

If you're considering it, here's the honest path that worked for me:

Start with someone else's config. LazyVim, NvChad, AstroNvim, whatever catches your eye. Use it daily for a while. Actually learn what every part does. Don't just install it and move on, spend a weekend reading through the config files and understanding why each plugin is there.

Then start eliminating. Go through your plugin list and ask "do I actually use this?" For every plugin you can't justify, remove it. My plugin count went from 50+ on lazyvim to around 21 custom files. That's not a flex, it's just what happens when you only keep things you genuinely need.

Then slowly start replacing. If a plugin does 10 things and you only use 2, find something lighter. That's how I ended up with mini plugins instead of heavier alternatives, and fzf-lua instead of telescope.

And then one day you look at your config and realize every single line is something you wrote, you understand, and you chose. And that's when you can finally say "I use neovim btw" with a straight face. And yes, I wrote it from scratch. Ha.
