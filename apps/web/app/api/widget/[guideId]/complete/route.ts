import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";

export async function POST(request: Request, { params }: { params: Promise<{ guideId: string }> }) {
  try {
    const { guideId } = await params;

    let sessionId: string;
    try {
      const body = await request.json();
      sessionId = body.sessionId || randomUUID();
    } catch {
      sessionId = randomUUID();
    }

    // Record the completion in analytics
    await prisma.analytics.create({
      data: {
        guideId,
        sessionId,
        event: "COMPLETE",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error recording completion:", error);
    return NextResponse.json({ error: "Failed to record completion" }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
