import { userService } from "@/services/userService";
import { isAxiosError } from "axios";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const login = async (nickname: string, password: string) => {
    const trimmedNickname = nickname.trim();
    if (trimmedNickname === "") {
      toast.error("El campo de usuario no puede estar vacío.");
      return;
    }
    if (password === "") {
      toast.error("La contraseña no puede estar vacía.");
      return;
    }
    try {
      setIsLoading(true);
      const { token, user } = await userService.login(
        trimmedNickname,
        password
      );
      loginUser(user, token);
      toast.success(`¡Bienvenido, ${user.nickName}!`);
      navigate("/home");
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        toast.error("Usuario o contraseña incorrectos.");
      } else {
        console.error("Error during login:", error);
        toast.error(
          "Ocurrió un error durante el inicio de sesión. Por favor, inténtalo de nuevo."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading };
};
