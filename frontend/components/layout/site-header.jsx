import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown"

export function SiteHeader({ user }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface/95 backdrop-blur transition-[width,height] ease-linear">
      <div className="flex w-full items-center justify-between gap-2 px-4 lg:px-6">
        <div className="flex items-center gap-2">
          <SidebarTrigger className="-ml-1 text-ink-muted hover:text-ink" />
          <Separator orientation="vertical" className="mx-1.5 data-[orientation=vertical]:h-4" />
          <h1 className="text-sm font-semibold capitalize text-ink">
            {user?.role ? `${user.role} Workspace` : "Dashboard"}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <NotificationDropdown user={user} />
        </div>
      </div>
    </header>
  );
}
