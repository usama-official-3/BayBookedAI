import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BayBookedAI — The AI Receptionist for Auto Repair Shops",
  description:
    "BayBookedAI answers your calls, schedules appointments, collects customer info, and keeps your bays full — 24/7.",
  icons: { icon: "/images/shield-logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

/* Runs before first paint so a saved dark choice never flashes light. */
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark"){var d=document.documentElement;d.classList.add("dark");d.style.colorScheme="dark";document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#0b1222")})}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh overflow-x-clip">{children}</body>
    </html>
  );
}
