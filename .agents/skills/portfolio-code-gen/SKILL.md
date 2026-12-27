---
name: portfolio-code-gen
description: >-
  Use when generating, creating, updating, or reviewing code/styles in this portfolio.
  Formats the response to explain Target, Role, Public Hooks, Invariants, Fallbacks,
  and Scope Lock in plain language instead of just dumping code.
---

# Portfolio Code Generation & Review

When generating or modifying features/components/styles, include:
- Target: [file path, e.g. src/styles/navbar.css]
- Role: [single responsibility, e.g. layout + visual tokens only]
- Public Hooks: [selectors / classes / attributes / props]
- Invariants: [what must never break, e.g. height 64px, no horizontal scroll]
- Fallbacks: [empty/null/unsupported browser behavior]
- Scope Lock: [do NOT touch other files or unrelated rules]