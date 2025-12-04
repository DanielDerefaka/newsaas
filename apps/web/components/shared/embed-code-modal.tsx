"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Copy, Code } from "lucide-react";
import { generateEmbedCode } from "@/lib/utils";

interface EmbedCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guideId: string;
}

export function EmbedCodeModal({ open, onOpenChange, guideId }: EmbedCodeModalProps) {
  const [copied, setCopied] = useState(false);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://onboardflow.com";

  const scriptCode = generateEmbedCode(guideId, appUrl);

  const npmCode = `npm install @onboardflow/widget

// In your app
import { OnboardFlow } from '@onboardflow/widget';

OnboardFlow.init('${guideId}');`;

  async function handleCopy(code: string) {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Embed Your Guide
          </DialogTitle>
          <DialogDescription>
            Add this code to your website to display the onboarding guide
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="script" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="script">Script Tag</TabsTrigger>
            <TabsTrigger value="npm">NPM Package</TabsTrigger>
          </TabsList>

          <TabsContent value="script" className="space-y-4">
            <div className="relative">
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{scriptCode}</code>
              </pre>
              <Button
                size="sm"
                variant="secondary"
                className="absolute top-2 right-2"
                onClick={() => handleCopy(scriptCode)}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-1" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </>
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Add this script tag before the closing <code>&lt;/body&gt;</code> tag on any page
              where you want the guide to appear.
            </p>
          </TabsContent>

          <TabsContent value="npm" className="space-y-4">
            <div className="relative">
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{npmCode}</code>
              </pre>
              <Button
                size="sm"
                variant="secondary"
                className="absolute top-2 right-2"
                onClick={() => handleCopy(npmCode)}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-1" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </>
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Install the OnboardFlow package for more control over initialization and events.
            </p>
          </TabsContent>
        </Tabs>

        <div className="mt-4 pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Configuration Options</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>
              <code>data-auto-start=&quot;false&quot;</code> - Don&apos;t start automatically
            </li>
            <li>
              <code>data-show-on=&quot;/dashboard&quot;</code> - Only show on specific pages
            </li>
            <li>
              <code>data-delay=&quot;2000&quot;</code> - Delay start by 2 seconds
            </li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
