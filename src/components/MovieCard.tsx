import React from "react";
import { Star, Heart, Bookmark, Play } from "lucide-react";
import { Movie } from "../types";
import { getFallbackPoster } from "../utils/posterFallback";

interface MovieCardProps {
  key?: string | number;
  movie: Movie;
  onClick: () => void;
  isLiked?: boolean;
  isSaved?: boolean;
  onToggleLike?: (e?: any) => void;
  onToggleSave?: (e?: any) => void;
}

export default function MovieCard({
  movie,
  onClick,
  isLiked = false,
  isSaved = false,
  onToggleLike,
  onToggleSave
}: MovieCardProps) {
  // Map OTT colors safely
  const ottColors: Record<string, string> = {
    Netflix: "bg-red-600/15 text-red-400 border-red-500/20",
    "Amazon Prime Video": "bg-blue-600/15 text-blue-400 border-blue-500/20",
    "Disney+ Hotstar": "bg-indigo-600/15 text-indigo-400 border-indigo-500/20",
    JioHotstar: "bg-purple-600/15 text-purple-400 border-purple-500/20",
    "Apple TV": "bg-gray-400/15 text-gray-200 border-gray-400/20"
  };

  const ottClass = ottColors[movie.ott] || "bg-blue-600/15 text-blue-400 border-blue-500/20";

  return (
    <div
      onClick={onClick}
      id={`movie-card-${movie.id}`}
      className="group bg-[#111218] border border-gray-800/80 hover:border-blue-500/50 rounded-2xl overflow-hidden cursor-pointer flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10 h-full"
    >
      {/* Poster Image Area with Hover Layer */}
      <div className="relative aspect-[14/20] bg-gray-950 overflow-hidden">
        <img
          src={movie.poster}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackPoster(movie.id, movie.title);
          }}
        />

        {/* Hover overlay with quick Play button indicator */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/40 transform scale-50 group-hover:scale-100 transition-transform duration-300">
            <Play size={18} fill="white" className="ml-0.5" />
          </div>
        </div>

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {/* OTT Platform badge */}
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-lg border ${ottClass}`}>
            {movie.ott}
          </span>
        </div>

        {/* Rating Floating Badge */}
        <div className="absolute bottom-2.5 right-2.5 bg-black/85 backdrop-blur-sm border border-gray-800 px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-md">
          {movie.isUpcoming || movie.releaseStatus === "Upcoming" || !movie.rating ? (
            <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest">UPCOMING</span>
          ) : (
            <>
              <Star size={11} className="text-amber-400 fill-amber-400" />
              <span className="text-[10px] font-bold text-white">{movie.rating}</span>
            </>
          )}
        </div>

        {/* Action controllers */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {onToggleLike && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(e);
              }}
              className={`p-1.5 rounded-lg border transition ${
                isLiked
                  ? "bg-red-500/10 text-red-500 border-red-500/30"
                  : "bg-black/60 text-gray-400 hover:text-white border-gray-800"
              }`}
            >
              <Heart size={14} className={isLiked ? "fill-red-500" : ""} />
            </button>
          )}

          {onToggleSave && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(e);
              }}
              className={`p-1.5 rounded-lg border transition ${
                isSaved
                  ? "bg-blue-500/10 text-blue-500 border-blue-500/30"
                  : "bg-black/60 text-gray-400 hover:text-white border-gray-800"
              }`}
            >
              <Bookmark size={14} className={isSaved ? "fill-blue-500" : ""} />
            </button>
          )}
        </div>
      </div>

      {/* Info details */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata category */}
          <div className="flex items-center gap-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">
            <span>{movie.year}</span>
            <span>•</span>
            <span>{movie.type === "movie" ? "Movie" : "Series"}</span>
          </div>

          {/* Title */}
          <h4 className="text-sm font-bold text-gray-100 group-hover:text-blue-400 transition-colors line-clamp-1 leading-snug">
            {movie.title}
          </h4>
        </div>

        {/* 14. Recommendation Reason (Crucial Requirement!) */}
        <div className="mt-2.5 pt-2 border-t border-gray-800/65">
          <p 
            id={`movie-reason-${movie.id}`} 
            className="text-[11px] text-blue-500/90 font-medium leading-relaxed italic line-clamp-2"
          >
            {movie.reason || `Popular among viewers of ${movie.genres[0] || "films"}`}
          </p>
        </div>
      </div>
    </div>
  );
}
