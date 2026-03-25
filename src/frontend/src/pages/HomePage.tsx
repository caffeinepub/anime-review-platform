import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  BookmarkCheck,
  Menu,
  Search,
  Star,
  Trophy,
  User,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import UsernameModal from "../components/UsernameModal";
import { useAllAnime, useReviewsByAnime } from "../hooks/useQueries";
import type { Anime, Review } from "../hooks/useQueries";
import {
  calcAvgRating,
  getBookmarks,
  getCover,
  getUsername,
  toggleBookmark,
} from "../utils/helpers";

function AnimeCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <Skeleton
        className="w-full h-56 skeleton-shimmer"
        style={{ background: "rgba(255,255,255,0.06)" }}
      />
      <div className="p-4">
        <Skeleton
          className="h-5 w-3/4 mb-2 skeleton-shimmer"
          style={{ background: "rgba(255,255,255,0.06)" }}
        />
        <Skeleton
          className="h-4 w-1/2 skeleton-shimmer"
          style={{ background: "rgba(255,255,255,0.06)" }}
        />
      </div>
    </div>
  );
}

function AnimeCardWithReviews({
  anime,
  allReviews,
}: { anime: Anime; allReviews: Map<string, Review[]> }) {
  const reviews = allReviews.get(anime.id.toString()) || [];
  const avg = calcAvgRating(reviews);
  const [bookmarked, setBookmarked] = useState(() =>
    getBookmarks().includes(Number(anime.id)),
  );

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    const isNowBookmarked = toggleBookmark(Number(anime.id));
    setBookmarked(isNowBookmarked);
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      data-ocid="anime.card"
    >
      <Link
        to="/anime/$id"
        params={{ id: anime.id.toString() }}
        className="block"
      >
        <div
          className="glass-card rounded-2xl overflow-hidden cursor-pointer group"
          style={{ transition: "box-shadow 0.3s" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow =
              "0 0 30px rgba(168,85,247,0.25)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow = "";
          }}
        >
          <div className="relative">
            <img
              src={getCover(anime.title)}
              alt={anime.title}
              className="w-full h-56 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <button
              type="button"
              onClick={handleBookmark}
              className="absolute top-3 right-3 p-1.5 rounded-lg transition-all"
              style={{
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(4px)",
              }}
              data-ocid="anime.toggle"
            >
              {bookmarked ? (
                <BookmarkCheck size={16} className="text-purple-400" />
              ) : (
                <Bookmark size={16} className="text-gray-400" />
              )}
            </button>
            {avg > 0 && (
              <div
                className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-lg"
                style={{
                  background: "rgba(0,0,0,0.7)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="text-yellow-400 text-xs font-bold">
                  {avg.toFixed(1)}
                </span>
                <span className="text-gray-400 text-xs">
                  ({reviews.length})
                </span>
              </div>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-bold text-white mb-2 group-hover:text-purple-300 transition-colors line-clamp-1">
              {anime.title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {anime.genres.slice(0, 3).map((g) => (
                <span
                  key={g}
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    border: "1px solid rgba(6,182,212,0.3)",
                    color: "#06b6d4",
                    background: "rgba(6,182,212,0.08)",
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function useAllReviews(animeList: Anime[]) {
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

export default function HomePage() {
  const { data: animeList, isLoading } = useAllAnime();
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [username, setUsername] = useState(getUsername);

  const allReviews = useAllReviews(animeList || []);

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const a of animeList || []) {
      for (const g of a.genres) set.add(g);
    }
    return ["All", ...Array.from(set).sort()];
  }, [animeList]);

  const filteredAnime = useMemo(() => {
    return (animeList || []).filter((a) => {
      const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
      const matchGenre =
        activeGenre === "All" || a.genres.includes(activeGenre);
      return matchSearch && matchGenre;
    });
  }, [animeList, search, activeGenre]);

  const topRated = useMemo(() => {
    return [...(animeList || [])]
      .sort(
        (a, b) =>
          calcAvgRating(allReviews.get(b.id.toString()) || []) -
          calcAvgRating(allReviews.get(a.id.toString()) || []),
      )
      .slice(0, 4);
  }, [animeList, allReviews]);

  const trending = useMemo(() => {
    return [...(animeList || [])].sort(
      (a, b) =>
        (allReviews.get(b.id.toString()) || []).length -
        (allReviews.get(a.id.toString()) || []).length,
    )[0];
  }, [animeList, allReviews]);

  const trendingReviews = allReviews.get(trending?.id.toString() || "") || [];
  const trendingAvg = calcAvgRating(trendingReviews);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link
            to="/"
            className="text-xl font-black gradient-text shrink-0"
            data-ocid="nav.link"
          >
            ⚡ AniReview
          </Link>
          <div className="flex-1 max-w-sm relative hidden sm:block">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search anime..."
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
              data-ocid="nav.search_input"
            />
          </div>
          <nav className="hidden md:flex items-center gap-1 ml-auto">
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all"
              data-ocid="nav.link"
            >
              Home
            </Link>
            <Link
              to="/leaderboard"
              className="px-3 py-1.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all"
              data-ocid="nav.link"
            >
              Leaderboard
            </Link>
            <button
              type="button"
              onClick={() => setShowUsernameModal(true)}
              className="ml-2 flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition-all"
              style={{
                background: username
                  ? "rgba(168,85,247,0.15)"
                  : "rgba(255,255,255,0.06)",
                border: "1px solid rgba(168,85,247,0.3)",
              }}
              data-ocid="nav.button"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  background: username ? "#a855f7" : "rgba(255,255,255,0.1)",
                }}
              >
                {username ? username[0].toUpperCase() : <User size={12} />}
              </div>
              <span className="text-gray-300">{username || "Sign In"}</span>
            </button>
          </nav>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden ml-auto text-gray-400"
            data-ocid="nav.toggle"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div
            className="md:hidden border-t px-4 py-3 flex flex-col gap-2"
            style={{
              borderColor: "rgba(255,255,255,0.06)",
              background: "rgba(10,10,15,0.95)",
            }}
          >
            <div className="relative mb-2">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search anime..."
                className="w-full pl-9 pr-4 py-2 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
                data-ocid="mobile.search_input"
              />
            </div>
            <Link
              to="/"
              className="px-3 py-2 rounded-lg text-sm text-gray-300"
              onClick={() => setMenuOpen(false)}
              data-ocid="mobile.link"
            >
              Home
            </Link>
            <Link
              to="/leaderboard"
              className="px-3 py-2 rounded-lg text-sm text-gray-300"
              onClick={() => setMenuOpen(false)}
              data-ocid="mobile.link"
            >
              Leaderboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setShowUsernameModal(true);
                setMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-sm text-left text-purple-400"
              data-ocid="mobile.button"
            >
              {username || "Sign In"}
            </button>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {trending && !isLoading && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 rounded-3xl overflow-hidden relative"
            style={{
              border: "1px solid rgba(168,85,247,0.3)",
              boxShadow: "0 0 60px rgba(168,85,247,0.15)",
            }}
            data-ocid="hero.section"
          >
            <div className="absolute inset-0">
              <img
                src={getCover(trending.title)}
                alt=""
                className="w-full h-full object-cover opacity-20"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(120deg, #0a0a0f 50%, transparent 100%)",
                }}
              />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 p-6 md:p-10">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest mb-3 block">
                  🔥 Trending Now
                </span>
                <h1 className="text-3xl md:text-5xl font-black text-white mb-3 leading-tight">
                  {trending.title}
                </h1>
                <div className="flex flex-wrap gap-2 mb-4">
                  {trending.genres.map((g) => (
                    <span
                      key={g}
                      className="px-3 py-1 rounded-full text-xs"
                      style={{
                        border: "1px solid rgba(6,182,212,0.4)",
                        color: "#06b6d4",
                        background: "rgba(6,182,212,0.1)",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-2 line-clamp-3">
                  {trending.synopsis}
                </p>
                {trendingAvg > 0 && (
                  <div className="flex items-center gap-2 mb-6">
                    <Star
                      size={16}
                      className="text-yellow-400 fill-yellow-400"
                    />
                    <span className="text-yellow-400 font-bold">
                      {trendingAvg.toFixed(1)}
                    </span>
                    <span className="text-gray-400 text-sm">
                      ({trendingReviews.length} reviews)
                    </span>
                  </div>
                )}
                <div className="flex gap-3">
                  <Link
                    to="/anime/$id"
                    params={{ id: trending.id.toString() }}
                    className="px-5 py-2.5 rounded-xl font-semibold text-black text-sm transition-all"
                    style={{
                      background: "#06b6d4",
                      boxShadow: "0 0 20px rgba(6,182,212,0.4)",
                    }}
                    data-ocid="hero.primary_button"
                  >
                    View Anime
                  </Link>
                  <Link
                    to="/anime/$id"
                    params={{ id: trending.id.toString() }}
                    className="px-5 py-2.5 rounded-xl text-sm transition-all"
                    style={{
                      border: "1px solid rgba(168,85,247,0.5)",
                      color: "#a855f7",
                    }}
                    data-ocid="hero.secondary_button"
                  >
                    Read Reviews
                  </Link>
                </div>
              </div>
              <img
                src={getCover(trending.title)}
                alt={trending.title}
                className="w-40 md:w-52 rounded-2xl shrink-0 hidden sm:block"
                style={{ boxShadow: "0 0 40px rgba(168,85,247,0.3)" }}
              />
            </div>
          </motion.section>
        )}

        {isLoading && (
          <div
            className="mb-10 rounded-3xl skeleton-shimmer h-64"
            style={{ background: "rgba(255,255,255,0.04)" }}
          />
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-6" data-ocid="genre.tab">
              {genres.map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => setActiveGenre(g)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    border:
                      activeGenre === g
                        ? "1px solid #06b6d4"
                        : "1px solid rgba(255,255,255,0.15)",
                    color: activeGenre === g ? "#06b6d4" : "#9ca3af",
                    background:
                      activeGenre === g ? "rgba(6,182,212,0.1)" : "transparent",
                  }}
                  data-ocid="genre.toggle"
                >
                  {g}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {["a", "b", "c", "d"].map((k) => (
                  <AnimeCardSkeleton key={k} />
                ))}
              </div>
            ) : filteredAnime.length === 0 ? (
              <div className="text-center py-16" data-ocid="anime.empty_state">
                <p className="text-gray-500 text-lg">
                  No anime found matching your search
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredAnime.map((anime, idx) => (
                  <motion.div
                    key={anime.id.toString()}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    data-ocid={`anime.item.${idx + 1}`}
                  >
                    <AnimeCardWithReviews
                      anime={anime}
                      allReviews={allReviews}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <aside className="hidden lg:block w-72 shrink-0">
            <div className="glass-card rounded-2xl p-5 sticky top-20">
              <div className="flex items-center gap-2 mb-4">
                <Trophy size={18} className="text-yellow-400" />
                <h2 className="font-bold text-white">Top Rated</h2>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  {["a", "b", "c", "d"].map((k) => (
                    <Skeleton
                      key={k}
                      className="h-14 skeleton-shimmer"
                      style={{ background: "rgba(255,255,255,0.06)" }}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {topRated.map((anime, i) => {
                    const avg = calcAvgRating(
                      allReviews.get(anime.id.toString()) || [],
                    );
                    const rankColors = [
                      "#f59e0b",
                      "#9ca3af",
                      "#cd7c44",
                      "rgba(255,255,255,0.2)",
                    ];
                    return (
                      <Link
                        key={anime.id.toString()}
                        to="/anime/$id"
                        params={{ id: anime.id.toString() }}
                        className="flex items-center gap-3 p-2.5 rounded-xl transition-all hover:bg-white/5 block"
                        data-ocid={`leaderboard.item.${i + 1}`}
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                          style={{
                            background: rankColors[i],
                            color: i < 3 ? "#0a0a0f" : "#fff",
                          }}
                        >
                          {i + 1}
                        </div>
                        <img
                          src={getCover(anime.title)}
                          alt=""
                          className="w-8 h-10 rounded object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {anime.title}
                          </p>
                          <div className="flex items-center gap-1">
                            <Star
                              size={10}
                              className="text-yellow-400 fill-yellow-400"
                            />
                            <span className="text-yellow-400 text-xs">
                              {avg > 0 ? avg.toFixed(1) : "\u2014"}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
              <Link
                to="/leaderboard"
                className="mt-4 block text-center text-xs text-purple-400 hover:text-purple-300 transition-colors"
                data-ocid="leaderboard.link"
              >
                View Full Leaderboard &#8594;
              </Link>
            </div>
          </aside>
        </div>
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

      <UsernameModal
        open={showUsernameModal}
        onClose={(name) => {
          setShowUsernameModal(false);
          if (name) setUsername(name);
        }}
      />
    </div>
  );
}
