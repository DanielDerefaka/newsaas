import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, BarChart3 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { GuideActions } from "@/components/guides/guide-actions";

async function getGuides(clerkId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) return [];

  return prisma.guide.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { steps: true, analytics: true },
      },
    },
  });
}

export default async function GuidesPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const guides = await getGuides(userId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Guides</h1>
          <p className="text-muted-foreground mt-1">Manage your onboarding guides</p>
        </div>
        <Link href="/guides/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Guide
          </Button>
        </Link>
      </div>

      {guides.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No guides yet</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Create your first onboarding guide by recording clicks on your website using our
              Chrome extension.
            </p>
            <Link href="/guides/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Guide
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {guides.map((guide) => (
            <Card key={guide.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <Link
                        href={`/guides/${guide.id}`}
                        className="font-semibold text-lg hover:underline"
                      >
                        {guide.name}
                      </Link>
                      {guide.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                          {guide.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-3">
                        <Badge
                          variant={
                            guide.status === "PUBLISHED"
                              ? "success"
                              : guide.status === "RECORDING"
                                ? "warning"
                                : "secondary"
                          }
                        >
                          {guide.status.toLowerCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {guide._count.steps} steps
                        </span>
                        <span className="text-sm text-muted-foreground">{guide.domain}</span>
                        <span className="text-sm text-muted-foreground">
                          Created {formatDate(guide.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/guides/${guide.id}/analytics`}>
                      <Button variant="ghost" size="icon">
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                    </Link>

                    <GuideActions
                      guideId={guide.id}
                      guideName={guide.name}
                      status={guide.status}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
