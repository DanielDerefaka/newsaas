import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ guideId: string }> }) {
  try {
    const { guideId } = await params;

    const guide = await prisma.guide.findUnique({
      where: { id: guideId },
      select: {
        id: true,
        name: true,
        theme: true,
        status: true,
        steps: {
          orderBy: { order: "asc" },
          select: {
            order: true,
            selector: true,
            selectorMeta: true,
            title: true,
            description: true,
            action: true,
            position: true,
          },
        },
        user: {
          select: {
            plan: true,
          },
        },
      },
    });

    if (!guide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    if (guide.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Guide is not published" }, { status: 403 });
    }

    const response = {
      id: guide.id,
      name: guide.name,
      theme: guide.theme,
      showWatermark: guide.user.plan === "FREE",
      steps: guide.steps.map((step) => ({
        order: step.order,
        selector: step.selector,
        selectorMeta: step.selectorMeta,
        title: step.title,
        description: step.description,
        action: step.action,
        position: step.position,
      })),
    };

    return NextResponse.json(response, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Cache-Control": "public, max-age=60",
      },
    });
  } catch (error) {
    console.error("Error fetching guide for widget:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
