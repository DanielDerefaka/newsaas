import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { generateStepCopy } from "@/lib/openai";

const createStepSchema = z.object({
  selector: z.string().min(1),
  selectorMeta: z.object({
    tagName: z.string(),
    id: z.string().optional(),
    classes: z.array(z.string()),
    text: z.string().optional(),
    xpath: z.string().optional(),
    ariaLabel: z.string().optional(),
    dataTestId: z.string().optional(),
    attributes: z.record(z.string()).optional(),
  }),
  action: z.enum(["CLICK", "INPUT", "NAVIGATE", "SCROLL", "HOVER"]),
  pageUrl: z.string().min(1),
  position: z
    .object({
      top: z.number(),
      left: z.number(),
      width: z.number(),
      height: z.number(),
    })
    .optional(),
  screenshotBase64: z.string().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: guideId } = await params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const guide = await prisma.guide.findFirst({
      where: {
        id: guideId,
        userId: user.id,
      },
      include: {
        steps: {
          orderBy: { order: "desc" },
          take: 5,
          select: { title: true, action: true },
        },
      },
    });

    if (!guide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    if (guide.status !== "RECORDING") {
      console.log("Guide status check failed:", { guideId, status: guide.status });
      return NextResponse.json({ error: "Guide is not in recording mode", status: guide.status }, { status: 400 });
    }

    const body = await request.json();
    console.log("Step request body:", JSON.stringify(body, null, 2));
    const validation = createStepSchema.safeParse(body);

    if (!validation.success) {
      console.log("Validation failed:", validation.error.flatten());
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { selector, selectorMeta, action, pageUrl, position, screenshotBase64 } = validation.data;

    const stepCount = await prisma.step.count({
      where: { guideId },
    });

    let title = `Step ${stepCount + 1}`;
    let description: string | undefined;

    try {
      const aiCopy = await generateStepCopy({
        action,
        selectorMeta: {
          tagName: selectorMeta.tagName,
          text: selectorMeta.text,
          ariaLabel: selectorMeta.ariaLabel,
          classes: selectorMeta.classes,
          attributes: selectorMeta.attributes || {},
        },
        pageUrl,
        previousSteps: guide.steps.reverse().map((s) => ({ title: s.title })),
      });
      title = aiCopy.title;
      description = aiCopy.description;
    } catch (error) {
      console.error("AI generation failed, using default:", error);
    }

    const step = await prisma.step.create({
      data: {
        guideId,
        order: stepCount,
        selector,
        selectorMeta,
        action,
        title,
        description,
        pageUrl,
        position,
        screenshotUrl: screenshotBase64 ? `data:image/png;base64,${screenshotBase64}` : undefined,
      },
    });

    return NextResponse.json(
      {
        id: step.id,
        order: step.order,
        title: step.title,
        description: step.description,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating step:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
