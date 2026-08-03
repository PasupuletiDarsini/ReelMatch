import React, { useState } from "react";
import { PlayCircle, Bookmark, History, Heart, Film, Clock, Star } from "lucide-react";
import { Movie, UserDataStore } from "../types";
import MovieCard from "./MovieCard";
import { getFallbackPoster } from "../utils/posterFallback";

interface MyLibraryPageProps {
  myStuff: UserDataStore;
  allMedia: Movie[];
  onSelectMovie: (m: Movie) => void;
  likedSet: Set<string>;
  watchlistSet: Set<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  initialSubTab?: "continue" | "watchlist" | "watched" | "favorites";
}

export default function MyLibraryPage({
  myStuff,
  allMedia,
  onSelectMovie,
  likedSet,
  watchlistSet,
  onToggleLike,
  onToggleSave,
  initialSubTab = "continue"
}: MyLibraryPageProps) {
  const [subTab, setSubTab] = useState<"continue" | "watchlist" | "watched" | "favorites">(initialSubTab);

  // 1. Continue Watching Items
  const continueWatchingList = allMedia.filter(m => {
    const hist = myStuff.history ? myStuff.history.find(h => h.movieId === m.id) : null;
    if (!hist) return false;
    const stdDuration = m.type === "movie" ? 120 : 45;
    const progress = (hist.durationWatched / stdDuration) * 100;
    return progress > 0 && progress < 85;
  });

  // 2. Watchlist Cards
  const watchlistCards = allMedia.filter(m => watchlistSet.has(m.id));

  // 3. Watched Items History
  const watchedHistory = myStuff.history || [];

  // 4. Favorites / Liked Items
  const favoritesCards = allMedia.filter(m => likedSet.has(m.id));

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in pb-12" id="my-library-page">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#12131d] via-[#161826] to-[#11121a] p-6 rounded-2xl border border-gray-800/80 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Bookmark className="text-blue-500" size={26} />
            My Library
          </h1>
          <p className="text-xs text-gray-400 mt-1 font-medium">
            Manage your personal viewing history, saved watchlist, continue watching queues, and favorite titles.
          </p>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex items-center gap-3">
          <div className="bg-[#191b28] border border-gray-800 px-3 py-2 rounded-xl text-center">
            <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Queue</span>
            <span className="text-sm font-extrabold text-blue-400">{watchlistCards.length}</span>
          </div>
          <div className="bg-[#191b28] border border-gray-800 px-3 py-2 rounded-xl text-center">
            <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Watched</span>
            <span className="text-sm font-extrabold text-emerald-400">{watchedHistory.length}</span>
          </div>
          <div className="bg-[#191b28] border border-gray-800 px-3 py-2 rounded-xl text-center">
            <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Favorites</span>
            <span className="text-sm font-extrabold text-rose-400">{favoritesCards.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs Selector Navigation */}
      <div className="flex items-center gap-2 border-b border-gray-800 pb-3 overflow-x-auto scrollbar-thin">
        <button
          onClick={() => setSubTab("continue")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            subTab === "continue"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "bg-[#12131a] hover:bg-[#181a24] text-gray-400 hover:text-white border border-gray-800"
          }`}
        >
          <PlayCircle size={15} />
          Continue Watching ({continueWatchingList.length})
        </button>

        <button
          onClick={() => setSubTab("watchlist")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            subTab === "watchlist"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "bg-[#12131a] hover:bg-[#181a24] text-gray-400 hover:text-white border border-gray-800"
          }`}
        >
          <Bookmark size={15} />
          Watchlist ({watchlistCards.length})
        </button>

        <button
          onClick={() => setSubTab("watched")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            subTab === "watched"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "bg-[#12131a] hover:bg-[#181a24] text-gray-400 hover:text-white border border-gray-800"
          }`}
        >
          <History size={15} />
          Watched History ({watchedHistory.length})
        </button>

        <button
          onClick={() => setSubTab("favorites")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
            subTab === "favorites"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
              : "bg-[#12131a] hover:bg-[#181a24] text-gray-400 hover:text-white border border-gray-800"
          }`}
        >
          <Heart size={15} />
          Favorites ({favoritesCards.length})
        </button>
      </div>

      {/* Tab Content Panels */}
      <div>
        {subTab === "continue" && (
          <div className="space-y-4">
            {continueWatchingList.length === 0 ? (
              <div className="p-12 text-center bg-[#111218] rounded-2xl border border-gray-800 space-y-3">
                <PlayCircle size={36} className="text-gray-600 mx-auto" />
                <h3 className="text-sm font-bold text-gray-300">No active in-progress titles</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  When you watch a portion of a movie or TV episode, your watch progress will be preserved here automatically so you can jump straight back in.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {continueWatchingList.map(m => (
                  <MovieCard
                    key={m.id}
                    movie={m}
                    onClick={() => onSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => onToggleLike(m.id)}
                    onToggleSave={() => onToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {subTab === "watchlist" && (
          <div className="space-y-4">
            {watchlistCards.length === 0 ? (
              <div className="p-12 text-center bg-[#111218] rounded-2xl border border-gray-800 space-y-3">
                <Bookmark size={36} className="text-gray-600 mx-auto" />
                <h3 className="text-sm font-bold text-gray-300">Your watchlist is currently empty</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Click the bookmark button on any movie or TV series card to add it to your personal watchlist queue.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {watchlistCards.map(m => (
                  <MovieCard
                    key={m.id}
                    movie={m}
                    onClick={() => onSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={true}
                    onToggleLike={() => onToggleLike(m.id)}
                    onToggleSave={() => onToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {subTab === "watched" && (
          <div className="space-y-3">
            {watchedHistory.length === 0 ? (
              <div className="p-12 text-center bg-[#111218] rounded-2xl border border-gray-800 space-y-3">
                <History size={36} className="text-gray-600 mx-auto" />
                <h3 className="text-sm font-bold text-gray-300">No watched history yet</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Mark movies or episodes as watched inside the detail modal to record your lifetime viewing stats.
                </p>
              </div>
            ) : (
              watchedHistory.map((hist, idx) => {
                const item = allMedia.find(m => m.id === hist.movieId);
                if (!item) return null;
                return (
                  <div key={idx} className="flex gap-4 p-3.5 bg-[#12131a] hover:bg-[#161722] border border-gray-800 rounded-2xl items-center transition">
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-12 h-16 rounded-xl object-cover shrink-0 border border-gray-800"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getFallbackPoster(item.id, item.title);
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-extrabold text-gray-100 truncate">{item.title}</h4>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
                        <Clock size={12} className="text-blue-400" />
                        Duration: <span className="font-bold text-gray-300">{hist.durationWatched} mins</span>
                        <span className="text-gray-600">•</span>
                        <span>{new Date(hist.watchedAt).toLocaleDateString()}</span>
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="bg-gray-800 text-gray-300 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                          {item.type === "movie" ? "Movie" : "Series"}
                        </span>
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Star size={10} className="text-amber-400 fill-amber-400" /> {item.rating}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onSelectMovie(item)}
                      className="ml-auto px-4 py-2 text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl cursor-pointer transition shadow-md shrink-0"
                    >
                      View Details
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {subTab === "favorites" && (
          <div className="space-y-4">
            {favoritesCards.length === 0 ? (
              <div className="p-12 text-center bg-[#111218] rounded-2xl border border-gray-800 space-y-3">
                <Heart size={36} className="text-gray-600 mx-auto" />
                <h3 className="text-sm font-bold text-gray-300">No favorite movies or series yet</h3>
                <p className="text-xs text-gray-500 max-w-md mx-auto">
                  Click the heart icon on any title to save it as a favorite and boost similar recommendations.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {favoritesCards.map(m => (
                  <MovieCard
                    key={m.id}
                    movie={m}
                    onClick={() => onSelectMovie(m)}
                    isLiked={true}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => onToggleLike(m.id)}
                    onToggleSave={() => onToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
