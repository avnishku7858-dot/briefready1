# BriefReady — Project Brief Review

> Turn any pasted client request into an honest, editable project brief that separates **Confirmed** requirements from **Unclear** wording and **Missing** decisions — without inventing assumptions.

## 1. The Problem

Freelancers, designers, and small product teams regularly receive project requests via WhatsApp, Slack, or short emails such as:

> *“Build a modern website quickly”*

That single sentence omits page count, required features, content ownership, target audience, budget, deadline, approver, and definition of done. Guessing those details leads to misaligned expectations, scope creep, and costly rework.

## 2. The Solution

**BriefReady** is a fast, privacy-first, browser-side review workspace:

1. **Paste one raw request** (or click a sample scenario).
2. **Keep the original wording visible verbatim** alongside the review, with interactive phrase highlights (`Confirmed` in emerald, `Unclear / vague` in amber).
3. **Inspect Findings** across 8 core brief pillars (*Deliverables, Features, Audience & Goal, Content & Assets, Timeline, Budget & Constraints, Roles & Ownership, Definition of Done*) — every `Confirmed` and `Unclear` finding carries an exact character-verified quote citation.
4. **Edit the Draft Brief** — populated strictly with confirmed details; unresolved fields explicitly read **`To be confirmed`**.
5. **Track the Checklist** — split into *Confirmed Deliverables* and *Pre-Start Clarification Gates*.
6. **Send Prioritised Client Questions** — short, ranked (`P1`, `P2`, `P3`) questions ready to copy in **Email**, **Slack**, or **Formal** tone.

## 3. Architecture & Key Technical Decisions

```
src/
├── types.ts                      # Core domain model & pillar metadata
├── engine/
│   ├── vagueTerms.ts             # Curated subjective/open-ended wording dictionary
│   ├── extractors.ts             # Explicit fact extractors + uncertainty/negation guard
│   ├── analyzer.ts               # Span resolver, readiness scorer, brief/checklist/question builders
│   ├── formatters.ts             # Markdown, Plain Text, .md download & tone-aware client messages
│   ├── samples.ts                # 4 realistic test scenarios (including exact prompt example)
│   └── __tests__/analyzer.test.ts# Automated unit tests for grounding & anti-hallucination guarantees
└── components/
    ├── Header.tsx                # Brand bar, sample switcher, info modal & full export
    ├── InputComposer.tsx         # Focused paste composer + one-click sample cards
    ├── ReadinessBar.tsx          # 0–100 readiness meter + clickable status filter pills
    ├── OriginalRequestPane.tsx   # Sticky verbatim request quote with bidirectional highlight links
    ├── FindingsTab.tsx           # Filterable scope audit with inline human-in-the-loop editing
    ├── DraftBriefTab.tsx         # Editable brief strictly marking unresolved sections "To be confirmed"
    ├── ChecklistTab.tsx          # Confirmed deliverables & pre-start gates checklist
    ├── QuestionsTab.tsx          # Reorderable P1/P2/P3 client questions + message preview
    └── InfoModal.tsx             # Transparent rules, privacy, limitations & open disclosure
```

### Three Core Design Improvements
1. **Strict Verbatim Grounding & Uncertainty Guards**: Every `Confirmed` and `Unclear` item must store exact source offsets (`originalText.slice(start, end) === quote`). Explicit negation/uncertainty phrasing (e.g., *"still need to figure out who will write the copy"*) prevents false confirmations.
2. **Bidirectional Citation Highlighting & Human-in-the-Loop Controls**: Clicking any highlight in the quoted request scrolls to and pulses the corresponding finding on the right (and vice versa). Users can manually reclassify any item's status, edit text, or add manual findings, live-recomputing readiness score, brief sections, checklist, and questions.
3. **Zero-Backend Privacy-First Architecture**: 100% deterministic client-side TypeScript engine — no API keys, no server storage, instant sub-5ms analysis, and `localStorage` draft persistence.

## 4. Tech Stack & External Libraries

| Layer | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript 5 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 (`Plus Jakarta Sans`, `Newsreader`, `JetBrains Mono` with system fallbacks) |
| Icons | `lucide-react` |
| Testing | Vitest 3 |
| Persistence | Browser `localStorage` (local to current tab/device only) |

No external backend APIs, databases, AI model endpoints, or tracking scripts are used at runtime.

## 5. Privacy, Security & Accessibility

- **Privacy**: Client messages often contain sensitive business details, pricing, or unreleased plans. Because analysis runs entirely inside the browser, nothing ever leaves the user's machine.
- **Security**: All text is rendered safely via React JSX (no `dangerouslySetInnerHTML`), preventing XSS from pasted email/HTML content.
- **Accessibility**: Semantic landmarks (`<header>`, `<main>`, `<aside>`, `<footer>`), ARIA roles (`tablist`, `tab`, `tabpanel`, `dialog`, `progressbar`, `status`), keyboard-accessible citation highlights (`Enter`/`Space`), Escape-to-close modal, high-contrast WCAG-conscious semantic palette, and visible focus rings.

## 6. Known Limitations & Realistic Roadmap

### Current Limitations
- Deterministic rules work best for English requests and common project-scoping phrasing (web, product, design, marketing, software).
- Unusual idioms, sarcastic notes, or implied context from earlier messages cannot be inferred (by design, to avoid guessing).
- Single-request scope review; multi-message thread diffing is not yet built.

### Future Roadmap
- **Phase 2**: Local diff view comparing the original request against a follow-up client reply to auto-resolve `To be confirmed` fields.
- **Phase 3**: Domain presets (Software Engineering, Brand Design, Video Production, Event Planning) with tailored pillars and vague-word dictionaries.
- **Phase 4**: Optional, strictly opt-in local LLM assist (e.g., WebGPU) constrained by the same verbatim citation validator.

## 7. Local Development & Testing

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run Vitest unit tests
npm run build    # Type-check and build production bundle
```

## 8. Integrity & Tool Disclosure

- Built with open-source packages listed in `package.json` under their respective licences (MIT/ISC).
- Significant AI assistance was used during scaffolding, UI implementation, rule curation, and automated test authoring. Every component and rule is inspectable directly in this repository.
