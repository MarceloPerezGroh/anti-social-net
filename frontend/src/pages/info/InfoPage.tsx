import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export type InfoSlug = "acerca" | "privacidad" | "terminos";

type Section = { heading: string; body: string };

const PAGES: Record<InfoSlug, { title: string; sections: Section[] }> = {
  acerca: {
    title: "Acerca de Anti-Social Net",
    sections: [
      {
        heading: "Qué es",
        body: "Anti-Social Net es una red social para compartir publicaciones, comentar y dar me gusta de forma simple. Cada publicación tiene una categoría y puede sumar etiquetas propias.",
      },
      {
        heading: "Cómo nació",
        body: "Es un proyecto académico y de portfolio, desarrollado por Marcelo Perez Groh. Integra y amplía dos trabajos grupales realizados en UNAHUR para las materias Estrategias de Persistencia y Construcción de Interfaces de Usuario.",
      },
      {
        heading: "Tecnologías",
        body: "Frontend con React, TypeScript y Tailwind CSS. Backend con Node.js, Express y MongoDB. Imágenes en Cloudinary, y despliegue en Vercel y Render.",
      },
    ],
  },
  privacidad: {
    title: "Privacidad",
    sections: [
      {
        heading: "Qué datos guardamos",
        body: "Tu nombre de usuario, tu email y tu contraseña. La contraseña se guarda cifrada y nunca en texto plano. Tu email no se muestra a otros usuarios.",
      },
      {
        heading: "Qué es público",
        body: "Tu nombre de usuario, tus publicaciones, tus comentarios y tus me gusta son visibles para cualquier persona que entre a la aplicación.",
      },
      {
        heading: "Imágenes y sesión",
        body: "Las imágenes que subas se almacenan en un servicio externo de imágenes. Para mantener tu sesión iniciada, guardamos un token en tu navegador, que se elimina al cerrar sesión.",
      },
      {
        heading: "Tus datos",
        body: "Podés eliminar tus publicaciones y comentarios cuando quieras. Para eliminar tu cuenta, escribime desde la página de contacto.",
      },
    ],
  },
  terminos: {
    title: "Términos de uso",
    sections: [
      {
        heading: "Uso respetuoso",
        body: "No publiques contenido ilegal, ofensivo o que no te pertenezca. Las publicaciones y cuentas que incumplan estas reglas pueden moderarse o eliminarse.",
      },
      {
        heading: "Tu contenido",
        body: "Seguís siendo autor de lo que publicás. Al publicarlo, permitís que se muestre dentro de la aplicación.",
      },
      {
        heading: "Proyecto de demostración",
        body: "Anti-Social Net es un proyecto académico y se ofrece sin garantías. Los datos pueden borrarse en cualquier momento, por eso te pedimos que no ingreses información personal real.",
      },
    ],
  },
};

export default function InfoPage({ page }: { page: InfoSlug }) {
  const { title, sections } = PAGES[page];

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:py-12">
      <Button
        variant="outline"
        size="icon"
        aria-label="Volver al inicio"
        render={<Link to="/home" />}
        className="text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
      </Button>

      <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
        {title}
      </h1>

      <div className="flex flex-col gap-6">
        {sections.map((section) => (
          <div key={section.heading} className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {section.heading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {section.body}
            </p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground/70">
        Última actualización: diciembre de 2026.
      </p>
    </section>
  );
}

export const AboutPage = () => <InfoPage page="acerca" />;
export const PrivacyPage = () => <InfoPage page="privacidad" />;
export const TermsPage = () => <InfoPage page="terminos" />;
