import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"UBUCHANGE — Creativity in Action",description:"UBUCHANGE is a refugee-led social enterprise creating sustainable livelihood opportunities through practical skills, entrepreneurship and access to markets."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"/></head><body>{children}</body></html>}
