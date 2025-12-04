import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateEmbedCode } from "@/lib/utils";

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
        _count: {
          select: { steps: true },
        },
      },
    });

    if (!guide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    if (guide._count.steps === 0) {
      return NextResponse.json(
        { error: "Cannot publish a guide with no steps" },
        { status: 400 }
      );
    }

    const updatedGuide = await prisma.guide.update({
      where: { id: guideId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://onboardflow.com";
    const embedCode = generateEmbedCode(guideId, appUrl);

    return NextResponse.json({
      status: updatedGuide.status,
      publishedAt: updatedGuide.publishedAt,
      embedCode,
    });
  } catch (error) {
    console.error("Error publishing guide:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
