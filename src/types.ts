export interface Episode {
  id: string;
  episodeNumber: number;
  seasonNumber: number;
  title: string;
  thumbnail: string;
  runtime: number; // in minutes
  airDate: string;
  rating: number;
  overview: string;
}

export interface Season {
  seasonNumber: number;
  title: string;
  episodes: Episode[];
}

export interface EpisodeProgress {
  seriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  playbackPosition: string; // e.g. "18:42"
  watchProgress: number; // percent e.g. 92
  watchedAt: string;
  completed?: boolean;
}

export interface CastMember {
  name: string;
  character?: string;
  photo?: string;
}

export interface Movie {
  id: string;
  title: string;
  poster: string;
  rating: number;
  year: string;
  genres: string[];
  plot: string;
  cast: string[];
  castMembers?: CastMember[];
  director: string;
  directorPhoto?: string;
  language: string;
  ott: string;
  type: "movie" | "series";
  reason?: string;
  matchScore: number;
  duration?: string;
  
  // Upcoming & Release Status
  isUpcoming?: boolean;
  releaseStatus?: "Released" | "Upcoming" | "In Production";
  expectedReleaseDate?: string;
  detailedCast?: {
    name: string;
    roleLabel: "Hero / Lead" | "Heroine / Co-Lead" | "Villain / Main Antagonist" | "Key Character" | "Supporting Cast" | string;
    character?: string;
    photo?: string;
  }[];
  
  // TV Series & Rich TMDB fields
  backdrop?: string;
  originalTitle?: string;
  tagline?: string;
  firstAirDate?: string;
  lastAirDate?: string;
  seriesStatus?: "Running" | "Ended";
  seasonsCount?: number;
  episodesCount?: number;
  episodeRuntime?: string;
  languages?: string[];
  productionCompanies?: string[];
  networks?: string[];
  crew?: string[];
  trailerUrl?: string;
  trailerKey?: string;
  similarIds?: string[];
  recommendedIds?: string[];
  suggestions?: Movie[];
  seasons?: Season[];
}

export interface UserProfile {
  id: string;
  displayName: string;
  bio?: string;
  email: string;
  joinedDate: string;
  username?: string;
  fullName?: string;
  profilePhoto?: string;
  coverPhoto?: string;
  favoriteGenres?: string[];
  favoriteLanguages?: string[];
  favoriteActors?: string[];
  favoriteDirectors?: string[];
  privacySettings?: {
    privateProfile: boolean;
    hideWatchHistory: boolean;
    hideRatings: boolean;
  };
  notificationSettings?: {
    emailUpdates: boolean;
    weeklyDigest: boolean;
    newReleases: boolean;
  };
}

export interface Review {
  id: string;
  movieId: string;
  userEmail: string;
  userDisplayName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Bookmark {
  id: string;
  movieId: string;
  timestamp: string; // e.g., "01:23:45"
  note: string;
  createdAt: string;
}

export interface UserPreferences {
  genres: string[];
  languages: string[];
  actors: string[];
  directors: string[];
  industries: string[];
  releaseYears: string[];
  maxRuntime: number;
}

export interface UserDataStore {
  history: { movieId: string; watchedAt: string; durationWatched: number }[]; // duration watched in minutes
  watchlist: string[]; // movieIds
  liked: string[]; // movieIds
  ratings: Record<string, number>; // movieId -> rating (1-5)
  recentlyViewed?: string[]; // movieIds
  clicks?: Record<string, number>; // movieId -> click count
  searches?: string[]; // search queries tracked
  timeSpent?: Record<string, number>; // movieId -> time spent in seconds
  bookmarks?: Bookmark[]; // movie scene bookmarks
  birthday?: string; // YYYY-MM-DD
  preferences?: UserPreferences;
  episodeProgress?: Record<string, EpisodeProgress>; // key: seriesId_S{seasonNum}_E{episodeNum}
}

export interface AuthSession {
  user: UserProfile | null;
  token: string | null;
}
