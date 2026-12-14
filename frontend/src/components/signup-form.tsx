import { cn } from "cn";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardShell,
  CardSurface,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRegister } from "@/hooks/useRegister";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NICKNAME_REGEX = /^[\p{L}\p{N}_.-]+$/u;

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { register, isLoading } = useRegister();

  const cleanNickname = nickname.trim();

  const nicknameError =
    cleanNickname === ""
      ? "El usuario es obligatorio."
      : cleanNickname.length < 3 ||
          cleanNickname.length > 30 ||
          !NICKNAME_REGEX.test(cleanNickname)
        ? "Entre 3 y 30 caracteres, sin espacios (letras, números, _ . -)."
        : null;
  const emailError =
    email.trim() === ""
      ? "El email es obligatorio."
      : !EMAIL_REGEX.test(email.trim())
        ? "Ingresá un email válido (por ejemplo: nombre@correo.com)."
        : null;
  const passwordError =
    password === ""
      ? "La contraseña es obligatoria."
      : password.length < 8
        ? "La contraseña debe tener al menos 8 caracteres."
        : null;

  const visibleNicknameError = submitted ? nicknameError : null;
  const visibleEmailError = submitted ? emailError : null;
  const visiblePasswordError = submitted ? passwordError : null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    if (nicknameError || emailError || passwordError) return;
    register(nickname, email, password);
  };

  return (
    <div className={cn("w-full", className)} {...props}>
      <CardShell>
        <CardSurface>
          <CardHeader>
            <CardTitle>Crear cuenta</CardTitle>
            <CardDescription>
              Ingresá tu información a continuación para crear tu cuenta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup>
                <Field data-invalid={visibleNicknameError !== null}>
                  <FieldLabel htmlFor="nickname">Usuario</FieldLabel>
                  <Input
                    id="nickname"
                    type="text"
                    placeholder="Ingresar usuario"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    aria-invalid={visibleNicknameError !== null}
                  />
                  {visibleNicknameError && (
                    <FieldError>{visibleNicknameError}</FieldError>
                  )}
                </Field>
                <Field data-invalid={visibleEmailError !== null}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tucorreo@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={visibleEmailError !== null}
                  />
                  {visibleEmailError && (
                    <FieldError>{visibleEmailError}</FieldError>
                  )}
                </Field>
                <Field data-invalid={visiblePasswordError !== null}>
                  <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={visiblePasswordError !== null}
                  />
                  {visiblePasswordError && (
                    <FieldError>{visiblePasswordError}</FieldError>
                  )}
                </Field>
                <FieldGroup>
                  <Field>
                    <Button type="submit" disabled={isLoading}>
                      Crear cuenta
                    </Button>

                    <FieldDescription className="px-2 text-center sm:px-6">
                      ¿Ya tenés una cuenta?{" "}
                      <Link to="/login">Iniciar sesión</Link>
                    </FieldDescription>

                    <FieldDescription className="px-2 text-center text-xs sm:px-6">
                      Proyecto de demostración: no uses datos personales reales.
                    </FieldDescription>
                  </Field>
                </FieldGroup>
              </FieldGroup>
            </form>
          </CardContent>
        </CardSurface>
      </CardShell>
    </div>
  );
}
