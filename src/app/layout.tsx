import type { Metadata } from "next";
import "./globals.css";
import "./plts-live.css";
export const metadata: Metadata={title:"PLTS Essential — Interactive Storefront Demo",description:"PLTS Essential — responsive eight-screen e-commerce demonstration; no real transactions."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><head><link rel="stylesheet" href={`${process.env.NEXT_PUBLIC_SITE_BASE_PATH??""}/fonts/plus-jakarta/index.css`}/><link rel="stylesheet" href={`${process.env.NEXT_PUBLIC_SITE_BASE_PATH??""}/fonts/fontawesome-7.3.1/css/all.min.css`}/></head><body>{children}</body></html>}
