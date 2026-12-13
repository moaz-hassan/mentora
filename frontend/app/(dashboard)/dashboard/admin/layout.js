import { AppSidebar } from "@/components/layout/app-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import NotFound from "@/app/not-found";
import getUserDataOnServer from "@/lib/apiCalls/auth/getUserDataOnServer.apiCall";
import AuthProvider from "@/components/AuthProvider";
import { AdminStrategistChat } from "@/components/admin/rag/AdminStrategistChat";

export const metadata = {
  title: "Admin Dashboard",
  description: "Admin dashboard for managing the platform",
};

export default async function AdminLayout({ children }) {
  const response = await getUserDataOnServer();
  
  
  if (!response || response.error || !response.success) {
    return <NotFound />;
  }
  
  const userData = response?.data;
  
  
  if (!userData || userData.role !== "admin") {
    return <NotFound />;
  }
  
  return (
    <SidebarProvider
      style={{
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)",
      }}
    >
      <AppSidebar variant="inset" user={userData} />
      <SidebarInset className="bg-canvas text-ink">
        <SiteHeader user={userData} />
        <AuthProvider>
          {children}
          <AdminStrategistChat user={userData} />
        </AuthProvider>
      </SidebarInset>
    </SidebarProvider>
  );
}