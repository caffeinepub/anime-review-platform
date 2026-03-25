# Anime Review Platform

## Current State
New project with no existing application files.

## Requested Changes (Diff)

### Add
- Full-stack anime review platform with Motoko backend and React/TypeScript frontend
- Backend stores: anime metadata, reviews, comments, character votes
- 4 seeded anime: Attack on Titan, One Piece, Naruto, Jujutsu Kaisen with characters
- Home page: hero, trending section, top-rated leaderboard, genre filter chips, search bar
- Anime detail page: overview, characters, rating widget (1-10), reviews section
- Leaderboard page: ranked list sorted by average rating
- Reviews: username, rating (1-10), text, upvotes/downvotes, timestamp, top review badge
- Comments: threaded replies (one level nesting), collapse/expand, reply count
- Character popularity voting with vote count and animated bar
- Username prompt (localStorage, no auth) with avatar color/icon
- Bookmarks stored in localStorage
- Genre filter chips, real-time search
- Dark neon UI: deep dark bg, purple/cyan/pink neon accents, glassmorphism cards, glow effects
- Mobile-first responsive layout with hamburger nav
- Skeleton loading states

### Modify
- Nothing (new project)

### Remove
- Nothing (new project)

## Implementation Plan
1. Select no additional Caffeine components (no auth/storage needed beyond basic canister)
2. Generate Motoko backend with:
   - Anime type: id, title, synopsis, genres, coverImage, characters[]
   - Character type: id, animeId, name, role, bio, voteCount
   - Review type: id, animeId, username, rating, text, upvotes, downvotes, timestamp
   - Comment type: id, reviewId, parentCommentId?, username, text, timestamp
   - Queries: getAnime, getAnimeById, getReviews, getComments, getLeaderboard
   - Mutations: addReview, voteReview, addComment, voteCharacter
   - Seed function called on first deploy
3. Frontend pages: Home, AnimeDetail, Leaderboard
4. Components: NavBar (hamburger mobile), AnimeCard (glassmorphism), ReviewCard, CommentThread, CharacterCard, RatingWidget, GenreChips, SearchBar, SkeletonLoader
5. localStorage: username, avatar, bookmarks
