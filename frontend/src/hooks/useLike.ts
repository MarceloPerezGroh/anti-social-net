import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { postService } from "@/services/postService";

// Maneja el me gusta de un post. Actualiza la pantalla al instante y,
// si el servidor falla, vuelve atrás y avisa.
export const useLike = (postId: string, initialLikes: string[] = []) => {
  const { user } = useAuth();
  const [likes, setLikes] = useState<string[]>(initialLikes);
  const [pending, setPending] = useState(false);

  const liked = user ? likes.includes(user.id) : false;

  const toggleLike = async () => {
    if (!user) {
      toast.error("Iniciá sesión para dar me gusta.");
      return;
    }
    if (pending) return;

    const previous = likes;
    setLikes(
      liked ? likes.filter((id) => id !== user.id) : [...likes, user.id]
    );
    setPending(true);

    try {
      await postService.toggleLike(postId);
    } catch (err) {
      console.error("Error al actualizar el me gusta:", err);
      setLikes(previous);
      toast.error("No se pudo actualizar el me gusta.");
    } finally {
      setPending(false);
    }
  };

  return { liked, likesCount: likes.length, toggleLike };
};
