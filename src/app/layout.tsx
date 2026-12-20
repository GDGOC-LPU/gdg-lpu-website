import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.gdglpu.in"),
  title: "Google Developer Group On Campus LPU — Learn. Build. Connect. Innovate.",
  description:
    "Google Developer Group On Campus at Lovely Professional University, Phagwara, Punjab. Learn. Build. Connect. Innovate.",
  icons: {
    icon: "/brand/favicon.png",
    shortcut: "/favicon.ico",
    apple: "/brand/favicon.png",
  },
  openGraph: {
    title: "Google Developer Group On Campus LPU",
    description:
      "A community of developers, creators and problem solvers at Lovely Professional University. Learn. Build. Connect. Innovate.",
    url: "https://www.gdglpu.in",
    siteName: "Google Developer Group On Campus LPU",
    images: [
      {
        url: "/brand/landing-header-blue.png",
        width: 1440,
        height: 500,
        alt: "Google Developer Group On Campus LPU",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@Gdglpu",
    title: "Google Developer Group On Campus LPU — Learn. Build. Connect. Innovate.",
    description:
      "Google Developer Group On Campus at Lovely Professional University, Phagwara, Punjab.",
    images: ["/brand/landing-header-blue.png"],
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
