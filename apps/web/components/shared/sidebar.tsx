"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Settings,
  CreditCard,
  MousePointerClick,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Guides", href: "/guides", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Billing", href: "/settings/billing", icon: CreditCard },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col w-64 border-r bg-gray-50/50 h-screen sticky top-0">
      <div className="p-6 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MousePointerClick className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg">OnboardFlow</span>
        </Link>
      </div>

      <div className="p-4">
        <Link href="/guides/new">
          <Button className="w-full justify-start gap-2">
            <Plus className="w-4 h-4" />
            New Guide
          </Button>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-gray-100 hover:text-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <div className="bg-primary/5 rounded-lg p-4">
          <p className="text-sm font-medium mb-1">Free Plan</p>
          <p className="text-xs text-muted-foreground mb-3">2 of 3 guides used</p>
          <Link href="/settings/billing">
            <Button size="sm" variant="outline" className="w-full">
              Upgrade
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
