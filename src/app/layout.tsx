import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata={title:"PLTS Essential — Storefront Demo",description:"PLTS Essential: 8-screen interactive SVG-fidelity concept preview. Demo only; no live payment."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>}
