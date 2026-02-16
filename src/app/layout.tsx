import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Life Planner - AI Strategic Life Planner",
  description:
    "An AI-powered strategic life planner that sets weekly goals, breaks them into daily actions, tracks habits, and adjusts based on performance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-gray-950 text-white">
        {children}
      </body>
    </html>
  );
}
