import { useState } from "react";
import { toast } from "sonner";
import { postService } from "@/services/postService";

export const useDeletePost = () => {
  const [isDeleting, setIsDeleting] = useState(false);

  const deletePost = async (postId: string): Promise<boolean> => {
    const confirmed = window.confirm(
      "¿Eliminar esta publicación? También se borran sus comentarios."
    );
    if (!confirmed) return false;

    try {
      setIsDeleting(true);
      await postService.delete(postId);
      window.dispatchEvent(new Event("posts:updated"));
      toast.success("Publicación eliminada.");
      return true;
    } catch (error) {
      console.error("Error al eliminar la publicación:", error);
      toast.error("No se pudo eliminar la publicación. Intentá nuevamente.");
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  return { deletePost, isDeleting };
};
