import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "../components/Sidebar";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Attend — OR Facility Operations",
  description: "AI-driven operating room facility operations",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} h-full antialiased dark`}
    >
      <body className="h-full flex font-sans overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-[#0A0C0F] flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
