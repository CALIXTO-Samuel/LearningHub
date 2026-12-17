import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearningHub — Aprender com direção",
  description:
    "Seu espaço integrado para organizar os estudos, aprender, praticar e acompanhar seu progresso.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
