import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateStepCopy } from "@/lib/openai";
import { z } from "zod";

const generateStepSchema = z.object({
  action: z.string(),
  selector: z.string(),
  selectorMeta: z.object({
    tagName: z.string(),
    text: z.string().optional(),
    ariaLabel: z.string().optional(),
    classes: z.array(z.string()),
    attributes: z.record(z.string()).optional(),
  }),
  pageUrl: z.string(),
  previousSteps: z.array(
    z.object({
      title: z.string(),
      action: z.string().optional(),
    })
  ),
});

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = generateStepSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { action, selectorMeta, pageUrl, previousSteps } = validation.data;

    const result = await generateStepCopy({
      action,
      selectorMeta: {
        tagName: selectorMeta.tagName,
        text: selectorMeta.text,
        ariaLabel: selectorMeta.ariaLabel,
        classes: selectorMeta.classes,
        attributes: selectorMeta.attributes || {},
      },
      pageUrl,
      previousSteps,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error generating step copy:", error);
    return NextResponse.json({ error: "Failed to generate copy" }, { status: 500 });
  }
}
