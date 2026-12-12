import { useEffect, useState } from "react";
import { useComment } from "@/hooks/useComment";
import { commentService } from "@/services/commentService";
import { postService } from "@/services/postService";
import type { PostWithDetails } from "@/types/postWithDetails";

export const usePostDetail = (postId: string) => {
  const { createComment, deleteComment } = useComment();
  const [post, setPost] = useState<PostWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const validId = Boolean(postId) && /^[0-9a-fA-F]{24}$/.test(postId);

  useEffect(() => {
    if (!validId) return;

    let cancelled = false;

    const loadPost = async () => {
      setLoading(true);
      setError(null);

      try {
        const [basePost, comments, images] = await Promise.all([
          postService.getById(postId),
          commentService.getCommentsByPostId(postId),
          postService.getPostImages(postId),
        ]);

        if (!cancelled) {
          setPost({
            ...basePost,
            comments: comments ?? [],
            images: images ?? [],
          });
        }
      } catch (err) {
        console.error("Error al cargar la publicación:", err);
        if (!cancelled) {
          setPost(null);
          setError("No se pudo cargar la publicación. Intentá nuevamente.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [postId, validId]);

  const refreshComments = async () => {
    const comments = await commentService.getCommentsByPostId(postId);
    setPost((current) =>
      current?.id === postId ? { ...current, comments } : current
    );
  };

  const submitComment = async (comment: string, userId: string) => {
    await createComment(postId, comment, userId);
    await refreshComments();
  };

  const removeComment = async (commentId: string) => {
    const deleted = await deleteComment(commentId);
    if (deleted) await refreshComments();
  };

  if (!validId) {
    return {
      post: null,
      loading: false,
      error: null,
      submitComment,
      removeComment,
    };
  }

  return { post, loading, error, submitComment, removeComment };
};
