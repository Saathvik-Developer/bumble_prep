import type { Metadata } from "next";
import { Montserrat, Poppins } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const poppins = Poppins({
  weight: ["400", "500", "600", "700"],
  variable: "--font-primary",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-secondary",
});

export const metadata: Metadata = {
  title: "BumblePrep",
  description: "Buzzing with interview preparation knowledge!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${poppins.variable} ${montserrat.variable} antialiased honeycomb`}
      >
        <div className="flex flex-col min-h-screen">
          <div className="fixed top-0 left-0 w-full h-2 bg-black z-50"></div>
          <div className="fixed bottom-0 left-0 w-full h-2 bg-black z-50"></div>
          <div className="fixed top-0 left-0 h-full w-2 bg-black z-50"></div>
          <div className="fixed top-0 right-0 h-full w-2 bg-black z-50"></div>
          {children}
          <Toaster />
        </div>
      </body>
    </html>
  );
}
