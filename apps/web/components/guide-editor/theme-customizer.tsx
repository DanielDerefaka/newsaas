"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface ThemeCustomizerProps {
  theme: Record<string, unknown>;
  onChange: (theme: Record<string, unknown>) => void;
}

const defaultTheme = {
  primaryColor: "#3b82f6",
  backgroundColor: "#ffffff",
  textColor: "#111827",
  tooltipPosition: "auto",
  highlightColor: "#3b82f6",
  overlayOpacity: 0.5,
  showProgressBar: true,
  showStepNumbers: true,
  borderRadius: 8,
};

export function ThemeCustomizer({ theme, onChange }: ThemeCustomizerProps) {
  const currentTheme = { ...defaultTheme, ...theme };

  function handleChange(key: string, value: unknown) {
    onChange({ ...currentTheme, [key]: value });
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Colors</CardTitle>
          <CardDescription>Customize the appearance of your guide</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="primaryColor">Primary Color</Label>
            <div className="flex gap-2">
              <Input
                id="primaryColor"
                type="color"
                value={currentTheme.primaryColor as string}
                onChange={(e) => handleChange("primaryColor", e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                value={currentTheme.primaryColor as string}
                onChange={(e) => handleChange("primaryColor", e.target.value)}
                placeholder="#3b82f6"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="backgroundColor">Background Color</Label>
            <div className="flex gap-2">
              <Input
                id="backgroundColor"
                type="color"
                value={currentTheme.backgroundColor as string}
                onChange={(e) => handleChange("backgroundColor", e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                value={currentTheme.backgroundColor as string}
                onChange={(e) => handleChange("backgroundColor", e.target.value)}
                placeholder="#ffffff"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="textColor">Text Color</Label>
            <div className="flex gap-2">
              <Input
                id="textColor"
                type="color"
                value={currentTheme.textColor as string}
                onChange={(e) => handleChange("textColor", e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                value={currentTheme.textColor as string}
                onChange={(e) => handleChange("textColor", e.target.value)}
                placeholder="#111827"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="highlightColor">Highlight Color</Label>
            <div className="flex gap-2">
              <Input
                id="highlightColor"
                type="color"
                value={currentTheme.highlightColor as string}
                onChange={(e) => handleChange("highlightColor", e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                value={currentTheme.highlightColor as string}
                onChange={(e) => handleChange("highlightColor", e.target.value)}
                placeholder="#3b82f6"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Layout</CardTitle>
          <CardDescription>Configure tooltip behavior and appearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tooltipPosition">Tooltip Position</Label>
            <Select
              value={currentTheme.tooltipPosition as string}
              onValueChange={(value) => handleChange("tooltipPosition", value)}
            >
              <SelectTrigger id="tooltipPosition">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto</SelectItem>
                <SelectItem value="top">Top</SelectItem>
                <SelectItem value="bottom">Bottom</SelectItem>
                <SelectItem value="left">Left</SelectItem>
                <SelectItem value="right">Right</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="overlayOpacity">Overlay Opacity</Label>
            <Input
              id="overlayOpacity"
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={currentTheme.overlayOpacity as number}
              onChange={(e) => handleChange("overlayOpacity", parseFloat(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              {Math.round((currentTheme.overlayOpacity as number) * 100)}%
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="borderRadius">Border Radius</Label>
            <Input
              id="borderRadius"
              type="number"
              min="0"
              max="20"
              value={currentTheme.borderRadius as number}
              onChange={(e) => handleChange("borderRadius", parseInt(e.target.value))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="showProgressBar">Show Progress Bar</Label>
              <p className="text-xs text-muted-foreground">Display step progress at the top</p>
            </div>
            <Switch
              id="showProgressBar"
              checked={currentTheme.showProgressBar as boolean}
              onCheckedChange={(checked) => handleChange("showProgressBar", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="showStepNumbers">Show Step Numbers</Label>
              <p className="text-xs text-muted-foreground">Display step count (e.g., 1/5)</p>
            </div>
            <Switch
              id="showStepNumbers"
              checked={currentTheme.showStepNumbers as boolean}
              onCheckedChange={(checked) => handleChange("showStepNumbers", checked)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
