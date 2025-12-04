import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye, Play, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import { DropOffChart } from "@/components/analytics/drop-off-chart";
import { StatsCards } from "@/components/analytics/stats-cards";

async function getGuideWithAnalytics(guideId: string, clerkId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkId },
  });

  if (!user) return null;

  const guide = await prisma.guide.findFirst({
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

  if (!guide) return null;

  const [views, starts, completions, analytics] = await Promise.all([
    prisma.analytics.count({ where: { guideId, event: "VIEW" } }),
    prisma.analytics.count({ where: { guideId, event: "START" } }),
    prisma.analytics.count({ where: { guideId, event: "COMPLETE" } }),
    prisma.analytics.findMany({
      where: { guideId },
      orderBy: { createdAt: "desc" },
      take: 1000,
    }),
  ]);

  const stepViews: Record<number, number> = {};
  analytics.forEach((a) => {
    if (a.event === "STEP_VIEW" && a.stepOrder !== null) {
      stepViews[a.stepOrder] = (stepViews[a.stepOrder] || 0) + 1;
    }
  });

  const funnelData = guide.steps.map((step) => ({
    name: step.title,
    order: step.order,
    views: stepViews[step.order] || 0,
  }));

  return {
    guide,
    stats: {
      views,
      starts,
      completions,
      completionRate: starts > 0 ? Math.round((completions / starts) * 100) : 0,
    },
    funnelData,
  };
}

export default async function GuideAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  const data = await getGuideWithAnalytics(id, userId);

  if (!data) notFound();

  const { guide, stats, funnelData } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/guides/${guide.id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{guide.name} - Analytics</h1>
          <p className="text-muted-foreground">{guide.domain}</p>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Step Funnel</CardTitle>
            <CardDescription>How many users reach each step</CardDescription>
          </CardHeader>
          <CardContent>
            {funnelData.length > 0 ? (
              <DropOffChart data={funnelData} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No analytics data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Steps Overview</CardTitle>
            <CardDescription>Performance of each step</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {guide.steps.map((step, index) => {
                const views = funnelData.find((f) => f.order === step.order)?.views || 0;
                const prevViews = index > 0 ? funnelData[index - 1]?.views || 0 : stats.starts;
                const dropOffRate = prevViews > 0 ? Math.round(((prevViews - views) / prevViews) * 100) : 0;

                return (
                  <div key={step.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                        {step.order + 1}
                      </span>
                      <span className="font-medium text-sm">{step.title}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">{views} views</span>
                      {index > 0 && dropOffRate > 0 && (
                        <span className="text-red-500 text-xs">-{dropOffRate}%</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
