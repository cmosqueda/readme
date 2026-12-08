/// <reference types="vite/client" />

declare module "virtual:portfolio-metadata" {
  type BlogPost = import("./lib/content").BlogPost;
  type ExperienceData = import("./lib/content").ExperienceData;
  type ProjectData = import("./lib/content").ProjectData;

  export const blogs: { slug: string; data: Partial<BlogPost> }[];
  export const projects: { slug: string; data: Partial<ProjectData> }[];
  export const experiences: { slug: string; data: Partial<ExperienceData>; description: string }[];
}

declare module "virtual:portfolio-body-loaders" {
  const loaders: Record<string, (() => Promise<{ default: string }>) | undefined>;
  export default loaders;
}
