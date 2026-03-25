import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Comment {
    id: bigint;
    username: string;
    parentCommentId?: bigint;
    text: string;
    timestamp: bigint;
    reviewId: bigint;
}
export interface Character {
    id: bigint;
    bio: string;
    voteCount: bigint;
    name: string;
    role: string;
    animeId: bigint;
}
export interface Review {
    id: bigint;
    upvotes: bigint;
    username: string;
    text: string;
    animeId: bigint;
    timestamp: bigint;
    rating: bigint;
    downvotes: bigint;
}
export interface Anime {
    id: bigint;
    title: string;
    coverImage: string;
    synopsis: string;
    genres: Array<string>;
}
export interface backendInterface {
    addAnime(title: string, synopsis: string, genres: Array<string>, coverImage: string): Promise<Anime>;
    addCharacter(animeId: bigint, name: string, role: string, bio: string): Promise<Character>;
    addComment(reviewId: bigint, parentCommentId: bigint | null, username: string, text: string): Promise<Comment>;
    addCommentSuggestion(reviewId: bigint, parentCommentId: bigint | null, username: string, text: string): Promise<Comment>;
    addReview(animeId: bigint, username: string, rating: bigint, text: string): Promise<Review>;
    addReviewSuggestion(animeId: bigint, username: string, rating: bigint, text: string): Promise<Review>;
    downvoteReview(reviewId: bigint): Promise<Review | null>;
    getAllAnime(): Promise<Array<Anime>>;
    getAnimeById(id: bigint): Promise<Anime | null>;
    getCharactersByAnime(animeId: bigint): Promise<Array<Character>>;
    getCommentsByReview(reviewId: bigint): Promise<Array<Comment>>;
    getPopularCharacters(): Promise<Array<Character>>;
    getReviewsByAnime(animeId: bigint): Promise<Array<Review>>;
    getTopRatedReviews(): Promise<Array<Review>>;
    upvoteReview(reviewId: bigint): Promise<Review | null>;
    voteCharacter(characterId: bigint): Promise<Character | null>;
}
