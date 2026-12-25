import { Suspense } from "react";
import type { Metadata } from "next";
import { Bebas_Neue, Poppins, Roboto } from "next/font/google";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import { getCurrentProfile } from "@/lib/auth/get-current-profile";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Sabra Carrom Portal",
  description:
    "Sabaragamuwa University carrom team rankings and scoreboard portal.",
};

async function NavbarWithAuth() {
  const { user, role } = await getCurrentProfile();
  return <Navbar isAuthenticated={Boolean(user)} isAdmin={role === "admin"} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${roboto.variable} ${bebasNeue.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<Navbar />}>
          <NavbarWithAuth />
        </Suspense>
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
