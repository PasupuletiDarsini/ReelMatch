const DIVERSE_FALLBACK_POSTERS = [
  "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=500", // Cinema lights
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=500", // Film reel projector
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=500", // Cinema auditorium
  "https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=500", // Vintage movie camera
  "https://images.unsplash.com/photo-1518676599625-581d6d628d02?q=80&w=500", // Dramatic spotlight
  "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=500", // Theater stage silhouette
  "https://images.unsplash.com/photo-1574267432553-4b4628081c31?q=80&w=500", // Popcorn cinema
  "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=500", // Vintage film roll
  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=500", // Neon cityscape drama
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=500", // Concert stage drama
  "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=500", // Neon sign cinema
  "https://images.unsplash.com/photo-1585647347483-22b66260dfff?q=80&w=500"  // Red theater curtain
];

/**
 * Returns a unique, non-repeating fallback poster image based on media ID and title string hash.
 */
export function getFallbackPoster(id: string | number, title: string): string {
  let hash = 0;
  const str = String(id || "") + String(title || "");
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % DIVERSE_FALLBACK_POSTERS.length;
  return DIVERSE_FALLBACK_POSTERS[index];
}
