import type { User } from "./user";
import type { Tag } from "./tag";

export type { Tag };

export interface PostImage {
  id: string;
  url: string;
}

export interface Post {
  id: string;
  title?: string;
  description: string;
  author?: string;
  createdAt: string;
  userId: string;
  category?: Tag;
  User?: User;
  Tags?: Tag[];
  PostImages?: PostImage[];
  likes?: string[];
}
