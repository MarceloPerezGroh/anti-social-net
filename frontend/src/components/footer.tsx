import { Link } from "react-router-dom";
import { Users } from "lucide-react";

type FooterLink = {
  label: string;
  to?: string; // ruta interna
  href?: string; // enlace externo
};

const FOOTER_LINKS: FooterLink[] = [
  { label: "Acerca de", to: "/acerca" },
  { label: "Privacidad", to: "/privacidad" },
  { label: "Términos", to: "/terminos" },
  { label: "Contacto", href: "https://marceloperezgroh.vercel.app" },
];

const AUTHOR_URL = "https://github.com/MarceloPerezGroh";

const linkClass =
  "rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

function FooterItem({ item }: { item: FooterLink }) {
  if (item.to) {
    return (
      <Link to={item.to} className={linkClass}>
        {item.label}
      </Link>
    );
  }

  if (item.href) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer"
        className={linkClass}
      >
        {item.label}
      </a>
    );
  }

  return <span className="cursor-default">{item.label}</span>;
}

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2 text-foreground">
              <Users className="size-5" aria-hidden="true" />
              <span className="text-base font-semibold">Anti-Social Net</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Conectá, compartí e interactuá con la comunidad.
            </p>
          </div>

          <nav aria-label="Información del sitio">
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              {FOOTER_LINKS.map((item) => (
                <li key={item.label}>
                  <FooterItem item={item} />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <hr className="my-8 border-border" />

        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Anti-Social Net. Desarrollado por{" "}
            <a
              href={AUTHOR_URL}
              target="_blank"
              rel="noreferrer"
              className={`${linkClass} underline underline-offset-4`}
            >
              Marcelo Perez Groh
            </a>
            .
          </p>
          <p className="text-muted-foreground/70">
            Proyecto académico basado en trabajos realizados en UNAHUR.
          </p>
        </div>
      </div>
    </footer>
  );
}
