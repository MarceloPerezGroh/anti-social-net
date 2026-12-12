import { useState } from "react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { useTag } from "@/hooks/useTag";
import { postService } from "@/services/postService";
import { tagService } from "@/services/tagService";

type CreatePostInput = {
  description: string;
  images: File[];
  category: string;
  tags: string[];
};

export const useCreatePost = () => {
  const { user } = useAuth();
  const { allTags } = useTag();
  const [isCreating, setIsCreating] = useState(false);

  // Convierte los nombres de etiquetas propias en ids; las que no existen se crean.
  const resolveTagIds = async (names: string[]): Promise<string[]> => {
    const api = tagService();
    const ids: string[] = [];

    for (const name of names) {
      const existing = allTags.find(
        (tag) => tag.type !== "category" && tag.name === name
      );
      if (existing) {
        ids.push(existing.id);
        continue;
      }

      try {
        const created = await api.create(name);
        ids.push(created.id);
      } catch (error) {
        // Puede que alguien la haya creado recién: la buscamos de nuevo
        const fresh = await api.getAll();
        const found = fresh.find(
          (tag) => tag.type !== "category" && tag.name === name
        );
        if (!found) throw error;
        ids.push(found.id);
      }
    }

    return ids;
  };

  const createPost = async ({
    description,
    images,
    category,
    tags,
  }: CreatePostInput) => {
    if (!user) {
      toast.error("Debés iniciar sesión para crear una publicación.");
      return false;
    }

    try {
      setIsCreating(true);

      const tagIds = await resolveTagIds(tags);

      // El autor lo identifica el backend con el token
      const createdPost = await postService.createPost({
        description: description.trim(),
        category,
        tagIds,
      });

      // Una por una: Multer nombra los archivos con Date.now(),
      // y subidas en paralelo podrían pisarse entre sí.
      for (const file of images) {
        await postService.createPostImage({ file, postId: createdPost.id });
      }

      window.dispatchEvent(new Event("posts:updated"));
      toast.success("¡Publicación creada con éxito!");
      return true;
    } catch (error) {
      console.error("Error al crear la publicación:", error);
      toast.error(
        "No se pudo crear la publicación. Por favor, intentá nuevamente."
      );
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  return { createPost, isCreating };
};
