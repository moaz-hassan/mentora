import "./globals.css";
import { Inter, Crimson_Pro, Recursive } from "next/font/google";
import ToastProvider from "@/components/common/ToastProvider";
import { NotificationToastContainer } from "@/components/notifications/NotificationToast";
import FloatingChatWidget from "@/components/pages/chats/FloatingChatWidget";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import AuthProvider from "@/components/AuthProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import GlobalPromoBanner from "@/components/layout/GlobalPromoBanner";
import SiteChrome from "@/components/layout/SiteChrome";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-crimson-pro",
  display: "swap",
});

const recursive = Recursive({
  subsets: ["latin"],
  axes: ["CASL", "CRSV", "MONO"],
  variable: "--font-recursive",
  display: "swap",
});

export const metadata = {
  title: "Mentora",
  description: "Learn new skills with our comprehensive online courses",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${crimsonPro.variable} ${recursive.variable}`}
      suppressHydrationWarning
    >
      <body className={`${inter.className} bg-canvas text-ink antialiased`}>
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider>
              <GlobalPromoBanner />
              <ToastProvider />
              <NotificationToastContainer />
              <SiteChrome>{children}</SiteChrome>
              <FloatingChatWidget />
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
