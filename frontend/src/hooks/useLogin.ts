import { userService } from "@/services/userService";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export const useLogin = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  // TEMPORAL: el backend nuevo todavía no tiene endpoint de login,
  // así que no se verifica la contraseña. Reemplazar antes de publicar.
  const login = async (nickname: string, _password: string) => {
    const trimmedNickname = nickname.trim();
    if (trimmedNickname === "") {
      toast.error("El campo de usuario no puede estar vacío.");
      return;
    }
    try {
      setIsLoading(true);
      const users = await userService.getAllUsers();
      const user = users.find((u) => u.nickName === trimmedNickname);
      if (user) {
        loginUser(user);
        toast.success(`¡Bienvenido, ${user.nickName}!`);
        navigate("/home");
      } else {
        toast.error("El usuario no existe.");
      }
    } catch (error) {
      console.error("Error during login:", error);
      toast.error(
        "Ocurrió un error durante el inicio de sesión. Por favor, inténtalo de nuevo."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading };
};
