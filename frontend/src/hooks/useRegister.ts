import { userService } from "@/services/userService";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const useRegister = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const register = async (
    nickname: string,
    email: string,
    password: string
  ) => {
    const cleanNickname = nickname.trim();
    const cleanEmail = email.trim();

    if (cleanNickname === "") {
      toast.error("El campo de usuario no puede estar vacío.");
      return;
    }
    if (
      cleanNickname.length < 3 ||
      cleanNickname.length > 30 ||
      !/^[\p{L}\p{N}_.-]+$/u.test(cleanNickname)
    ) {
      toast.error(
        "El usuario debe tener entre 3 y 30 caracteres, sin espacios (solo letras, números, _ . -)."
      );
      return;
    }
    if (cleanEmail === "") {
      toast.error("El campo de correo electrónico no puede estar vacío.");
      return;
    }
    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    try {
      setIsLoading(true);
      await userService.create({
        nickName: cleanNickname,
        email: cleanEmail,
        password,
      });
      toast.success(`¡Usuario ${cleanNickname} registrado exitosamente!`);
      navigate("/login");
    } catch (error) {
      console.error(error);
      const data = isAxiosError<{ message?: string; error?: string }>(error)
        ? error.response?.data
        : undefined;
      toast.error(
        data?.message || data?.error || "Error al registrar el usuario."
      );
    } finally {
      setIsLoading(false);
    }
  };
  return { register, isLoading };
};
