import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createGuideSchema = z.object({
  name: z.string().min(1).max(100),
  domain: z.string().min(1).max(255),
  description: z.string().max(500).optional(),
});

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Credentials": "true",
};

export async function OPTIONS() {
  return new NextResponse(null, { headers: corsHeaders });
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404, headers: corsHeaders });
    }

    const guides = await prisma.guide.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { steps: true },
        },
      },
    });

    return NextResponse.json(guides, { headers: corsHeaders });
  } catch (error) {
    console.error("Error fetching guides:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500, headers: corsHeaders });
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
    }

    let user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId: userId,
          email: "user@example.com",
        },
      });
    }

    const guideCount = await prisma.guide.count({
      where: { userId: user.id },
    });

    if (user.plan === "FREE" && guideCount >= 3) {
      return NextResponse.json(
        { error: "Guide limit reached. Upgrade to create more guides." },
        { status: 403, headers: corsHeaders }
      );
    }

    const body = await request.json();
    const validation = createGuideSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.flatten() },
        { status: 400, headers: corsHeaders }
      );
    }

    const { name, domain, description } = validation.data;

    const guide = await prisma.guide.create({
      data: {
        userId: user.id,
        name,
        domain,
        description,
        status: "RECORDING",
      },
    });

    return NextResponse.json(guide, { status: 201, headers: corsHeaders });
  } catch (error) {
    console.error("Error creating guide:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500, headers: corsHeaders });
  }
}
