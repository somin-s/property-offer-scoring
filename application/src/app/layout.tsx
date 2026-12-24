import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { JourneyProvider } from "@/contexts/JourneyContext";
import { SearchProvider } from "@/contexts/SearchContext";
import CoPilotPanel from "@/components/copilot/CoPilotPanel";

export const metadata: Metadata = {
  title: "Whitetail — AI-Powered Property Search",
  description: "Find your next home in Sydney with natural language search, voice mode, and a smart AI co-pilot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col">
        <JourneyProvider>
          <SearchProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CoPilotPanel />
          </SearchProvider>
        </JourneyProvider>
      </body>
    </html>
  );
}
