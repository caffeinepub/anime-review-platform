import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

actor {
  public type Anime = {
    id : Nat;
    title : Text;
    synopsis : Text;
    genres : [Text];
    coverImage : Text;
  };

  public type Character = {
    id : Nat;
    animeId : Nat;
    name : Text;
    role : Text;
    bio : Text;
    voteCount : Nat;
  };

  public type Review = {
    id : Nat;
    animeId : Nat;
    username : Text;
    rating : Nat;
    text : Text;
    upvotes : Nat;
    downvotes : Nat;
    timestamp : Int;
  };

  public type Comment = {
    id : Nat;
    reviewId : Nat;
    parentCommentId : ?Nat;
    username : Text;
    text : Text;
    timestamp : Int;
  };

  module Review {
    public func compareByVotes(a : Review, b : Review) : Order.Order {
      Nat.compare((b.upvotes + 1) / (b.downvotes + 1), (a.upvotes + 1) / (a.downvotes + 1));
    };
  };

  module Character {
    public func compareByVotes(a : Character, b : Character) : Order.Order {
      Nat.compare(b.voteCount, a.voteCount);
    };
  };

  var animeIdCounter = 0;
  var characterIdCounter = 0;
  var reviewIdCounter = 0;
  var commentIdCounter = 0;

  let anime = Map.empty<Nat, Anime>();
  let characters = Map.empty<Nat, Character>();
  let reviews = Map.empty<Nat, Review>();
  let comments = Map.empty<Nat, Comment>();

  // Seed data on first deploy
  func seedData() {
    if (anime.isEmpty()) {
      // Add anime with back-to-back ids
      let attackOnTitan : Anime = {
        id = 1;
        title = "Attack on Titan";
        synopsis = "Humanity fights against Titans for survival.";
        genres = ["Action", "Drama", "Fantasy"];
        coverImage = "https://example.com/attack-on-titan.jpg";
      };
      let onePiece : Anime = {
        id = 2;
        title = "One Piece";
        synopsis = "Luffy's quest to become the Pirate King.";
        genres = ["Action", "Adventure", "Comedy", "Fantasy"];
        coverImage = "https://example.com/one-piece.jpg";
      };
      let naruto : Anime = {
        id = 3;
        title = "Naruto";
        synopsis = "A young ninja's journey to become Hokage.";
        genres = ["Action", "Adventure", "Comedy"];
        coverImage = "https://example.com/naruto.jpg";
      };
      let jujutsuKaisen : Anime = {
        id = 4;
        title = "Jujutsu Kaisen";
        synopsis = "Sorcerers battle against cursed spirits.";
        genres = ["Action", "Horror", "Fantasy"];
        coverImage = "https://example.com/jujutsu-kaisen.jpg";
      };

      anime.add(1, attackOnTitan);
      anime.add(2, onePiece);
      anime.add(3, naruto);
      anime.add(4, jujutsuKaisen);

      animeIdCounter := 4;

      // Add characters with back-to-back ids
      let charactersData = [
        (1, "Eren Yeager", "Main Protagonist", "Determined to eradicate Titans after witnessing his mother's death.", 0),
        (1, "Mikasa Ackerman", "Deuteragonist", "Eren's adoptive sister and skilled fighter.", 0),
        (1, "Levi Ackerman", "Captain", "Humanity's strongest soldier and leader of the elite squad.", 0),
        (2, "Monkey D. Luffy", "Captain", "Dreams of becoming the Pirate King and possesses a rubber body.", 0),
        (2, "Roronoa Zoro", "Swordsman", "Strives to become the world's greatest swordsman.", 0),
        (2, "Nami", "Navigator", "Expert navigator and thief.", 0),
        (3, "Naruto Uzumaki", "Protagonist", "Aspires to become Hokage and gain villagers' approval.", 0),
        (3, "Sasuke Uchiha", "Rival", "Naruto's rival from the Uchiha clan.", 0),
        (3, "Sakura Haruno", "Teammate", "Naruto's teammate and skilled kunoichi.", 0),
        (4, "Yuji Itadori", "Protagonist", "Ingests a cursed object and joins Jujutsu Sorcerers.", 0),
        (4, "Megumi Fushiguro", "Sorcerer", "Skilled Jujutsu Sorcerer with powerful shikigami.", 0),
        (4, "Nobara Kugisaki", "Sorcerer", "Fearless Jujutsu Sorcerer with a strong will.", 0),
      ];
      for ((animeId, name, role, bio, voteCount) in charactersData.values()) {
        characterIdCounter += 1;
        let character : Character = {
          id = characterIdCounter;
          animeId;
          name;
          role;
          bio;
          voteCount;
        };
        characters.add(characterIdCounter, character);
      };
    };
  };

  // Query functions

  public query ({ caller }) func getAllAnime() : async [Anime] {
    anime.values().toArray();
  };

  public query ({ caller }) func getAnimeById(id : Nat) : async ?Anime {
    anime.get(id);
  };

  public query ({ caller }) func getReviewsByAnime(animeId : Nat) : async [Review] {
    reviews.values().toArray().filter(func(r) { r.animeId == animeId });
  };

  public query ({ caller }) func getCommentsByReview(reviewId : Nat) : async [Comment] {
    comments.values().toArray().filter(func(c) { c.reviewId == reviewId });
  };

  public query ({ caller }) func getCharactersByAnime(animeId : Nat) : async [Character] {
    characters.values().toArray().filter(func(c) { c.animeId == animeId });
  };

  // Mutation functions

  public shared ({ caller }) func addReview(animeId : Nat, username : Text, rating : Nat, text : Text) : async Review {
    assert (rating > 0 and rating <= 10);

    if (not anime.containsKey(animeId)) { Runtime.trap("Anime does not exist") };

    reviewIdCounter += 1;
    let id = reviewIdCounter;
    let review : Review = {
      id;
      animeId;
      username;
      rating;
      text;
      upvotes = 0;
      downvotes = 0;
      timestamp = Time.now();
    };
    reviews.add(id, review);
    review;
  };

  public shared ({ caller }) func upvoteReview(reviewId : Nat) : async ?Review {
    switch (reviews.get(reviewId)) {
      case (null) { null };
      case (?review) {
        let updatedReview : Review = {
          id = review.id;
          animeId = review.animeId;
          username = review.username;
          rating = review.rating;
          text = review.text;
          upvotes = review.upvotes + 1;
          downvotes = review.downvotes;
          timestamp = review.timestamp;
        };
        reviews.add(reviewId, updatedReview);
        ?updatedReview;
      };
    };
  };

  public shared ({ caller }) func downvoteReview(reviewId : Nat) : async ?Review {
    switch (reviews.get(reviewId)) {
      case (null) { null };
      case (?review) {
        let updatedReview : Review = {
          id = review.id;
          animeId = review.animeId;
          username = review.username;
          rating = review.rating;
          text = review.text;
          upvotes = review.upvotes;
          downvotes = review.downvotes + 1;
          timestamp = review.timestamp;
        };
        reviews.add(reviewId, updatedReview);
        ?updatedReview;
      };
    };
  };

  public shared ({ caller }) func addComment(reviewId : Nat, parentCommentId : ?Nat, username : Text, text : Text) : async Comment {
    commentIdCounter += 1;
    let id = commentIdCounter;
    let comment : Comment = {
      id;
      reviewId;
      parentCommentId;
      username;
      text;
      timestamp = Time.now();
    };
    comments.add(id, comment);
    comment;
  };

  public shared ({ caller }) func voteCharacter(characterId : Nat) : async ?Character {
    switch (characters.get(characterId)) {
      case (null) { null };
      case (?character) {
        let updatedCharacter : Character = {
          id = character.id;
          animeId = character.animeId;
          name = character.name;
          role = character.role;
          bio = character.bio;
          voteCount = character.voteCount + 1;
        };
        characters.add(characterId, updatedCharacter);
        ?updatedCharacter;
      };
    };
  };

  // Sort functions

  public query ({ caller }) func getTopRatedReviews() : async [Review] {
    reviews.values().toArray().sort(Review.compareByVotes);
  };

  public query ({ caller }) func getPopularCharacters() : async [Character] {
    characters.values().toArray().sort(Character.compareByVotes);
  };

  // Open voting period for new anime and characters

  public shared ({ caller }) func addAnime(title : Text, synopsis : Text, genres : [Text], coverImage : Text) : async Anime {
    animeIdCounter += 1;
    let id = animeIdCounter;
    let animeData : Anime = {
      id;
      title;
      synopsis;
      genres;
      coverImage;
    };
    anime.add(id, animeData);
    animeData;
  };

  public shared ({ caller }) func addCharacter(animeId : Nat, name : Text, role : Text, bio : Text) : async Character {
    assert (characters.values().toArray().filter(func(c) { c.animeId == animeId }).size() < 20);

    characterIdCounter += 1;
    let id = characterIdCounter;
    let character : Character = {
      id;
      animeId;
      name;
      role;
      bio;
      voteCount = 0;
    };
    characters.add(id, character);
    character;
  };

  // Open voting period for new reviews and comments

  public shared ({ caller }) func addReviewSuggestion(animeId : Nat, username : Text, rating : Nat, text : Text) : async Review {
    reviewIdCounter += 1;
    let id = reviewIdCounter;
    let review : Review = {
      id;
      animeId;
      username;
      rating;
      text;
      upvotes = 0;
      downvotes = 0;
      timestamp = 0;
    };
    reviews.add(id, review);
    review;
  };

  public shared ({ caller }) func addCommentSuggestion(reviewId : Nat, parentCommentId : ?Nat, username : Text, text : Text) : async Comment {
    commentIdCounter += 1;
    let id = commentIdCounter;
    let comment : Comment = {
      id;
      reviewId;
      parentCommentId;
      username;
      text;
      timestamp = 0;
    };
    comments.add(id, comment);
    comment;
  };

  // Run seed data on first deploy
  seedData();
};
