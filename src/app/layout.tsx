import type { Metadata } from "next";
import "./globals.css";
import "./plts-live.css";
export const metadata: Metadata={title:"PLTS Essential — Interactive Storefront Demo",description:"PLTS Essential — responsive eight-screen e-commerce demonstration; no real transactions."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"/><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css"/></head><body>{children}</body></html>}
