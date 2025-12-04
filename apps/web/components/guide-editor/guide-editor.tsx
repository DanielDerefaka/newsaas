"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { StepList } from "./step-list";
import { ThemeCustomizer } from "./theme-customizer";
import { EmbedCodeModal } from "@/components/shared/embed-code-modal";
import { ArrowLeft, Save, Globe, Settings2, Eye } from "lucide-react";
import type { Guide, Step } from "@prisma/client";

interface GuideEditorProps {
  guide: Guide & { steps: Step[] };
}

export function GuideEditor({ guide: initialGuide }: GuideEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [guide, setGuide] = useState(initialGuide);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [showEmbedModal, setShowEmbedModal] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const response = await fetch(`/api/guides/${guide.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: guide.name,
          theme: guide.theme,
          steps: guide.steps.map((s) => ({
            id: s.id,
            order: s.order,
            title: s.title,
            description: s.description,
          })),
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      const updated = await response.json();
      setGuide(updated);

      toast({
        title: "Saved!",
        description: "Your changes have been saved.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to save changes.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    if (guide.steps.length === 0) {
      toast({
        title: "Cannot publish",
        description: "Add at least one step before publishing.",
        variant: "destructive",
      });
      return;
    }

    setPublishing(true);
    try {
      const response = await fetch(`/api/guides/${guide.id}/publish`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to publish");

      const result = await response.json();
      setGuide((prev) => ({ ...prev, status: "PUBLISHED" }));
      setShowEmbedModal(true);

      toast({
        title: "Published!",
        description: "Your guide is now live.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to publish guide.",
        variant: "destructive",
      });
    } finally {
      setPublishing(false);
    }
  }

  function handleStepsChange(newSteps: Step[]) {
    setGuide((prev) => ({ ...prev, steps: newSteps }));
  }

  function handleThemeChange(newTheme: Record<string, unknown>) {
    setGuide((prev) => ({ ...prev, theme: newTheme }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/guides")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <Input
                value={guide.name}
                onChange={(e) => setGuide((prev) => ({ ...prev, name: e.target.value }))}
                className="text-xl font-bold border-0 p-0 h-auto focus-visible:ring-0 bg-transparent"
              />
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
            </div>
            <p className="text-sm text-muted-foreground mt-1">{guide.domain}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save"}
          </Button>
          {guide.status !== "PUBLISHED" ? (
            <Button onClick={handlePublish} disabled={publishing}>
              <Globe className="w-4 h-4 mr-2" />
              {publishing ? "Publishing..." : "Publish"}
            </Button>
          ) : (
            <Button onClick={() => setShowEmbedModal(true)}>
              <Eye className="w-4 h-4 mr-2" />
              Get Embed Code
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="steps" className="space-y-4">
        <TabsList>
          <TabsTrigger value="steps">Steps ({guide.steps.length})</TabsTrigger>
          <TabsTrigger value="theme">
            <Settings2 className="w-4 h-4 mr-2" />
            Theme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="steps" className="space-y-4">
          {guide.steps.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Eye className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">No steps recorded yet</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto mb-4">
                  Use the Chrome extension to record steps for this guide. Click through your app
                  to capture user interactions.
                </p>
                {guide.status === "RECORDING" && (
                  <Badge variant="warning">Recording in progress...</Badge>
                )}
              </CardContent>
            </Card>
          ) : (
            <StepList steps={guide.steps} onStepsChange={handleStepsChange} />
          )}
        </TabsContent>

        <TabsContent value="theme">
          <ThemeCustomizer
            theme={guide.theme as Record<string, unknown>}
            onChange={handleThemeChange}
          />
        </TabsContent>
      </Tabs>

      <EmbedCodeModal
        open={showEmbedModal}
        onOpenChange={setShowEmbedModal}
        guideId={guide.id}
      />
    </div>
  );
}
