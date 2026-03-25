import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import {
  Award,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  MessageCircle,
  Star,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import UsernameModal from "../components/UsernameModal";
import {
  useAddComment,
  useAddReview,
  useAnimeById,
  useCharactersByAnime,
  useCommentsByReview,
  useDownvoteReview,
  useReviewsByAnime,
  useUpvoteReview,
  useVoteCharacter,
} from "../hooks/useQueries";
import type { Character, Comment, Review } from "../hooks/useQueries";
import {
  calcAvgRating,
  formatTimestamp,
  getBookmarks,
  getCover,
  getUserAvatarColor,
  getUsername,
  toggleBookmark,
} from "../utils/helpers";

const STAR_KEYS = ["s1", "s2", "s3", "s4", "s5"];

function StarPicker({
  value,
  onChange,
}: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {Array.from({ length: 10 }).map((_, i) => {
        const v = i + 1;
        const filled = v <= (hovered || value);
        return (
          <button
            type="button"
            key={v}
            onMouseEnter={() => setHovered(v)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(v)}
            className="transition-transform hover:scale-125"
            data-ocid="rating.toggle"
          >
            <Star
              size={20}
              className={
                filled ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
              }
            />
          </button>
        );
      })}
      {value > 0 && (
        <span className="ml-2 text-yellow-400 font-bold self-center">
          {value}/10
        </span>
      )}
    </div>
  );
}

function CommentThread({
  reviewId,
  parentId,
}: { reviewId: bigint; parentId?: bigint }) {
  const { data: allComments = [] } = useCommentsByReview(reviewId);
  const addComment = useAddComment();
  const [replyTo, setReplyTo] = useState<bigint | null>(null);
  const [text, setText] = useState("");
  const [showUsernameModal, setShowUsernameModal] = useState(false);

  const comments = allComments.filter((c) => {
    if (parentId === undefined) return !c.parentCommentId;
    return c.parentCommentId === parentId;
  });

  const handleSubmit = (pId: bigint | null) => {
    const username = getUsername();
    if (!username) {
      setShowUsernameModal(true);
      return;
    }
    if (!text.trim()) return;
    addComment.mutate(
      { reviewId, parentCommentId: pId, username, text: text.trim() },
      {
        onSuccess: () => {
          setText("");
          setReplyTo(null);
          toast.success("Comment posted!");
        },
        onError: () => toast.error("Failed to post comment"),
      },
    );
  };

  return (
    <div
      className={
        parentId !== undefined ? "ml-4 pl-4 border-l border-white/10" : ""
      }
    >
      {comments.map((comment) => (
        <div key={comment.id.toString()} className="mb-3">
          <div className="flex items-start gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
              style={{ background: getUserAvatarColor(comment.username) }}
            >
              {comment.username[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-white">
                  {comment.username}
                </span>
                <span className="text-xs text-gray-500">
                  {formatTimestamp(comment.timestamp)}
                </span>
              </div>
              <p className="text-gray-300 text-sm">{comment.text}</p>
              <button
                type="button"
                onClick={() =>
                  setReplyTo(replyTo === comment.id ? null : comment.id)
                }
                className="text-xs text-purple-400 hover:text-purple-300 mt-1 transition-colors"
                data-ocid="comment.button"
              >
                Reply
              </button>
            </div>
          </div>

          {/* Replies */}
          <CommentThread reviewId={reviewId} parentId={comment.id} />

          {/* Reply form */}
          {replyTo === comment.id && (
            <div className="ml-9 mt-2">
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(comment.id);
                    }
                  }}
                  placeholder="Write a reply..."
                  className="flex-1 px-3 py-1.5 rounded-lg text-sm text-white placeholder-gray-500 outline-none"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                  data-ocid="comment.input"
                />
                <button
                  type="button"
                  onClick={() => handleSubmit(comment.id)}
                  disabled={addComment.isPending}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: "rgba(168,85,247,0.2)",
                    border: "1px solid rgba(168,85,247,0.4)",
                    color: "#a855f7",
                  }}
                  data-ocid="comment.submit_button"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      {/* New comment form (top level only) */}
      {parentId === undefined && (
        <div className="mt-3 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(null);
              }
            }}
            placeholder="Add a comment..."
            className="flex-1 px-3 py-2 rounded-xl text-sm text-white placeholder-gray-500 outline-none"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
            data-ocid="review.input"
          />
          <button
            type="button"
            onClick={() => handleSubmit(null)}
            disabled={addComment.isPending}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-black transition-all"
            style={{
              background: "#a855f7",
              boxShadow: "0 0 12px rgba(168,85,247,0.4)",
            }}
            data-ocid="review.submit_button"
          >
            Post
          </button>
        </div>
      )}

      <UsernameModal
        open={showUsernameModal}
        onClose={(name) => {
          setShowUsernameModal(false);
          if (name) {
            handleSubmit(null);
          }
        }}
      />
    </div>
  );
}

