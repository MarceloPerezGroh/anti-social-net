import { apiClient } from "./apiClient";
import { type User } from "../types/user";

export const userService = {
  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get<User>(`/users/${id}`);
    return data;
  },
  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<User[]>("/users");
      return response.data;
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    }
  },
  // El backend nuevo exige password y responde { mensaje, usuario }
  create: async (
    payload: Omit<User, "id"> & { password: string }
  ): Promise<User> => {
    const { data } = await apiClient.post<{ mensaje: string; usuario: User }>(
      "/users",
      payload
    );
    return data.usuario;
  },
};
