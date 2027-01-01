export interface BlogPost {
  _id: string;
  title: string;
  /** Saved URL slug; falls back to one built from the title. */
  slug?: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  tags?: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
