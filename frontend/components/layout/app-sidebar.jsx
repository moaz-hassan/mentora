"use client";

import * as React from "react";
import { NavDocuments } from "@/components/layout/nav-documents";
import { NavSecondary } from "@/components/layout/nav-secondary";
import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import {
  IconDatabase,
  IconFileWord,
  IconHelp,
  IconInnerShadowTop,
  IconReport,
  IconSearch,
  IconSettings,
  IconChartBar,
  IconCategory,
  IconTicket,
  IconCash,
  IconUsers,
  IconBell,
  IconFileText,
  IconSpeakerphone,
  IconChartPie,
} from "@tabler/icons-react";

export function AppSidebar({ user, ...props }) {
  let groupsData = [];
  let groupsDataNames = [];
  let navSecondaryData = [];

  if (user.role === "instructor") {
    groupsDataNames = ["Dashboard", "Courses", "Analytics"];
    groupsData = [
      [
        {
          name: "Overview",
          url: "/dashboard/instructor",
          icon: IconInnerShadowTop,
        },
        {
          name: "Chats",
          url: "/dashboard/instructor/chats",
          icon: IconHelp,
        },
      ],
      [
        {
          name: "Create Course",
          url: "/dashboard/instructor/create-course",
          icon: IconDatabase,
        },
        {
          name: "My Courses",
          url: "/dashboard/instructor/courses",
          icon: IconReport,
        },
        {
          name: "Pending Reviews",
          url: "/dashboard/instructor/pending-reviews",
          icon: IconFileWord,
        },
      ],
      [
        {
          name: "Earnings",
          url: "/dashboard/instructor/earnings",
          icon: IconDatabase,
        },
        {
          name: "Analytics",
          url: "/dashboard/instructor/analytics",
          icon: IconReport,
        },
      ],
    ];
    navSecondaryData = [
      {
        title: "Settings",
        url: "/dashboard/instructor/settings",
        icon: <IconSettings />,
      },
      {
        title: "Get Help",
        url: "/help",
        icon: <IconHelp />,
      },
      {
        title: "Search",
        url: "/dashboard/instructor/search",
        icon: <IconSearch />,
      },
    ];
  } else if (user.role === "student") {
    groupsData = [];
    navSecondaryData = [
      {
        title: "Settings",
        url: "/dashboard/student/settings",
        icon: <IconSettings />,
      },
      {
        title: "Get Help",
        url: "/help",
        icon: <IconHelp />,
      },
      {
        title: "Search",
        url: "/dashboard/student/search",
        icon: <IconSearch />,
      },
    ];
  } else if (user.role === "admin") {
    groupsDataNames = ["Dashboard", "Content", "Users", "Marketing", "System"];
    groupsData = [
      
      [
        {
          name: "Overview",
          url: "/dashboard/admin",
          icon: IconInnerShadowTop,
        },
        {
          name: "Analytics",
          url: "/dashboard/admin/analytics",
          icon: IconChartBar,
        },
        {
          name: "Platform Analytics",
          url: "/dashboard/admin/platform-analytics",
          icon: IconChartPie,
        },
      ],
      
      [
        {
          name: "Courses",
          url: "/dashboard/admin/courses",
          icon: IconDatabase,
        },
        {
          name: "Categories",
          url: "/dashboard/admin/categories",
          icon: IconCategory,
        },
        {
          name: "Reports",
          url: "/dashboard/admin/reports",
          icon: IconReport,
        },
      ],
      
      [
        {
          name: "Users",
          url: "/dashboard/admin/users",
          icon: IconFileWord,
        },
        {
          name: "Instructors",
          url: "/dashboard/admin/instructors",
          icon: IconUsers,
        },
      ],
      
      [
        {
          name: "Coupons",
          url: "/dashboard/admin/coupons",
          icon: IconTicket,
        },
        {
          name: "Notifications",
          url: "/dashboard/admin/notifications",
          icon: IconBell,
        },
      ],
      
      [
        {
          name: "Financial",
          url: "/dashboard/admin/financial",
          icon: IconCash,
        },
        {
          name: "Audit Logs",
          url: "/dashboard/admin/logs",
          icon: IconFileText,
        },
        {
          name: "AI Knowledge",
          url: "/dashboard/admin/ai-knowledge",
          icon: IconDatabase,
        },
        {
          name: "Settings",
          url: "/dashboard/admin/settings",
          icon: IconSettings,
        },
      ],
    ];
    navSecondaryData = [
      {
        title: "Get Help",
        url: "/help",
        icon: <IconHelp />,
      },
    ];
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="border-b border-border px-3 py-3.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="h-auto p-1 hover:bg-transparent"
            >
              <Link href="/" className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-[9px] bg-brand text-xs font-bold text-white dark:text-[#092D2C]">
                    m⌁
                  </span>
                  <span className="text-base font-bold tracking-tight text-ink">
                    Mentora
                  </span>
                </div>
                {user?.role && (
                  <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[11px] font-semibold capitalize text-brand">
                    {user.role}
                  </span>
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groupsDataNames.length > 0 &&
          groupsDataNames.map((groupName, index) => (
            <NavDocuments
              key={index}
              groupName={groupName}
              items={groupsData[index]}
            />
          ))}
        <NavSecondary items={navSecondaryData} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
