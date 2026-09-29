import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/NavBar";
import { verifySession } from "@/lib/session";
import { AuthProvider } from "@/components/provider/AuthProvider";
import { UserProvider } from "@/components/provider/UserProvider";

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
  const user = await verifySession();
  const initialAuthState = user !== null;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider initialAuthState={initialAuthState}>
          <UserProvider initialUser={user}>
            <Navbar /> {children}
          </UserProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
