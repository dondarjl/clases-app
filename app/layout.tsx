import "./globals.css";
import { Bricolage_Grotesque } from "next/font/google";

const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata = { title: "Reserva tu clase" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body className={font.className}>{children}</body></html>;
}
