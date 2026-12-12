import { commentService } from "@/services/commentService";
import { toast } from "sonner";

export const useComment = () => {
  const createComment = async (
    postId: string,
    content: string,
    userId: string
  ) => {
    try {
      const created = await commentService.createComment(
        postId,
        content,
        userId
      );
      toast.success("Comentario creado con éxito");
      return created;
    } catch (error) {
      console.error("Error creating comment:", error);
      toast.error("No se pudo crear el comentario. Intentá nuevamente.");
      throw error;
    }
  };

  const deleteComment = async (commentId: string): Promise<boolean> => {
    if (!window.confirm("¿Eliminar este comentario?")) return false;

    try {
      await commentService.delete(commentId);
      toast.success("Comentario eliminado.");
      return true;
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("No se pudo eliminar el comentario. Intentá nuevamente.");
      return false;
    }
  };

  return { createComment, deleteComment };
};
