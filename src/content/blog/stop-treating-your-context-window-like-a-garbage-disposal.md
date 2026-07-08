---
title: Stop treating your context window like a garbage disposal
date: 2026-02-04
tags: [ai, mcp, software-engineering]
readTime: 5 min
excerpt: my weekly MCP cost dropped 75%. one architectural decision made the difference.
mediumUrl: https://medium.com/@amitwt/stop-treating-your-context-window-like-a-garbage-disposal-999171771878
---

![context window](/blog/context-window.webp)

Using lazy loading and semantic priority dropped my weekly MCP bill from 4000Rs (~$47) to around 1000Rs (~$12). Same personal agent, same capabilities, just far fewer wasted tokens.

If you're building MCP agents for side projects and haven't implemented this yet, you're probably burning your student budget for no reason.

## the fix

**Lazy Loading:** Don't dump all your tools into context upfront. Load them only when they are actually needed. I had 23 tools in my personal research agent, but most tasks only used 3 or 4. Still the model was forced to read all 23 tool descriptions every conversation, which was just wasted context.

```python
on_conversation_start:
  tools = []  # nothing loaded

on_user_intent("search"):
  tools += [brave_search, scraper]

on_user_intent("files"):
  tools += [reader, writer]
```

**Semantic Priority:** Stop using FIFO for context management. Old doesn't mean unimportant. Score each context item instead.

Example:
- Your original research question should always stay.
- A random tool output can be compressed or dropped when space gets tight.

```yaml
context_priority:
  system_prompt: 1.0 (never drop)
  user_request: 0.9 (rarely drop)
  tool_output: 0.4 (compress hard)
  intermediate_reasoning: 0.2 (summarize)
```

When context fills up, drop low-priority items first. Not the oldest items.

## where the tokens actually go

A big chunk of the token budget gets used up before the model even starts. Search results return tiles, snippets, URLs, metadata, timestamps, JSON data for a simple query. Search results and tool outputs dump a lot of extra context, and since context isn't free storage, it adds up fast.

## why these patterns work

Lazy loading works because most conversations are predictable. If the user says "find me papers on X," you only need search-related tools. If they say "update my notes file," you only need the file tools. There's no reason to load 20+ tool descriptions upfront when only 2 or 3 will ever be used.

Semantic priority works because simple FIFO ordering is terrible for research-style agents. Not all messages matter equally. "I need this for my XYZ project" early in the conversation is far more important than a random tool output from much later. When context gets tight, you should keep high-signal messages and compress or drop low-value ones.

## the compression layer

Every tool output gets summarized before it goes back into context. If a search returns 10 results, I keep maybe the top 3 titles, 3 URLs, and a short sentence of insight. The full results are stored locally if needed later. The model doesn't need all the noise.

## the result

$47 to $12 per week. 75% cost cut. Same agent, fewer tokens.

That's it.
