# PromptCraft Academy

A free, open-source, 14-day course teaching prompt engineering with
28 production-grade reference prompts across support, finance, healthcare,
legal, and agentic apps. Includes a practice sandbox with an AI
**validation agent** that critiques your drafts (it never writes them for you).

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

## Deploying

The app is a TanStack Start (React + Vite) project. It runs on Node,
Cloudflare Workers, or any TanStack Start-compatible host. Set the
provider env vars above in your hosting dashboard.

## License

MIT — go make people better at prompting.