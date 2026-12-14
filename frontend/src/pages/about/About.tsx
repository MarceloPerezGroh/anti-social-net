import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function About() {
  const { hash } = useLocation();

  // Permite entrar directo a #privacidad o #terminos
  useEffect(() => {
    if (!hash) return;
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-8 sm:py-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold text-foreground">Acerca de</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Anti-Social Net es una red social para compartir momentos y etiquetas
          de forma simple. Es un proyecto académico y de portfolio desarrollado
          por Marcelo Perez Groh, basado en trabajos realizados en UNAHUR.
        </p>
      </div>

      <div id="privacidad" className="flex scroll-mt-24 flex-col gap-3">
        <h2 className="text-xl font-semibold text-foreground">Privacidad</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Guardamos tu nombre de usuario, tu email y tu contraseña (cifrada,
          nunca en texto plano). Tu email no se muestra a otros usuarios. Las
          imágenes que subas se almacenan en un servicio externo de imágenes.
          Podés eliminar tus publicaciones y comentarios cuando quieras; para
          eliminar tu cuenta, escribime desde la página de contacto.
        </p>
      </div>

      <div id="terminos" className="flex scroll-mt-24 flex-col gap-3">
        <h2 className="text-xl font-semibold text-foreground">Términos</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sé respetuoso y no publiques contenido ilegal, ofensivo o que no te
          pertenezca. Las cuentas y publicaciones pueden moderarse o eliminarse.
          Este es un proyecto de demostración y se ofrece sin garantías: no
          ingreses datos personales reales.
        </p>
      </div>
    </section>
  );
}
