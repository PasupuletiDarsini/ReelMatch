import React, { useState } from "react";
import { Sparkles, Star, Heart, Bookmark, Filter, Globe, Film, Flame } from "lucide-react";
import { Movie } from "../types";
import { getFallbackPoster } from "../utils/posterFallback";
import MovieCard from "./MovieCard";

interface RecommendedTabProps {
  recommended: Movie[];
  allMedia: Movie[];
  onSelectMovie: (movie: Movie) => void;
  watchlistSet: Set<string>;
  likedSet: Set<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  isDarkMode?: boolean;
}

const LANGUAGES = [
  { id: "all", label: "All Languages" },
  { id: "korean", label: "K-Drama (Korean)" },
  { id: "chinese", label: "C-Drama (Chinese)" },
  { id: "japanese", label: "J-Drama (Japanese)" },
  { id: "thai", label: "Thai Drama" },
  { id: "english", label: "English" },
  { id: "indian", label: "Indian (Telugu/Hindi)" },
];

const GENRES = [
  "All", "Action", "Romance", "Sci-Fi", "Mystery", "Thriller", "Comedy", "Fantasy", "Drama"
];

export default function RecommendedTab({
  recommended,
  allMedia,
  onSelectMovie,
  watchlistSet,
  likedSet,
  onToggleLike,
  onToggleSave,
  isDarkMode = true
}: RecommendedTabProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [selectedGenre, setSelectedGenre] = useState<string>("All");

  // Filter recommendations based on selected language and genre, excluding unreleased titles
  const filtered = (recommended.length > 0 ? recommended : allMedia)
    .filter(item => !item.isUpcoming && item.releaseStatus !== "Upcoming")
    .filter((item) => {
    let matchesLang = true;
    if (selectedLanguage !== "all") {
      const langLower = item.language.toLowerCase();
      if (selectedLanguage === "korean") matchesLang = langLower.includes("korean") || langLower.includes("k-drama");
      else if (selectedLanguage === "chinese") matchesLang = langLower.includes("chinese") || langLower.includes("mandarin") || langLower.includes("c-drama");
      else if (selectedLanguage === "japanese") matchesLang = langLower.includes("japanese") || langLower.includes("j-drama");
      else if (selectedLanguage === "thai") matchesLang = langLower.includes("thai");
      else if (selectedLanguage === "english") matchesLang = langLower.includes("english");
      else if (selectedLanguage === "indian") matchesLang = langLower.includes("telugu") || langLower.includes("hindi") || langLower.includes("indian");
    }

    let matchesGenre = true;
    if (selectedGenre !== "All") {
      matchesGenre = item.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase());
    }

    return matchesLang && matchesGenre;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-12 text-left">
      {/* Header Banner */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all ${
        isDarkMode 
          ? "bg-gradient-to-r from-[#12131d] via-[#161726] to-[#0f101a] border-gray-800 text-white shadow-xl" 
          : "bg-gradient-to-r from-blue-50 via-indigo-50 to-white border-slate-200 text-slate-900 shadow-sm"
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1.5">
                <Sparkles size={12} className="animate-pulse" />
                AI Personalization Match
              </span>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                98% Taste Precision
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight">
              Recommended For You
            </h1>
            <p className={`text-xs md:text-sm max-w-2xl ${isDarkMode ? "text-gray-400" : "text-slate-600"}`}>
              Handpicked Asian dramas and global blockbusters customized based on your viewing history, preferred languages, and genre affinity score.
            </p>
          </div>
        </div>
      </div>

      {/* Language Filter Pills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Globe size={15} className="text-blue-500" />
          <h3 className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-slate-600"}`}>
            Filter By Preferred Language & Region
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => setSelectedLanguage(lang.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition duration-150 cursor-pointer ${
                selectedLanguage === lang.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : isDarkMode
                    ? "bg-[#12131b] hover:bg-[#1a1c28] text-gray-400 border border-gray-800"
                    : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {/* Genre Filter Pills */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-indigo-500" />
          <h3 className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-slate-600"}`}>
            Filter By Recommended Genre
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition duration-150 cursor-pointer ${
                selectedGenre === genre
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                  : isDarkMode
                    ? "bg-[#12131b] hover:bg-[#1a1c28] text-gray-400 border border-gray-800"
                    : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className={`text-lg font-black flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <Flame size={18} className="text-amber-500" />
            Personalized Picks ({filtered.length})
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className={`p-12 text-center rounded-2xl border ${isDarkMode ? "bg-[#12131b] border-gray-800 text-gray-500" : "bg-white border-slate-200 text-slate-500"}`}>
            No recommended items found for this language and genre combination. Try selecting "All Languages" or "All Genres".
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {filtered.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={() => onSelectMovie(movie)}
                isLiked={likedSet.has(movie.id)}
                isSaved={watchlistSet.has(movie.id)}
                onToggleLike={() => onToggleLike(movie.id)}
                onToggleSave={() => onToggleSave(movie.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
