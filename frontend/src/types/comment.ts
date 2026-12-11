import type { User } from "./user";

export interface Comment {
  id: string;
  content: string;
  createdAt?: string;
  userId?: string;
  User?: User;
}
