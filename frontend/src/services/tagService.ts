import { type Tag } from "@/types/tag";
import { apiClient } from "@/services/apiClient";

export const tagService = () => {
  const getAll = async (): Promise<Tag[]> => {
    try {
      const response = await apiClient.get<Tag[]>("/tags");
      return response.data;
    } catch (error) {
      console.error("Error fetching tags:", error);
      throw error;
    }
  };

  // El backend siempre crea etiquetas propias ("custom"); las categorías son fijas
  const create = async (name: string): Promise<Tag> => {
    const { data } = await apiClient.post<Tag>("/tags", { name });
    return data;
  };

  return { getAll, create };
};
