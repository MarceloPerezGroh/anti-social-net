export type TagType = "category" | "custom";

export interface Tag {
  id: string;
  name: string;
  type?: TagType;
}
