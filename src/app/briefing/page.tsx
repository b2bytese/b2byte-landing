import type { Metadata } from "next";
import { BriefingForm } from "@/components/briefing/BriefingForm";

export const metadata: Metadata = {
  title: "Briefing do seu projeto",
  description: "Conte sobre sua empresa e o que deseja construir com a B2byte.",
  alternates: {
    canonical: "/briefing",
  },
  // Página enviada diretamente aos clientes: fora dos buscadores.
  robots: {
    index: false,
    follow: false,
  },
};

export default function BriefingPage() {
  return <BriefingForm />;
}
