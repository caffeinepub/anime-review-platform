import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Anime, Character, Comment, Review } from "../backend.d";
import { useActor } from "./useActor";

export type { Anime, Character, Comment, Review };

export function useAllAnime() {
  const { actor, isFetching } = useActor();
  return useQuery<Anime[]>({
    queryKey: ["anime"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAnime();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAnimeById(id: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Anime | null>({
    queryKey: ["anime", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAnimeById(id);
    },
    enabled: !!actor && !isFetching && id > 0n,
  });
}

export function useCharactersByAnime(animeId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Character[]>({
    queryKey: ["characters", animeId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCharactersByAnime(animeId);
    },
    enabled: !!actor && !isFetching && animeId > 0n,
  });
}

export function useReviewsByAnime(animeId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Review[]>({
    queryKey: ["reviews", animeId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReviewsByAnime(animeId);
    },
    enabled: !!actor && !isFetching && animeId > 0n,
  });
}

export function useCommentsByReview(reviewId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Comment[]>({
    queryKey: ["comments", reviewId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCommentsByReview(reviewId);
    },
    enabled: !!actor && !isFetching && reviewId > 0n,
  });
}

export function useAddReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      animeId,
      username,
      rating,
      text,
    }: { animeId: bigint; username: string; rating: bigint; text: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addReview(animeId, username, rating, text);
    },
    onSuccess: (data: Review) => {
      queryClient.invalidateQueries({
        queryKey: ["reviews", data.animeId.toString()],
      });
    },
  });
}

export function useUpvoteReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.upvoteReview(reviewId);
    },
    onSuccess: (data: Review | null) => {
      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["reviews", data.animeId.toString()],
        });
      }
    },
  });
}

export function useDownvoteReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.downvoteReview(reviewId);
    },
    onSuccess: (data: Review | null) => {
      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["reviews", data.animeId.toString()],
        });
      }
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reviewId,
      parentCommentId,
      username,
      text,
    }: {
      reviewId: bigint;
      parentCommentId: bigint | null;
      username: string;
      text: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addComment(reviewId, parentCommentId, username, text);
    },
    onSuccess: (data: Comment) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", data.reviewId.toString()],
      });
    },
  });
}

export function useVoteCharacter() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (characterId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.voteCharacter(characterId);
    },
    onSuccess: (data: Character | null) => {
      if (data) {
        queryClient.invalidateQueries({
          queryKey: ["characters", data.animeId.toString()],
        });
      }
    },
  });
}