function ReviewCard({
  review,
  isTopReview,
}: { review: Review; isTopReview: boolean }) {
  const [showComments, setShowComments] = useState(false);
  const { data: comments = [] } = useCommentsByReview(
    showComments ? review.id : 0n,
  );
  const upvote = useUpvoteReview();
  const downvote = useDownvoteReview();

  const stars = Math.round((Number(review.rating) / 10) * 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5"
      style={
        isTopReview
          ? {
              border: "1px solid rgba(168,85,247,0.4)",
              boxShadow: "0 0 20px rgba(168,85,247,0.15)",
            }
          : {}
      }
      data-ocid="review.card"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0"
          style={{ background: getUserAvatarColor(review.username) }}
        >
          {review.username[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-semibold text-white">{review.username}</span>
            {isTopReview && (
              <span
                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{
                  background: "rgba(168,85,247,0.2)",
                  color: "#a855f7",
                  border: "1px solid rgba(168,85,247,0.4)",
                }}
              >
                <Award size={10} /> Top Review
              </span>
            )}
            <span className="text-gray-500 text-xs">
              {formatTimestamp(review.timestamp)}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex gap-0.5">
              {STAR_KEYS.map((key, i) => (
                <Star
                  key={key}
                  size={13}
                  className={
                    i < stars
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-600"
                  }
                />
              ))}
            </div>
            <span className="text-yellow-400 text-sm font-bold">
              {review.rating.toString()}/10
            </span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{review.text}</p>
        </div>
      </div>

      <div
        className="flex items-center gap-4 mt-4 pt-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <button
          type="button"
          onClick={() => upvote.mutate(review.id)}
          disabled={upvote.isPending}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400 transition-colors"
          data-ocid="review.toggle"
        >
          <ThumbsUp size={14} /> <span>{review.upvotes.toString()}</span>
        </button>
        <button
          type="button"
          onClick={() => downvote.mutate(review.id)}
          disabled={downvote.isPending}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-400 transition-colors"
          data-ocid="review.toggle"
        >
          <ThumbsDown size={14} /> <span>{review.downvotes.toString()}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-cyan-400 transition-colors ml-auto"
          data-ocid="review.button"
        >
          <MessageCircle size={14} />
          <span>Comments {showComments ? `(${comments.length})` : ""}</span>
          {showComments ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className="pt-4 mt-3"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <CommentThread reviewId={review.id} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CharacterCard({
  char,
  maxVotes,
}: { char: Character; maxVotes: number }) {
  const vote = useVoteCharacter();
  const pct = maxVotes > 0 ? (Number(char.voteCount) / maxVotes) * 100 : 0;

  return (
    <div className="glass-card rounded-2xl p-4" data-ocid="character.card">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black mb-3"
        style={{
          background: `linear-gradient(135deg, ${getUserAvatarColor(char.name)}, rgba(0,0,0,0.5))`,
        }}
      >
        {char.name[0]}
      </div>
      <h4 className="font-bold text-white text-sm mb-0.5">{char.name}</h4>
      <p className="text-xs text-purple-400 mb-1">{char.role}</p>
      <p className="text-xs text-gray-400 mb-3 line-clamp-2">{char.bio}</p>
      <div className="mb-2">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Popularity</span>
          <span>{char.voteCount.toString()} votes</span>
        </div>
        <div
          className="h-1.5 rounded-full"
          style={{ background: "rgba(255,255,255,0.08)" }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #a855f7, #06b6d4)" }}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={() => vote.mutate(char.id)}
        disabled={vote.isPending}
        className="w-full py-1.5 rounded-lg text-xs font-semibold transition-all"
        style={{
          border: "1px solid rgba(168,85,247,0.4)",
          color: "#a855f7",
          background: "rgba(168,85,247,0.08)",
        }}
        data-ocid="character.button"
      >
        ⬆ Vote
      </button>
    </div>
  );
}

export default function AnimeDetailPage() {
  const { id } = useParams({ from: "/anime/$id" });
  const animeId = BigInt(id);

  const { data: anime, isLoading: animeLoading } = useAnimeById(animeId);
  const { data: characters = [], isLoading: charsLoading } =
    useCharactersByAnime(animeId);
  const { data: reviews = [], isLoading: reviewsLoading } =
    useReviewsByAnime(animeId);

  const [sortMode, setSortMode] = useState<"upvoted" | "latest" | "rating">(
    "upvoted",
  );
  const [minRating, setMinRating] = useState(0);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [bookmarked, setBookmarked] = useState(() =>
    getBookmarks().includes(Number(animeId)),
  );

  const addReview = useAddReview();
  const avgRating = calcAvgRating(reviews);

  const topReviewId = useMemo(() => {
    if (reviews.length === 0) return null;
    return reviews.reduce((top, r) => (r.upvotes > top.upvotes ? r : top)).id;
  }, [reviews]);

  const sortedReviews = useMemo(() => {
    let filtered = reviews.filter((r) => Number(r.rating) >= minRating);
    if (sortMode === "upvoted")
      return [...filtered].sort((a, b) => Number(b.upvotes - a.upvotes));
    if (sortMode === "latest")
      return [...filtered].sort((a, b) => Number(b.timestamp - a.timestamp));
    return [...filtered].sort((a, b) => Number(b.rating - a.rating));
  }, [reviews, sortMode, minRating]);

  const maxVotes = characters.reduce(
    (m, c) => Math.max(m, Number(c.voteCount)),
    0,
  );

  const handleSubmitReview = () => {
    const username = getUsername();
    if (!username) {
      setShowUsernameModal(true);
      return;
    }
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    if (!reviewText.trim()) {
      toast.error("Please write a review");
      return;
    }
    addReview.mutate(
      { animeId, username, rating: BigInt(rating), text: reviewText.trim() },
      {
        onSuccess: () => {
          setRating(0);
          setReviewText("");
          toast.success("Review submitted!");
        },
        onError: () => toast.error("Failed to submit review"),
      },
    );
  };

  if (animeLoading) {
    return (
      <div className="min-h-screen" style={{ background: "#0a0a0f" }}>
        <div className="max-w-5xl mx-auto px-4 py-8">
          <Skeleton
            className="h-64 rounded-2xl mb-6 skeleton-shimmer"
            style={{ background: "rgba(255,255,255,0.06)" }}
          />
          <Skeleton
            className="h-8 w-64 mb-4 skeleton-shimmer"
            style={{ background: "rgba(255,255,255,0.06)" }}
          />
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "#0a0a0f" }}
      >
        <div className="text-center" data-ocid="anime.error_state">
          <p className="text-gray-400 text-xl mb-4">Anime not found</p>
          <Link to="/" className="text-purple-400 hover:text-purple-300">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "#0a0a0f" }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          background: "rgba(10,10,15,0.9)",
          backdropFilter: "blur(12px)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            to="/"
            className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-sm"
            data-ocid="nav.link"
          >
            <ChevronLeft size={16} /> Back
          </Link>
          <span className="text-gray-600">|</span>
          <span className="text-white font-semibold truncate">
            {anime.title}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero */}
        <section
          className="mb-10 rounded-3xl overflow-hidden relative"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="absolute inset-0">
            <img
              src={getCover(anime.title)}
              alt=""
              className="w-full h-full object-cover opacity-15"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(120deg, #0a0a0f 55%, transparent 100%)",
              }}
            />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-start gap-6 p-6 sm:p-8">
            <img
              src={getCover(anime.title)}
              alt={anime.title}
              className="w-36 rounded-xl shrink-0"
              style={{ boxShadow: "0 0 30px rgba(168,85,247,0.3)" }}
            />
            <div className="flex-1">
              <h1 className="text-3xl font-black text-white mb-3">
                {anime.title}
              </h1>
              <div className="flex flex-wrap gap-2 mb-4">
                {anime.genres.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full text-xs"
                    style={{
                      border: "1px solid rgba(6,182,212,0.4)",
                      color: "#06b6d4",
                      background: "rgba(6,182,212,0.08)",
                    }}
                  >
                    {g}
                  </span>
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-4">
                {anime.synopsis}
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {STAR_KEYS.map((key, i) => (
                      <Star
                        key={key}
                        size={16}
                        className={
                          i < Math.round((avgRating / 10) * 5)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-600"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-yellow-400 font-bold">
                    {avgRating > 0 ? avgRating.toFixed(1) : "—"}
                  </span>
                  <span className="text-gray-400 text-sm">
                    ({reviews.length} reviews)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const isNow = toggleBookmark(Number(animeId));
                    setBookmarked(isNow);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition-all"
                  style={{
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: bookmarked ? "#a855f7" : "#9ca3af",
                  }}
                  data-ocid="anime.toggle"
                >
                  {bookmarked ? (
                    <BookmarkCheck size={14} />
                  ) : (
                    <Bookmark size={14} />
                  )}
                  {bookmarked ? "Bookmarked" : "Bookmark"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Characters */}
        <section className="mb-10" data-ocid="characters.section">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span className="gradient-text">Characters</span>
          </h2>
          {charsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {["a", "b", "c", "d"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-48 rounded-2xl skeleton-shimmer"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
              ))}
            </div>
          ) : characters.length === 0 ? (
            <p className="text-gray-500" data-ocid="characters.empty_state">
              No characters available
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {characters.map((char, idx) => (
                <motion.div
                  key={char.id.toString()}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  data-ocid={`characters.item.${idx + 1}`}
                >
                  <CharacterCard char={char} maxVotes={maxVotes} />
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Review Form */}
        <section
          className="mb-10 glass-card rounded-2xl p-6"
          data-ocid="review.section"
        >
          <h2 className="text-lg font-bold text-white mb-4">Write a Review</h2>
          <div className="mb-4">
            <span className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
              Your Rating
            </span>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <div className="mb-4">
            <label
              htmlFor="review-textarea"
              className="text-xs text-gray-400 uppercase tracking-wider mb-2 block"
            >
              Your Review
            </label>
            <textarea
              id="review-textarea"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={4}
              placeholder="Share your thoughts about this anime..."
              className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none resize-none"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
              data-ocid="review.textarea"
            />
          </div>
          <button
            type="button"
            onClick={handleSubmitReview}
            disabled={addReview.isPending}
            className="px-6 py-2.5 rounded-xl font-semibold text-black transition-all"
            style={{
              background: "#a855f7",
              boxShadow: "0 0 20px rgba(168,85,247,0.4)",
              opacity: addReview.isPending ? 0.7 : 1,
            }}
            data-ocid="review.submit_button"
          >
            {addReview.isPending ? "Submitting..." : "Submit Review"}
          </button>
        </section>

        {/* Reviews List */}
        <section data-ocid="reviews.section">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold">
              <span className="gradient-text">Reviews</span>
              <span className="text-gray-400 text-base font-normal ml-2">
                ({reviews.length})
              </span>
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              {/* Sort tabs */}
              <div
                className="flex rounded-xl overflow-hidden"
                style={{ border: "1px solid rgba(255,255,255,0.1)" }}
              >
                {(["upvoted", "latest", "rating"] as const).map((mode) => (
                  <button
                    type="button"
                    key={mode}
                    onClick={() => setSortMode(mode)}
                    className="px-3 py-1.5 text-xs font-medium transition-all"
                    style={{
                      background:
                        sortMode === mode
                          ? "rgba(168,85,247,0.2)"
                          : "transparent",
                      color: sortMode === mode ? "#a855f7" : "#9ca3af",
                    }}
                    data-ocid="reviews.tab"
                  >
                    {mode === "upvoted"
                      ? "Most Upvoted"
                      : mode === "latest"
                        ? "Latest"
                        : "Highest Rated"}
                  </button>
                ))}
              </div>
              {/* Min rating filter */}
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl text-xs text-gray-300 outline-none"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
                data-ocid="reviews.select"
              >
                <option value={0}>All Ratings</option>
                {[5, 6, 7, 8, 9].map((v) => (
                  <option key={v} value={v}>
                    {v}+ Stars
                  </option>
                ))}
              </select>
            </div>
          </div>

          {reviewsLoading ? (
            <div className="space-y-4" data-ocid="reviews.loading_state">
              {["a", "b", "c"].map((k) => (
                <Skeleton
                  key={k}
                  className="h-32 rounded-2xl skeleton-shimmer"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
              ))}
            </div>
          ) : sortedReviews.length === 0 ? (
            <div className="text-center py-12" data-ocid="reviews.empty_state">
              <p className="text-gray-500">
                No reviews yet. Be the first to review!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedReviews.map((review, idx) => (
                <div
                  key={review.id.toString()}
                  data-ocid={`reviews.item.${idx + 1}`}
                >
                  <ReviewCard
                    review={review}
                    isTopReview={topReviewId === review.id}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer
        className="mt-16 border-t py-8 text-center"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}
      >
        <p className="text-gray-500 text-sm">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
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
          if (name) handleSubmitReview();
        }}
      />
    </div>
  );
}
