"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function LearningPageLayout({
  header,
  sidebar,
  mainContent,
  sidebarWidth = "380px",
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {header}

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Main Theater & Learning Workspace (Left on Desktop — Mentora v2) */}
        <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
          {mainContent}
        </main>

        {/* Right Curriculum Drawer (Desktop — Mentora v2) */}
        <aside
          className="hidden shrink-0 overflow-y-auto border-l border-border bg-surface lg:block"
          style={{ width: sidebarWidth, minWidth: sidebarWidth }}
        >
          {sidebar}
        </aside>

        {/* Mobile Curriculum Sheet Trigger */}
        <div className="fixed bottom-5 right-5 z-50 lg:hidden">
          <Sheet
            open={isMobileSidebarOpen}
            onOpenChange={setIsMobileSidebarOpen}
          >
            <SheetTrigger asChild>
              <Button
                size="icon"
                className="size-12 rounded-full bg-brand text-white shadow-xl hover:bg-brand-hover dark:text-[#092D2C]"
                aria-label="Open course curriculum"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[340px] p-0 sm:w-[380px]">
              {sidebar}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
