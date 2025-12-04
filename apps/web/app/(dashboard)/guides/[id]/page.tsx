import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GuideEditor } from "@/components/guide-editor/guide-editor";

async function getGuide(guideId: string, clerkId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) return null;

  return prisma.guide.findFirst({
    where: {
      id: guideId,
      userId: user.id,
    },
    include: {
      steps: {
        orderBy: { order: "asc" },
      },
    },
  });
}

export default async function GuideEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  const guide = await getGuide(id, userId);

  if (!guide) notFound();

  return <GuideEditor guide={guide} />;
}
