import type { Post, Tag } from "@/types/post";
import type { PostImage } from "@/types/postImage";
import type { User } from "@/types/user";
import { apiClient } from "./apiClient";

// Forma cruda que devuelve el backend nuevo (Mongoose)
interface ApiPost {
  id: string;
  description: string;
  userId: string;
  category?: string | Tag | null; // ID en GET /posts, objeto en GET /posts/:id
  images?: PostImage[];
  tags?: (string | Tag)[]; // IDs en GET /posts, objetos en GET /posts/:id
  createdAt: string;
  updatedAt?: string;
}

const resolveTag = (
  tag: string | Tag | null | undefined,
  allTags: Tag[]
): Tag | undefined =>
  typeof tag === "string"
    ? allTags.find((t) => t.id === tag)
    : (tag ?? undefined);

// Convierte la respuesta del backend nuevo a la forma que usan los componentes.
// Tags = la categoría primero + las etiquetas propias.
const toPost = (raw: ApiPost, user: User | undefined, allTags: Tag[]): Post => {
  const category = resolveTag(raw.category, allTags);
  const customTags = (raw.tags ?? [])
    .map((t) => resolveTag(t, allTags))
    .filter((t): t is Tag => Boolean(t));

  return {
    id: raw.id,
    description: raw.description,
    createdAt: raw.createdAt,
    userId: raw.userId,
    author: user?.nickName,
    User: user,
    category,
    Tags: category ? [category, ...customTags] : customTags,
    PostImages: raw.images ?? [],
  };
};

export const postService = {
  getById: async (id: string): Promise<Post> => {
    const { data: raw } = await apiClient.get<ApiPost>(`/posts/${id}`);
    const { data: user } = await apiClient.get<User>(`/users/${raw.userId}`);
    return toPost(raw, user, []);
  },

  getAll: async (): Promise<Post[]> => {
    const [postsRes, usersRes, tagsRes] = await Promise.all([
      apiClient.get<ApiPost[]>("/posts"),
      apiClient.get<User[]>("/users"),
      apiClient.get<Tag[]>("/tags"),
    ]);
    return postsRes.data.map((raw) =>
      toPost(
        raw,
        usersRes.data.find((u) => u.id === raw.userId),
        tagsRes.data
      )
    );
  },

  // El backend nuevo no filtra por usuario: filtramos acá
  getByUserId: async (userId: string): Promise<Post[]> => {
    const posts = await postService.getAll();
    return posts.filter((p) => p.userId === userId);
  },

  // El backend nuevo no tiene /tags/:id/posts: filtramos acá
  getByTag: async (tagId: string): Promise<Post[]> => {
    const posts = await postService.getAll();
    return posts.filter((p) => p.Tags?.some((t) => t.id === tagId));
  },

  getPostImages: async (postId: string): Promise<PostImage[]> => {
    const response = await apiClient.get<PostImage[]>(
      `/posts/${postId}/images`
    );
    return response.data;
  },

  // El backend solo acepta description + userId + category; las etiquetas propias se agregan después
  createPost: async (payload: {
    description: string;
    userId: string;
    category: string;
    tagIds: string[];
  }): Promise<Post> => {
    const { data: created } = await apiClient.post<ApiPost>("/posts", {
      description: payload.description,
      userId: payload.userId,
      category: payload.category,
    });

    await Promise.all(
      payload.tagIds.map((tagId) =>
        apiClient.post(`/posts/${created.id}/tags/${tagId}`)
      )
    );

    return postService.getById(created.id);
  },

  // Sube un archivo (Multer, campo "image") en vez de mandar una URL
  createPostImage: async (payload: {
    file: File;
    postId: string;
  }): Promise<PostImage> => {
    const formData = new FormData();
    formData.append("image", payload.file);
    const response = await apiClient.post<PostImage>(
      `/posts/${payload.postId}/images`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data;
  },

  // Una sola llamada: el backend borra imágenes, comentarios y el post
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },
};
