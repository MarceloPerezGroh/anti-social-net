import { Link } from "react-router-dom";

export default function Footer() {
  const linkClass = "underline-offset-4 hover:text-foreground hover:underline";

  return (
    <footer className="mt-12 border-t border-border px-4 py-8 text-center text-muted-foreground">
      <p className="text-sm font-semibold text-foreground">Anti-Social Net</p>
      <p className="mt-1 text-xs">
        Conectá, compartí e interactuá con la comunidad.
      </p>

      <nav
        aria-label="Información"
        className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs"
      >
        <Link to="/acerca" className={linkClass}>
          Acerca de
        </Link>
        <Link to="/acerca#privacidad" className={linkClass}>
          Privacidad
        </Link>
        <Link to="/acerca#terminos" className={linkClass}>
          Términos
        </Link>
        <a
          href="https://marceloperezgroh.vercel.app"
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          Contacto
        </a>
      </nav>

      <p className="mt-4 text-xs">
        © {new Date().getFullYear()} Anti-Social Net · Desarrollado por Marcelo
        Perez Groh
      </p>
      <p className="mt-1 text-[11px] opacity-70">
        Proyecto académico basado en trabajos realizados en UNAHUR.
      </p>
    </footer>
  );
}
