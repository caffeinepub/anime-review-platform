import type { Review } from "../backend.d";

export const COVER_IMAGES: Record<string, string> = {
  "Attack on Titan": "/assets/generated/aot-cover.dim_400x560.jpg",
  "One Piece": "/assets/generated/onepiece-cover.dim_400x560.jpg",
  Naruto: "/assets/generated/naruto-cover.dim_400x560.jpg",
  "Jujutsu Kaisen": "/assets/generated/jjk-cover.dim_400x560.jpg",
};

export function getCover(title: string): string {
  return COVER_IMAGES[title] || "/assets/generated/aot-cover.dim_400x560.jpg";
}

export function getUserAvatarColor(username: string): string {
  const colors = [
    "#a855f7",
    "#06b6d4",
    "#ec4899",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++)
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export function formatTimestamp(ts: bigint): string {
  const date = new Date(Number(ts) / 1_000_000);
  const now = Date.now();
  const diff = now - date.getTime();
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export function calcAvgRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length;
}

export function getBookmarks(): number[] {
  try {
    return JSON.parse(localStorage.getItem("anime_review_bookmarks") || "[]");
  } catch {
    return [];
  }
}

export function setBookmarks(ids: number[]): void {
  localStorage.setItem("anime_review_bookmarks", JSON.stringify(ids));
}

export function toggleBookmark(id: number): boolean {
  const current = getBookmarks();
  const idx = current.indexOf(id);
  if (idx === -1) {
    setBookmarks([...current, id]);
    return true;
  }
  setBookmarks(current.filter((x) => x !== id));
  return false;
}

export function getUsername(): string {
  return localStorage.getItem("anime_review_username") || "";
}

export function getAvatarColor(): string {
  return localStorage.getItem("anime_review_avatar_color") || "#a855f7";
}
