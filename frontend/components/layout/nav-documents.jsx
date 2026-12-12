"use client";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export function NavDocuments({ groupName, items }) {
  const pathname = usePathname();

  
  const isActive = (url) => {
    
    const rootDashboards = ["/dashboard/instructor", "/dashboard/admin", "/dashboard/student"];
    if (rootDashboards.includes(url)) {
      return pathname === url;
    }
    
    
    
    if (pathname.startsWith(url)) {
      return true;
    }
    
    return false;
  };

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        {groupName}
      </SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.url);

          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild isActive={active}>
                <Link
                  href={item.url}
                  className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-brand-tint font-semibold text-brand"
                      : "font-medium text-ink-muted hover:bg-soft hover:text-ink"
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`size-[18px] ${
                        active ? "text-brand" : "text-ink-muted"
                      }`}
                    />
                  )}
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}