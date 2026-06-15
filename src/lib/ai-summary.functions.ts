import { createServerFn } from "@tanstack/react-start";
import { generateText, Output } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const RepoInput = z.object({
  name: z.string(),
  description: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  stars: z.number().optional(),
  topics: z.array(z.string()).optional(),
});

const Input = z.object({
  login: z.string(),
  name: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  topLanguages: z.array(z.string()).max(10),
  detectedFrameworks: z.array(z.string()).max(20),
  detectedTools: z.array(z.string()).max(20),
  repos: z.array(RepoInput).max(4),
});

const OutputSchema = z.object({
  professionalSummary: z.string().describe("3-sentence executive summary with developer archetype."),
  archetype: z.string().describe("Developer archetype label, e.g. 'Backend System Architect'."),
  skillsMatrix: z.object({
    languages: z.array(z.string()),
    frameworks: z.array(z.string()),
    tools: z.array(z.string()),
  }),
  categorizedRepos: z.array(z.object({
    name: z.string(),
    category: z.string().describe("e.g. Open Source Tooling, Full-Stack Applications, Experimental Prototypes"),
    valueProposition: z.string().describe("AI-paraphrased single sentence. Never copy the original description."),
  })).max(4),
});

export type AiSummary = z.infer<typeof OutputSchema>;

const SYSTEM = `You are an Elite Technical Recruiter and Career Coach. You evaluate engineers from their GitHub footprint and produce concise, recruiter-grade portfolio copy.

Rules:
- Output STRICT JSON matching the requested schema. No commentary.
- The professionalSummary MUST be exactly 3 sentences and explicitly name a developer archetype (e.g. "Backend System Architect", "Frontend Product Engineer", "Full-Stack Systems Architect", "ML / Data Engineer").
- For each repo, paraphrase the value proposition in your own words. NEVER copy the original description verbatim or near-verbatim. Lead with the user's impact, not the project's blurb.
- Keep tone confident, specific, and free of buzzword filler. No emojis. No marketing fluff.
- Skills must be deduplicated and grouped accurately. Do not invent technologies not implied by the inputs.`;

export const generateAiSummary = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<AiSummary> => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI Gateway not configured");

    const gateway = createLovableAiGatewayProvider(key);
    const prompt = `Developer GitHub data:\n${JSON.stringify(data, null, 2)}\n\nProduce the JSON object now.`;

    try {
      const { experimental_output } = await generateText({
        model: gateway("google/gemini-3-flash-preview"),
        system: SYSTEM,
        prompt,
        experimental_output: Output.object({ schema: OutputSchema }),
      });
      return experimental_output as AiSummary;
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      if (msg.includes("429")) throw new Error("AI gateway rate-limited. Please try again in a moment.");
      if (msg.includes("402")) throw new Error("AI credits exhausted for this workspace.");
      throw new Error(`AI generation failed: ${msg}`);
    }
  });