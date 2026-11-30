// content.ts
// Build-time markdown loader. Drop a new .md file into src/content/{projects,blogs}
// and it is picked up automatically — no code changes required.
import matter from "gray-matter";

export interface ProjectData {
  id: string;
  slug: string;
  title: string;
  category: string;
  role: string;
  status: string;
  description: string;
  tools: string[];
  workflow: string[];
  details: { label: string; value: string }[];
  order: number;
  coverImage?: string;
  draft: boolean;
  content: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  updatedAt?: string;
  readTime: string;
  summary: string;
  tags: string[];
  order?: number;
  coverImage?: string;
  draft: boolean;
  content: string;
}

export interface ExperienceData {
  slug: string;
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  order: number;
  highlights: string[];
  draft: boolean;
  description: string;
  content: string;
}

const projectFiles = import.meta.glob("/src/content/projects/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const blogFiles = import.meta.glob("/src/content/blogs/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const experienceFiles = import.meta.glob("/src/content/experiences/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function slugFromPath(path: string) {
  return path.split("/").pop()!.replace(/\.md$/, "");
}

const projects: ProjectData[] = Object.entries(projectFiles)
  .map(([path, raw]) => {
    const slug = slugFromPath(path);
    const { data, content } = matter(raw);
    return {
      slug,
      id: data.id ?? slug,
      title: data.title ?? slug,
      category: data.category ?? "",
      role: data.role ?? "",
      status: data.status ?? "",
      description: data.description ?? "",
      tools: Array.isArray(data.tools) ? data.tools : [],
      workflow: Array.isArray(data.workflow) ? data.workflow : [],
      details: Array.isArray(data.details)
        ? data.details
            .filter(Boolean)
            .map((d: Record<string, unknown>) => ({ label: String(d?.label ?? ""), value: String(d?.value ?? "") }))
        : [],
      order: data.order ?? 0,
      coverImage: data.coverImage,
      draft: data.draft === true,
      content,
    };
  })
  .filter((project) => !project.draft)
  .sort((a, b) => a.order - b.order);

const blogPosts: BlogPost[] = Object.entries(blogFiles)
  .map(([path, raw]) => {
    const slug = slugFromPath(path);
    const { data, content } = matter(raw);
    return {
      slug,
      title: data.title ?? slug,
      category: data.category ?? "",
      date: data.date ?? "",
      updatedAt: data.updatedAt,
      readTime: data.readTime ?? "",
      summary: data.summary ?? "",
      tags: Array.isArray(data.tags) ? data.tags : [],
      order: typeof data.order === "number" && Number.isFinite(data.order) ? data.order : undefined,
      coverImage: data.coverImage,
      draft: data.draft === true,
      content,
    };
  })
  .filter((post) => !post.draft)
  .sort((a, b) => {
    const aHas = typeof a.order === "number";
    const bHas = typeof b.order === "number";
    if (aHas && bHas && a.order !== b.order) return a.order! - b.order!;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });

export function getAllProjects(): ProjectData[] {
  return projects;
}

export function getProjectBySlug(slug: string | undefined): ProjectData | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectPosition(slug: string | undefined) {
  const currentIndex = slug ? projects.findIndex((project) => project.slug === slug) : -1;

  return {
    currentIndex,
    previousSlug: currentIndex > 0 ? projects[currentIndex - 1].slug : null,
    nextSlug: currentIndex >= 0 && currentIndex < projects.length - 1 ? projects[currentIndex + 1].slug : null,
  };
}

export function getAllBlogPosts(): BlogPost[] {
  return blogPosts;
}

export function getBlogBySlug(slug: string | undefined): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getBlogPosition(slug: string | undefined) {
  const currentIndex = slug ? blogPosts.findIndex((post) => post.slug === slug) : -1;

  return {
    currentIndex,
    previousSlug: currentIndex > 0 ? blogPosts[currentIndex - 1].slug : null,
    nextSlug: currentIndex >= 0 && currentIndex < blogPosts.length - 1 ? blogPosts[currentIndex + 1].slug : null,
  };
}

const experiences: ExperienceData[] = Object.entries(experienceFiles)
  .map(([path, raw]) => {
    const slug = slugFromPath(path);
    const { data, content } = matter(raw);
    return {
      slug,
      id: data.id ?? slug,
      company: data.company ?? "",
      role: data.role ?? "",
      period: data.period ?? "",
      location: data.location ?? "",
      order: Number(data.order) || 0,
      highlights: Array.isArray(data.highlights) ? data.highlights : [],
      draft: data.draft === true,
      description: content.trim(),
      content: content.trim(),
    };
  })
  .filter((exp) => !exp.draft)
  .sort((a, b) => a.order - b.order);

export function getAllExperiences(): ExperienceData[] {
  return experiences;
}
