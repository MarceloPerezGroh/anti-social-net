import { apiClient } from "./apiClient";
import type { Comment } from "@/types/comment";
import type { User } from "@/types/user";

// Forma cruda del backend nuevo
interface ApiComment {
  id: string;
  text: string;
  userId: string;
  postId: string;
  createdAt: string;
}

const toComment = (raw: ApiComment, users: User[]): Comment => ({
  id: raw.id,
  content: raw.text,
  createdAt: raw.createdAt,
  userId: raw.userId,
  User: users.find((u) => u.id === raw.userId),
});

export const commentService = {
  getCommentsByPostId: async (postId: string): Promise<Comment[]> => {
    try {
      const [commentsRes, usersRes] = await Promise.all([
        apiClient.get<ApiComment[]>(`/posts/${postId}/comments`),
        apiClient.get<User[]>("/users"),
      ]);
      return commentsRes.data.map((c) => toComment(c, usersRes.data));
    } catch (error) {
      console.error("Error fetching comments:", error);
      return [];
    }
  },

  // El autor lo pone el backend a partir del token; userId solo sirve para armar la respuesta
  createComment: async (
    postId: string,
    content: string,
    userId: string
  ): Promise<Comment> => {
    const { data } = await apiClient.post<ApiComment>(
      `/posts/${postId}/comments`,
      { text: content }
    );
    const { data: user } = await apiClient.get<User>(`/users/${userId}`);
    return toComment(data, [user]);
  },

  delete: async (commentId: string): Promise<void> => {
    await apiClient.delete(`/comments/${commentId}`);
  },
};
