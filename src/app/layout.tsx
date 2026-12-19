import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDG LPU — Google Developer Groups on Campus, Lovely Professional University",
  description:
    "Google Developer Groups on Campus at Lovely Professional University, Phagwara, Punjab. Learn. Build. Connect. Innovate.",
  icons: {
    icon: "/brand/gdg-lpu-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#202124] antialiased selection:bg-[#4285F4]/15 selection:text-[#1967D2]">
        {children}
      </body>
    </html>
  );
}
