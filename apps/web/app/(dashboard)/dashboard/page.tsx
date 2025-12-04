import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Eye, BarChart3, ArrowRight } from "lucide-react";

async function getUser(clerkId: string) {
  return prisma.user.findUnique({
    where: { clerkId },
    include: {
      guides: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          _count: {
            select: { steps: true, analytics: true },
          },
        },
      },
    },
  });
}

async function getAnalyticsSummary(userId: string) {
  const guides = await prisma.guide.findMany({
    where: { userId },
    select: { id: true },
  });

  const guideIds = guides.map((g) => g.id);

  const [views, completions] = await Promise.all([
    prisma.analytics.count({
      where: { guideId: { in: guideIds }, event: "VIEW" },
    }),
    prisma.analytics.count({
      where: { guideId: { in: guideIds }, event: "COMPLETE" },
    }),
  ]);

  return { views, completions };
}

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await getUser(userId);
  if (!user) {
    await prisma.user.create({
      data: {
        clerkId: userId,
        email: "user@example.com",
      },
    });
    redirect("/dashboard");
  }

  const analytics = await getAnalyticsSummary(user.id);
  const guideCount = await prisma.guide.count({ where: { userId: user.id } });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back{user.name ? `, ${user.name}` : ""}!</h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s an overview of your onboarding guides
          </p>
        </div>
        <Link href="/guides/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Guide
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Guides</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guideCount}</div>
            <p className="text-xs text-muted-foreground">
              {user.plan === "FREE" ? `${3 - guideCount} remaining on free plan` : "Unlimited"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.views.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across all guides</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completions</CardTitle>
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.completions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Users who finished guides</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.views > 0
                ? `${Math.round((analytics.completions / analytics.views) * 100)}%`
                : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">Average across guides</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Guides */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Guides</CardTitle>
              <CardDescription>Your most recently created guides</CardDescription>
            </div>
            <Link href="/guides">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {user.guides.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No guides yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Create your first onboarding guide to get started
              </p>
              <Link href="/guides/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Guide
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {user.guides.map((guide) => (
                <Link
                  key={guide.id}
                  href={`/guides/${guide.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{guide.name}</h4>
                      <p className="text-sm text-muted-foreground">{guide.domain}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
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
                    <div className="text-sm text-muted-foreground">
                      {guide._count.steps} steps
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Start Guide */}
      {guideCount === 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Get Started with OnboardFlow</CardTitle>
            <CardDescription>Follow these steps to create your first guide</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                <h4 className="font-medium">Install the Extension</h4>
                <p className="text-sm text-muted-foreground">
                  Add the OnboardFlow Chrome extension to start recording
                </p>
              </div>
              <div className="space-y-2">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                <h4 className="font-medium">Record Your Guide</h4>
                <p className="text-sm text-muted-foreground">
                  Click through your app while recording interactions
                </p>
              </div>
              <div className="space-y-2">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                <h4 className="font-medium">Publish & Embed</h4>
                <p className="text-sm text-muted-foreground">
                  Edit your guide and add the embed script to your site
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
