import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, Star, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { useAllAnime, useReviewsByAnime } from "../hooks/useQueries";
import type { Anime, Review } from "../hooks/useQueries";
import { calcAvgRating, getCover } from "../utils/helpers";

function useAllReviewsForAnime(animeList: Anime[]) {
  const q1 = useReviewsByAnime(animeList[0]?.id ?? 0n);
  const q2 = useReviewsByAnime(animeList[1]?.id ?? 0n);
  const q3 = useReviewsByAnime(animeList[2]?.id ?? 0n);
  const q4 = useReviewsByAnime(animeList[3]?.id ?? 0n);

  return useMemo(() => {
    const map = new Map<string, Review[]>();
    const queries = [q1, q2, q3, q4];
    for (const [i, a] of animeList.entries()) {
      map.set(a.id.toString(), queries[i]?.data || []);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animeList, q1, q2, q3, q4]);
}

export default function LeaderboardPage() {
  const { data: animeList = [], isLoading } = useAllAnime();
  const allReviews = useAllReviewsForAnime(animeList);

  const ranked = useMemo(() => {
    return [...animeList]
      .map((a) => ({
        anime: a,
        reviews: allReviews.get(a.id.toString()) || [],
      }))
      .map(({ anime, reviews }) => ({
        anime,
        reviews,
        avg: calcAvgRating(reviews),
      }))
      .sort((a, b) => b.avg - a.avg || b.reviews.length - a.reviews.length);
  }, [animeList, allReviews]);

  const rankMedal = (rank: number) => {
    if (rank === 1)
      return {
        bg: "linear-gradient(135deg, #f59e0b, #fbbf24)",
        text: "#0a0a0f",
        label: "\uD83E\uDD47",
      };
    if (rank === 2)
      return {
        bg: "linear-gradient(135deg, #9ca3af, #d1d5db)",
        text: "#0a0a0f",
        label: "\uD83E\uDD48",
      };
    if (rank === 3)
      return {
        bg: "linear-gradient(135deg, #cd7c44, #e8a87c)",
        text: "#0a0a0f",
        label: "\uD83E\uDD49",
      };
    return {
      bg: "rgba(255,255,255,0.08)",
      text: "#9ca3af",
      label: rank.toString(),
    };
  };

  const STAR_KEYS = ["s1", "s2", "s3", "s4", "s5"];

  return (
    <div className="min-h-screen" style={{ background: "#0a0a0f" }}>
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          background: "rgba(10,10,15,0.9)",
          backdropFilter: "blur(12px)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            to="/"
            className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-sm"
            data-ocid="nav.link"
          >
            <ChevronLeft size={16} /> Back
          </Link>
          <span className="text-gray-600">|</span>
          <span className="text-xl font-black">
            ⚡ <span className="gradient-text">AniReview</span>
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-3 mb-2">
            <Trophy size={32} className="text-yellow-400" />
            <h1 className="text-4xl font-black gradient-text">Leaderboard</h1>
          </div>
          <p className="text-gray-400">
            Top rated anime ranked by community scores
          </p>
        </motion.div>

        {isLoading ? (
          <div className="space-y-4" data-ocid="leaderboard.loading_state">
            {["a", "b", "c", "d"].map((k) => (
              <Skeleton
                key={k}
                className="h-24 rounded-2xl skeleton-shimmer"
                style={{ background: "rgba(255,255,255,0.06)" }}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {ranked.map(({ anime, reviews, avg }, idx) => {
              const rank = idx + 1;
              const medal = rankMedal(rank);
              return (
                <motion.div
                  key={anime.id.toString()}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  data-ocid={`leaderboard.item.${rank}`}
                >
                  <Link
                    to="/anime/$id"
                    params={{ id: anime.id.toString() }}
                    className="block"
                    data-ocid="leaderboard.link"
                  >
                    <div
                      className="glass-card rounded-2xl p-4 flex items-center gap-4"
                      style={{ transition: "box-shadow 0.3s" }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.boxShadow =
                          rank <= 3 ? "0 0 30px rgba(168,85,247,0.2)" : "";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.boxShadow =
                          "";
                      }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-black shrink-0"
                        style={{ background: medal.bg, color: medal.text }}
                      >
                        {medal.label}
                      </div>
                      <img
                        src={getCover(anime.title)}
                        alt={anime.title}
                        className="w-12 h-16 rounded-lg object-cover shrink-0"
                        loading="lazy"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white text-lg truncate">
                          {anime.title}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {anime.genres.slice(0, 3).map((g) => (
                            <span
                              key={g}
                              className="px-2 py-0.5 rounded-full text-xs"
                              style={{
                                border: "1px solid rgba(6,182,212,0.3)",
                                color: "#06b6d4",
                              }}
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-1 justify-end mb-1">
                          {STAR_KEYS.map((key, i) => (
                            <Star
                              key={key}
                              size={14}
                              className={
                                i < Math.round((avg / 10) * 5)
                                  ? "text-yellow-400 fill-yellow-400"
                                  : "text-gray-600"
                              }
                            />
                          ))}
                        </div>
                        <div className="text-yellow-400 font-black text-xl">
                          {avg > 0 ? avg.toFixed(1) : "\u2014"}
                        </div>
                        <div className="text-gray-400 text-xs">
                          {reviews.length} reviews
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}

        {ranked.length === 0 && !isLoading && (
          <div
            className="text-center py-16"
            data-ocid="leaderboard.empty_state"
          >
            <p className="text-gray-500 text-lg">No anime found</p>
          </div>
        )}
      </main>

      <footer
        className="mt-16 border-t py-8 text-center"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <p className="text-gray-500 text-sm">
          &copy; {new Date().getFullYear()}. Built with &#10084;&#65039; using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
