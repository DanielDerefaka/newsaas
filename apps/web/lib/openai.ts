import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface StepContext {
  action: string;
  selectorMeta: {
    tagName: string;
    text?: string;
    ariaLabel?: string;
    classes: string[];
    attributes: Record<string, string>;
  };
  pageUrl: string;
  previousSteps: { title: string }[];
}

export async function generateStepCopy(context: StepContext) {
  const prompt = `You are writing microcopy for an interactive product onboarding guide.

Context:
- Page URL: ${context.pageUrl}
- User action: ${context.action}
- Element: ${context.selectorMeta.tagName}
- Element text: ${context.selectorMeta.text || "N/A"}
- Aria label: ${context.selectorMeta.ariaLabel || "N/A"}
- Classes: ${context.selectorMeta.classes.join(", ")}
- Previous steps: ${context.previousSteps.map((s) => s.title).join(" → ") || "None"}

Generate a title (action instruction, max 8 words) and description (benefit/context, max 20 words).
Be concise, friendly, and action-oriented. Don't be generic.

Respond in JSON:
{ "title": "...", "description": "..." }`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    max_tokens: 100,
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content!);
}
