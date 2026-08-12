import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const forum = localFont({
  src: "../../public/fonts/forum.ttf",
  variable: "--font-forum",
  display: "swap",
});

const callem = localFont({
  src: "../../public/fonts/callem-script.otf",
  variable: "--font-callem",
  display: "swap",
});

const augustea = localFont({
  src: "../../public/fonts/augustea.woff2",
  variable: "--font-augustea",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Elizabeth & Ryan — The Wedding Album",
  description: "Photographs from Elizabeth and Ryan’s wedding in Garner, North Carolina.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${forum.variable} ${callem.variable} ${augustea.variable}`}>
        {children}
      </body>
    </html>
  );
}
