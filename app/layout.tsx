import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/NavBar";
import { getSession } from "@/lib/session";
import { AuthProvider } from "@/components/provider/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ember",
  description:
    "Early warning smoke and fire detection system, powered by Yolo, no LLM.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  const initialAuthState = session !== null;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider initialAuthState={initialAuthState}>
          <Navbar /> {children}
        </AuthProvider>
      </body>
    </html>
  );
}
