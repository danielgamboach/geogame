import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/site/header";
import { getLocale } from "@/lib/i18n/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoGame",
  description: "Trivia geográfica diaria · Daily geography trivia",
};

export const viewport: Viewport = {
  themeColor: "#121a2b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // El teclado móvil redimensiona el contenido: el input no queda tapado.
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className="dark">
      <head>
        {/* Zona horaria para que el reto diario cambie a medianoche local. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone,m=document.cookie.match(/(?:^|; )tz=([^;]*)/),o=m&&decodeURIComponent(m[1]);if(o!==z){document.cookie="tz="+encodeURIComponent(z)+";path=/;max-age=31536000;samesite=lax";if(/^\\/play\\//.test(location.pathname))location.reload()}}catch(e){}`,
          }}
        />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased`}>
        <TooltipProvider delayDuration={300}>
        <Header />
        <main className="mx-auto w-full max-w-5xl px-4 pt-4 pb-[max(4rem,env(safe-area-inset-bottom))]">{children}</main>
        <Toaster theme="dark" position="top-center" />
        </TooltipProvider>
      </body>
    </html>
  );
}
