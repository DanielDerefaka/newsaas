import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateGuideSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["RECORDING", "DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  theme: z.object({}).passthrough().optional(),
  steps: z
    .array(
      z.object({
        id: z.string(),
        order: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
});

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const guide = await prisma.guide.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        steps: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!guide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    return NextResponse.json(guide);
  } catch (error) {
    console.error("Error fetching guide:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existingGuide = await prisma.guide.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingGuide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    const body = await request.json();
    const validation = updateGuideSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { name, description, status, theme, steps } = validation.data;

    const guide = await prisma.guide.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(theme && { theme }),
      },
      include: {
        steps: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (steps && steps.length > 0) {
      await Promise.all(
        steps.map((step) =>
          prisma.step.update({
            where: { id: step.id },
            data: {
              order: step.order,
              ...(step.title && { title: step.title }),
              ...(step.description !== undefined && { description: step.description }),
            },
          })
        )
      );
    }

    const updatedGuide = await prisma.guide.findUnique({
      where: { id },
      include: {
        steps: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json(updatedGuide);
  } catch (error) {
    console.error("Error updating guide:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const existingGuide = await prisma.guide.findFirst({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!existingGuide) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    await prisma.guide.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting guide:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
