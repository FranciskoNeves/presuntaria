import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Presuntaria — Presuntos de produtor, direto à tua mesa",
    template: "%s | Presuntaria",
  },
  description: "Marketplace de presuntos portugueses e ibéricos selecionados diretamente de produtores e mestres cortadores.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-PT">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
