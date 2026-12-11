import { useEffect, useMemo, useState } from "react";
import { type Tag } from "@/types/tag";
import { tagService } from "@/services/tagService";

export const useTag = () => {
  const [allTags, setAllTags] = useState<Tag[]>([]);

  useEffect(() => {
    tagService()
      .getAll()
      .then(setAllTags)
      .catch((error) => console.error("Error al cargar las etiquetas:", error));
  }, []);

  const categories = useMemo(
    () => allTags.filter((tag) => tag.type === "category"),
    [allTags]
  );
  const customTags = useMemo(
    () => allTags.filter((tag) => tag.type !== "category"),
    [allTags]
  );
  const tagNames = useMemo(
    () => customTags.map((tag) => tag.name),
    [customTags]
  );

  // `tags` = todas (la usa Home para mostrar el nombre del filtro activo)
  return { tags: allTags, allTags, categories, customTags, tagNames };
};
