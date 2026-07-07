# PromptCraft Academy

> **Write AI prompts like a senior engineer.** A free, open-source, 14-day
> course with 28 production-grade reference prompts and an AI validation
> agent that critiques your drafts — it *never* writes them for you.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![Stack](https://img.shields.io/badge/stack-TanStack%20Start%20%2B%20Vite%20%2B%20React%2019-8b5cf6)
![AI](https://img.shields.io/badge/AI-Ollama%20%7C%20OpenAI--compatible%20%7C%20Lovable-orange)

![Landing page](./public/screenshots/home.png)

---

## Why this exists

Most "prompt engineering" content is vibes. Real production prompts survive
the *second* user — they specify roles, output shapes, refusals, failure
modes, and edge cases. PromptCraft Academy teaches those constraints the
way engineers learn any other skill: one technique a day, applied to two
prompts pulled from real domains (support, finance, healthcare, legal,
agents, and Bolt/Lovable app-generation).

You don't just read the prompts — you rewrite them in a sandbox and get
scoped, rubric-based feedback from a local AI agent.

## Features

- 📚 **14-day structured curriculum** — foundations week, then mastery week.
- 🧠 **28 reference prompts** across support, finance, healthcare, legal,
  agents, and Bolt/Lovable app specs.
- ✍️ **Practice sandbox** with per-day rubrics, variable detection, and a
  local prompt library (saved to your browser).
- 🤖 **Validation agent** — critiques your draft against the day's rubric.
  Suggests, questions, and pushes back. Never writes the prompt for you.
  Scoped per lesson so context never leaks between days.
- 💾 **Progress persists locally** (zustand + localStorage) — survives
  restarts, no account needed.
- 🔒 **Runs 100% offline** with Ollama. No API keys, no telemetry, no cloud.
- ⚡ **Zero-config**: `bun install && bun run dev`.

## Screenshots

| Curriculum overview | Day view |
| :---: | :---: |
| ![Curriculum](./public/screenshots/course.png) | ![Day 1](./public/screenshots/day1.png) |

| Practice sandbox with validation agent | Progress dashboard |
| :---: | :---: |
| ![Practice](./public/screenshots/practice.png) | ![Dashboard](./public/screenshots/dashboard.png) |

## Quick start

```bash
bun install
bun run dev
```

Open http://localhost:8080.

## AI validation agent — pick your provider

The Practice page's **Get AI feedback** button calls an AI model. You have
three options, all wired through the same OpenAI-compatible interface.

### 1. Local Ollama (default, 100% free, no API keys) ⭐

```bash
# install: https://ollama.com/download
ollama pull llama3.2      # or qwen2.5, mistral, phi3, etc.
ollama serve              # usually auto-starts
```

That's it — no env vars needed. The app defaults to
`http://localhost:11434` with model `llama3.2`.

To use a different local model:

```bash
# .env
OLLAMA_MODEL=qwen2.5:7b
```

### 2. Any OpenAI-compatible API

Works with LM Studio, vLLM, Groq, OpenRouter, Together, DeepSeek, OpenAI…

```bash
# .env
AI_PROVIDER=openai-compatible
OPENAI_BASE_URL=https://api.groq.com/openai/v1
OPENAI_API_KEY=gsk_...
OPENAI_MODEL=llama-3.3-70b-versatile
```

### 3. Hosted Lovable AI Gateway

Only available when running inside Lovable — `LOVABLE_API_KEY` is
auto-provisioned.

See [`.env.example`](./.env.example) for the full list.

## How the validation agent works

The **Practice** page for every lesson has a `Get AI feedback` button.
When you click it:

1. Your draft, the day's title, and the day's **rubric** are sent to the
   configured model.
2. The system prompt locks the model into *reviewer mode*: it can suggest,
   ask questions, and point out gaps — but it is explicitly forbidden from
   rewriting your prompt.
3. Only the current day's context is included. Nothing from other lessons
   leaks in, so feedback stays focused on the technique you're learning.

That's the entire agent. It's ~150 lines in
[`src/lib/validate-prompt.functions.ts`](./src/lib/validate-prompt.functions.ts)
and [`src/lib/ai-gateway.server.ts`](./src/lib/ai-gateway.server.ts) — read it,
fork it, adapt it.

## Project structure

```text
src/
├── routes/                # TanStack Start file-based routes
│   ├── index.tsx          # landing page
│   ├── course.*.tsx       # curriculum, day, and practice pages
│   ├── dashboard.tsx      # progress + saved prompts
│   └── certificate.tsx    # completion certificate
├── lib/
│   ├── curriculum.ts      # all 14 days + 28 prompts (single source of truth)
│   ├── progress-store.ts  # zustand + localStorage
│   ├── ai-gateway.server.ts       # provider resolver (Ollama/OpenAI/Lovable)
│   └── validate-prompt.functions.ts   # server fn called by the sandbox
└── components/            # header, cards, prompt blocks, orbs
```

## Roadmap

PromptCraft Academy is meant to grow with the community. Planned:

### Near term
- [ ] **Export / import progress** (JSON) so learners can back up state
      across browsers and machines.
- [ ] **Prompt diff view** in the sandbox — see exactly what the agent
      would change, without letting it apply the change.
- [ ] **Copy-to-clipboard** for every reference prompt.
- [ ] **Keyboard shortcuts** for navigating days and running feedback.
- [ ] **Dark / light theme toggle** (currently dark-only).

### Mid term
- [ ] **Week 3 & 4 electives** — evaluation prompts, red-teaming prompts,
      structured extraction, and multi-model routing.
- [ ] **Community prompt gallery** — submit your best rewrites via PR and
      have them appear as alternate references.
- [ ] **Rubric-based scoring** — the agent emits a numeric score per
      rubric bullet, feeding into the dashboard.
- [ ] **Multi-language content** (starting with Hindi, Spanish, Mandarin).

### Long term
- [ ] **Team mode** — self-hosted deployment where a team shares a curriculum,
      progress board, and a private prompt library.
- [ ] **Agent evals** — ship prompts against a small offline eval set and
      score before/after edits.
- [ ] **CLI companion** — practice from your terminal and pipe drafts into
      the validator.

Have an idea? [Open an issue](../../issues) or a PR — this is community-run.

## Contributing

Contributions are very welcome. Good first PRs:

- Fix typos or clarify a rubric in [`src/lib/curriculum.ts`](./src/lib/curriculum.ts).
- Add an alternate reference prompt for a domain you know deeply.
- Improve accessibility, keyboard nav, or mobile layout.
- Add a provider preset to [`src/lib/ai-gateway.server.ts`](./src/lib/ai-gateway.server.ts).

Please keep PRs small and focused. Run `bun run dev` before you push.

## Tech stack

- **[TanStack Start](https://tanstack.com/start)** (React 19 + Vite 7) —
  full-stack framework with server functions.
- **[Tailwind CSS v4](https://tailwindcss.com/)** — styling via CSS variables.
- **[shadcn/ui](https://ui.shadcn.com/)** — component primitives.
- **[zustand](https://github.com/pmndrs/zustand)** — client state + persistence.
- **[Ollama](https://ollama.com/)** / any OpenAI-compatible API — the model layer.

## License

MIT — go make people better at prompting.

## Deploying

The app is a TanStack Start (React + Vite) project. It runs on Node,
Cloudflare Workers, or any TanStack Start-compatible host. Set the
provider env vars above in your hosting dashboard.

## License

MIT — go make people better at prompting.