import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const trackEventSchema = z.object({
  guideId: z.string(),
  sessionId: z.string(),
  event: z.enum(["VIEW", "START", "STEP_VIEW", "COMPLETE", "DROP_OFF", "SKIP"]),
  stepOrder: z.number().optional(),
  metadata: z.object({}).passthrough().optional(),
});

const rateLimitMap = new Map<string, { count: number; timestamp: number }>();
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_WINDOW = 100;

function checkRateLimit(sessionId: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(sessionId);

  if (!record || now - record.timestamp > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(sessionId, { count: 1, timestamp: now });
    return true;
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = trackEventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { guideId, sessionId, event, stepOrder, metadata } = validation.data;

    if (!checkRateLimit(sessionId)) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const guide = await prisma.guide.findUnique({
      where: { id: guideId },
      select: { id: true, status: true },
    });

    if (!guide || guide.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Guide not found or not published" }, { status: 404 });
    }

    await prisma.analytics.create({
      data: {
        guideId,
        sessionId,
        event,
        stepOrder,
        metadata,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error tracking analytics:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
