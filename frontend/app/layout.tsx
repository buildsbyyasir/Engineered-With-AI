import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
export const metadata:Metadata={title:"Engineered With AI — Sales workspace",description:"A clear, practical workspace for leads, deals, and follow-ups."};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body><AuthProvider>{children}</AuthProvider></body></html>}
