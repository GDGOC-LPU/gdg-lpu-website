import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GDG LPU — Google Developer Groups on Campus, Lovely Professional University",
  description:
    "Google Developer Groups on Campus at Lovely Professional University, Phagwara, Punjab. Learn. Build. Connect. Innovate.",
  icons: {
    icon: "/brand/favicon.png",
  },
  openGraph: {
    title: "GDG LPU — Google Developer Groups on Campus, Lovely Professional University",
    description:
      "A community of developers, creators and problem solvers at Lovely Professional University. Learn. Build. Connect. Innovate.",
    url: "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/",
    siteName: "GDG LPU",
    images: ["/brand/landing-header-blue.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@Gdglpu",
    title: "GDG LPU — Learn. Build. Connect. Innovate.",
    description:
      "Google Developer Groups on Campus at Lovely Professional University, Phagwara, Punjab.",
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
