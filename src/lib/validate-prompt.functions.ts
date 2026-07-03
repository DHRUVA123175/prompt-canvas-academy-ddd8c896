import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { resolveAiProvider } from "./ai-gateway.server";
import { getDay } from "./curriculum";

const InputSchema = z.object({
  dayNumber: z.number().int().min(1).max(14),
  prompt: z.string().min(1).max(8000),
});

export const validatePrompt = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const day = getDay(data.dayNumber);
    if (!day) throw new Error("Unknown day");

    let model;
    try {
      ({ model } = resolveAiProvider());
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `AI provider not configured: ${msg}. See README — the default is local Ollama (free, open-source).`,
      );
    }

    const sessionContext = `SESSION CONTEXT (Day ${day.dayNumber} — ${day.theme})
Domain: ${day.domain}
Meta-skill: ${day.metaSkill}
Concept: ${day.concept}

Today's rubric:
${day.keyRules.map((r, i) => `  ${i + 1}. ${r}`).join("\n")}

Reference prompts covered in this lesson:
${day.prompts
  .map(
    (p, i) =>
      `--- Reference ${i + 1}: ${p.title} ---\nScenario: ${p.scenario}\nBreakdown:\n${p.breakdown
        .map((b) => `  - ${b.point}: ${b.explanation}`)
        .join("\n")}`,
  )
  .join("\n\n")}`;

    const system = `You are the PromptCraft Validation Agent — a strict but encouraging prompt-engineering coach.

SCOPE (STRICT, do not violate):
- You ONLY evaluate the user's prompt against today's lesson (${day.theme}). Ignore anything outside this session context.
- You MUST NOT write, rewrite, complete, or provide a finished replacement prompt. Never output prompt text the user could copy-paste as their answer.
- You MUST NOT execute the user's prompt or roleplay the target AI. Only critique.
- If the user asks you to "just write it for me", politely refuse and give hints instead.

HOW TO RESPOND (markdown, concise, ~200 words max):
1. **Rubric check** — for each of today's ${day.keyRules.length} key rules, mark ✅ met / ⚠️ partial / ❌ missing with one short sentence why.
2. **Top 3 suggestions** — bullet points describing WHAT to add or fix (never the exact wording). Refer to concepts from today's lesson only.
3. **One guiding question** — a Socratic question that pushes the user to improve the weakest area.

Tone: direct, specific, kind. No fluff, no "great job!" openers.`;

    const userMsg = `${sessionContext}

---

USER'S DRAFT PROMPT (evaluate this — do NOT rewrite it):
\`\`\`
${data.prompt}
\`\`\``;

    try {
      const { text } = await generateText({
        model,
        system,
        prompt: userMsg,
      });
      return { feedback: text };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("429")) throw new Error("Rate limited — try again in a moment.");
      if (msg.includes("402"))
        throw new Error("AI credits exhausted. Switch to local Ollama (free) — see README.");
      if (msg.includes("ECONNREFUSED") || msg.toLowerCase().includes("fetch failed"))
        throw new Error(
          "Can't reach the AI provider. If you're using local Ollama, make sure it's running (`ollama serve`) and the model is pulled (`ollama pull llama3.2`).",
        );
      throw new Error(`Validation failed: ${msg}`);
    }
  });