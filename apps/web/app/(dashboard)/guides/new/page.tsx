"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Download, Chrome } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function NewGuidePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [step, setStep] = useState<"info" | "extension">("info");
  const [formData, setFormData] = useState({
    name: "",
    domain: "",
    description: "",
  });

  const handleCreateGuide = async () => {
    if (!formData.name || !formData.domain) {
      toast({
        title: "Missing fields",
        description: "Please fill in the guide name and domain",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to create guide");
      }

      const guide = await response.json();

      toast({
        title: "Guide created!",
        description: "Open the Chrome extension to start recording.",
      });

      setStep("extension");
    } catch {
      toast({
        title: "Error",
        description: "Failed to create guide. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (step === "extension") {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Start Recording</h1>
          <p className="text-muted-foreground mt-1">
            Use the Chrome extension to record your guide
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Chrome className="w-5 h-5" />
              Install Chrome Extension
            </CardTitle>
            <CardDescription>
              If you haven&apos;t already, install our Chrome extension to start recording
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <Download className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">OnboardFlow Recorder</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Record clicks, inputs, and navigation on any website
              </p>
              <Button>
                <Chrome className="w-4 h-4 mr-2" />
                Add to Chrome
              </Button>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-medium">How to record:</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Click the OnboardFlow extension icon in Chrome</li>
                <li>Select &quot;{formData.name}&quot; from your guides list</li>
                <li>Click &quot;Start Recording&quot;</li>
                <li>Navigate to {formData.domain} and interact with your app</li>
                <li>Click &quot;Stop Recording&quot; when done</li>
              </ol>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => router.push("/guides")}>
                I&apos;ll do this later
              </Button>
              <Button onClick={() => router.push("/guides")}>
                Done <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create New Guide</h1>
        <p className="text-muted-foreground mt-1">
          Set up your guide before recording
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Guide Details</CardTitle>
          <CardDescription>
            Enter the basic information for your onboarding guide
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Guide Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Getting Started with Dashboard"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="domain">Website Domain *</Label>
            <Input
              id="domain"
              placeholder="e.g., app.example.com"
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              The domain where this guide will be recorded and played
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what this guide covers..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => router.push("/guides")}>
              Cancel
            </Button>
            <Button onClick={handleCreateGuide} disabled={isCreating}>
              {isCreating ? "Creating..." : "Create Guide"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
