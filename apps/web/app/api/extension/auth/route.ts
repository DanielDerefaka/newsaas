import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { authenticated: false },
        {
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Credentials": "true",
          },
        }
      );
    }

    const user = await currentUser();
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true, email: true, plan: true },
    });

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: dbUser?.id || userId,
          email: user?.emailAddresses[0]?.emailAddress,
          name: user?.firstName || user?.username,
          plan: dbUser?.plan || "FREE",
        },
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Credentials": "true",
        },
      }
    );
  } catch (error) {
    console.error("Extension auth error:", error);
    return NextResponse.json(
      { authenticated: false, error: "Auth check failed" },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Credentials": "true",
        },
      }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Credentials": "true",
    },
  });
}
