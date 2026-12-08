import { useEffect, useState } from "react";

export type ArtKind = "image" | "gif" | "pdf";

export type ArtItem = {
  id: string;
  name: string;
  title: string;
  description: string;
  category: string;
  path: string;
  kind: ArtKind;
  type: string;
  modified: string;
  order: number | null;
};

export type ArtGallery = {
  updatedAt: string;
  categories: string[];
  items: ArtItem[];
};

// `npm run dev` doesn't run Vercel functions, so dev falls back to the Apps Script endpoint directly.
const DEV_FALLBACK =
  "https://script.google.com/macros/s/AKfycbxNjVZCuA9rlBOTsJQJVgsmksvxszgwTAE0Qx3QbDVlmlom-3tcu_K09fxGS1ZPXI8/exec";

async function fetchJson(url: string): Promise<ArtGallery> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Gallery request failed (${response.status})`);
  const data = (await response.json()) as ArtGallery;
  if (!data || !Array.isArray(data.items)) throw new Error("Unexpected gallery payload");
  return data;
}

let cached: Promise<ArtGallery> | null = null;

export function loadArtGallery(): Promise<ArtGallery> {
  if (!cached) {
    cached = fetchJson("/api/art")
      .catch((error) => (import.meta.env.DEV ? fetchJson(DEV_FALLBACK) : Promise.reject(error)))
      .catch((error) => {
        cached = null; // allow a retry on next mount
        throw error;
      });
  }
  return cached;
}

export type ArtState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: ArtGallery };

export function useArtGallery(enabled = true): ArtState {
  const [state, setState] = useState<ArtState>({ status: "loading" });

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadArtGallery()
      .then((data) => live && setState({ status: "ready", data }))
      .catch(() => live && setState({ status: "error" }));
    return () => {
      live = false;
    };
  }, [enabled]);

  return state;
}

/** Sized preview. GIFs keep the original so they animate; PDFs use Drive's first-page thumbnail. */
export function artSrc(item: ArtItem, width: number): string {
  if (item.kind === "gif") return `https://lh3.googleusercontent.com/d/${item.id}`;
  if (item.kind === "pdf") return `https://drive.google.com/thumbnail?id=${item.id}&sz=w${width}`;
  return `https://lh3.googleusercontent.com/d/${item.id}=w${width}`;
}

/** Still frame for grids (GIFs animate only on hover/focus or in the lightbox). */
export function artStill(item: ArtItem, width: number): string {
  if (item.kind === "gif") return `https://drive.google.com/thumbnail?id=${item.id}&sz=w${width}`;
  return artSrc(item, width);
}

export const artEmbedUrl = (item: ArtItem) => `https://drive.google.com/file/d/${item.id}/preview`;
export const artOriginalUrl = (item: ArtItem) => `https://drive.google.com/file/d/${item.id}/view`;

export const categoryLabel = (category: string) => category.replace(/[-_]/g, " ");

export function shuffleIndexes(length: number, avoidFirst?: number): number[] {
  const order = Array.from({ length }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (length > 1 && order[0] === avoidFirst) [order[0], order[1]] = [order[1], order[0]];
  return order;
}
