import React, { useState, useEffect } from "react";
import { Star, Heart, Bookmark, Eye, X, MessageSquare, Play, Send, Sparkles, Image, ArrowLeft, Plus, Trash2, Video, Tv, Search, CheckCircle2, Clock, PlayCircle, ChevronDown, Check } from "lucide-react";
import { Movie, Review, UserDataStore, Episode, Season, EpisodeProgress } from "../types";
import { getFallbackPoster } from "../utils/posterFallback";
import { getActorPhoto } from "../utils/actorPhotos";

interface DetailModalProps {
  movie: Movie;
  onClose: () => void;
  userEmail: string;
  isLiked: boolean;
  isSaved: boolean;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onMarkWatched: (duration: number) => void;
  onRate: (score: number) => void;
  userRating: number;
  allMedia: Movie[];
  onSelectMovie: (m: Movie) => void;
  userDisplayName: string;
  onRefreshMedia?: () => void;
  myStuff?: UserDataStore;
  onAddBookmark?: (movieId: string, timestamp: string, note: string) => void;
  onRemoveBookmark?: (bookmarkId: string) => void;
  isDarkMode?: boolean;
}

export default function DetailModal({
  movie,
  onClose,
  userEmail,
  isLiked,
  isSaved,
  onToggleLike,
  onToggleSave,
  onMarkWatched,
  onRate,
  userRating = 0,
  allMedia,
  onSelectMovie,
  userDisplayName,
  onRefreshMedia,
  myStuff,
  onAddBookmark,
  onRemoveBookmark,
  isDarkMode = true
}: DetailModalProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newComment, setNewComment] = useState<string>("");
  const [newRating, setNewRating] = useState<number>(5);
  const userHist = myStuff?.history?.find(h => h.movieId === movie.id);
  const [durationWatched, setDurationWatched] = useState<number>(userHist ? userHist.durationWatched : 0);
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState<boolean>(false);
  const [showFeedbackToast, setShowFeedbackToast] = useState<string | null>(null);
  const [reviewLikes, setReviewLikes] = useState<Record<string, number>>({});

  // TMDB Rich Details & Trailer state
  const [movieData, setMovieData] = useState<Movie>(movie);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState<boolean>(false);
  const [showAllCast, setShowAllCast] = useState<boolean>(false);

  // TV Series specific state
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(movie.seasons?.[0]?.seasonNumber ?? 1);
  const [episodeSearch, setEpisodeSearch] = useState<string>("");
  const [playingEpisode, setPlayingEpisode] = useState<Episode | null>(null);
  const [playbackTime, setPlaybackTime] = useState<number>(0); // in minutes
  const [localProgress, setLocalProgress] = useState<Record<string, EpisodeProgress>>(myStuff?.episodeProgress || {});

  // Sync with prop when parent updates
  useEffect(() => {
    if (myStuff?.episodeProgress) {
      setLocalProgress(myStuff.episodeProgress);
    }
    const hist = myStuff?.history?.find(h => h.movieId === movie.id);
    setDurationWatched(hist ? hist.durationWatched : 0);
  }, [myStuff, movie.id]);

  // Scene bookmarking form states
  const [bookmarkTime, setBookmarkTime] = useState<string>("01:00:00");
  const [bookmarkNote, setBookmarkNote] = useState<string>("");

  useEffect(() => {
    setMovieData(movie);
    setIsPlayingTrailer(false);
    setSelectedSeasonNumber(movie.seasons?.[0]?.seasonNumber ?? 1);
    setEpisodeSearch("");
    setPlayingEpisode(null);
    setPlaybackTime(0);
    setNewComment("");

    fetch(`/api/tmdb/details/${movie.id}`)
      .then(r => r.json())
      .then(data => {
        if (data && data.title) {
          setMovieData(prev => ({ ...prev, ...data }));
        }
      })
      .catch(err => console.error("Error fetching TMDB details:", err));
  }, [movie]);

  // Fetch reviews
  useEffect(() => {
    fetch(`/api/reviews/${movie.id}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setReviews(data);
      })
      .catch(err => console.error("Error fetching reviews:", err));
  }, [movie.id, isSubmitSuccessful]);

  // Support ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const saveEpisodeProgress = async (ep: Episode, minutesWatched: number, totalMinutes: number, completed: boolean) => {
    const percent = Math.min(100, Math.round((minutesWatched / totalMinutes) * 100));
    const progressStr = `${Math.floor(minutesWatched)}:${String(Math.round((minutesWatched % 1) * 60)).padStart(2, "0")}`;
    
    const key = `${movie.id}_S${ep.seasonNumber}_E${ep.episodeNumber}`;
    setLocalProgress(prev => ({
      ...prev,
      [key]: {
        seriesId: movie.id,
        seasonNumber: ep.seasonNumber,
        episodeNumber: ep.episodeNumber,
        playbackPosition: progressStr,
        watchProgress: percent,
        watchedAt: new Date().toISOString(),
        completed
      }
    }));

    try {
      const res = await fetch("/api/my-stuff/save-episode-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          seriesId: movie.id,
          seasonNumber: ep.seasonNumber,
          episodeNumber: ep.episodeNumber,
          playbackPosition: progressStr,
          watchProgress: percent,
          completed
        })
      });
      if (res.ok && onRefreshMedia) onRefreshMedia();
    } catch (err) {
      console.error("Failed to save progress:", err);
    }
  };

  const handleCompleteEntireSeason = async (seasonNum: number, episodesList: Episode[]) => {
    const epNumbers = episodesList.map(e => e.episodeNumber);
    setLocalProgress(prev => {
      const updated = { ...prev };
      episodesList.forEach(e => {
        const key = `${movie.id}_S${seasonNum}_E${e.episodeNumber}`;
        updated[key] = {
          seriesId: movie.id,
          seasonNumber: seasonNum,
          episodeNumber: e.episodeNumber,
          playbackPosition: "Completed",
          watchProgress: 100,
          watchedAt: new Date().toISOString(),
          completed: true
        };
      });
      return updated;
    });

    try {
      const res = await fetch("/api/my-stuff/complete-season", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          seriesId: movie.id,
          seasonNumber: seasonNum,
          episodeNumbers: epNumbers
        })
      });
      if (res.ok && onRefreshMedia) onRefreshMedia();
    } catch (err) {
      console.error("Failed to complete season:", err);
    }
  };

  const handlePlayEpisode = (ep: Episode) => {
    setPlayingEpisode(ep);
    const key = `${movie.id}_S${ep.seasonNumber}_E${ep.episodeNumber}`;
    const saved = localProgress[key];
    if (saved && saved.watchProgress < 100) {
      const [m] = (saved.playbackPosition || "0:00").split(":").map(Number);
      setPlaybackTime(isNaN(m) ? 0 : m);
    } else {
      setPlaybackTime(0);
    }
  };

  const handleNextEpisode = () => {
    if (!playingEpisode || !movie.seasons) return;
    const currentSeason = movie.seasons.find(s => s.seasonNumber === playingEpisode.seasonNumber);
    if (!currentSeason) return;
    const nextEp = currentSeason.episodes.find(e => e.episodeNumber === playingEpisode.episodeNumber + 1);
    if (nextEp) {
      saveEpisodeProgress(playingEpisode, playingEpisode.runtime, playingEpisode.runtime, true);
      handlePlayEpisode(nextEp);
    } else {
      const nextSeason = movie.seasons.find(s => s.seasonNumber === playingEpisode.seasonNumber + 1);
      if (nextSeason && nextSeason.episodes.length > 0) {
        saveEpisodeProgress(playingEpisode, playingEpisode.runtime, playingEpisode.runtime, true);
        setSelectedSeasonNumber(nextSeason.seasonNumber);
        handlePlayEpisode(nextSeason.episodes[0]);
      }
    }
  };

  const handlePrevEpisode = () => {
    if (!playingEpisode || !movie.seasons) return;
    const currentSeason = movie.seasons.find(s => s.seasonNumber === playingEpisode.seasonNumber);
    if (!currentSeason) return;
    const prevEp = currentSeason.episodes.find(e => e.episodeNumber === playingEpisode.episodeNumber - 1);
    if (prevEp) {
      handlePlayEpisode(prevEp);
    }
  };

  const handleUpvoteReview = (revId: string) => {
    setReviewLikes(prev => ({ ...prev, [revId]: (prev[revId] || 0) + 1 }));
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch("/api/reviews/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          movieId: movie.id,
          rating: newRating,
          comment: newComment
        })
      });

      if (res.ok) {
        setNewComment("");
        setIsSubmitSuccessful(prev => !prev);
        setShowFeedbackToast("Thank you for your feedback! Your review was published.");
        setTimeout(() => setShowFeedbackToast(null), 3500);
      }
    } catch (err) {
      console.error("Failed to add review:", err);
    }
  };

  // Pick similar audience behavior movies
  const similarMovies = allMedia
    .filter(m => m.id !== movie.id)
    .map(m => {
      let score = 0;
      const sharedGenres = m.genres.filter(g => movie.genres.includes(g));
      if (sharedGenres.length > 0) score += (sharedGenres.length / Math.max(movie.genres.length, 1)) * 40;
      if (m.type === movie.type) score += 20;
      if (m.director && m.director === movie.director && m.director !== "Various Creators") score += 20;
      const sharedCast = m.cast.filter(c => movie.cast.includes(c) && c !== "Featured Cast");
      if (sharedCast.length > 0) score += 15;
      const ratingDiff = Math.abs(m.rating - movie.rating);
      score += Math.max(5 - ratingDiff, 0);
      return { movie: m, score };
    })
    .sort((a, b) => b.score - a.score)
    .map(item => item.movie)
    .slice(0, 6);

  // Video playback ticking simulation
  useEffect(() => {
    let interval: any;
    if (playingEpisode) {
      interval = setInterval(() => {
        setPlaybackTime(prev => {
          if (prev >= playingEpisode.runtime) {
            clearInterval(interval);
            saveEpisodeProgress(playingEpisode, playingEpisode.runtime, playingEpisode.runtime, true);
            return playingEpisode.runtime;
          }
          const nextTime = prev + 0.5;
          const isCompleted = nextTime >= playingEpisode.runtime;
          saveEpisodeProgress(playingEpisode, nextTime, playingEpisode.runtime, isCompleted);
          return nextTime;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [playingEpisode]);

  const currentSeasonObj = movie.seasons?.find(s => s.seasonNumber === selectedSeasonNumber) || movie.seasons?.[0];
  const episodesOfSelectedSeason = currentSeasonObj?.episodes || [];

  const filteredEpisodes = episodesOfSelectedSeason.filter(ep => {
    if (!episodeSearch) return true;
    const query = episodeSearch.toLowerCase().trim();
    return (
      ep.title.toLowerCase().includes(query) ||
      ep.overview.toLowerCase().includes(query) ||
      `episode ${ep.episodeNumber}`.includes(query) ||
      `season ${ep.seasonNumber}`.includes(query)
    );
  });

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-3 md:p-6 overflow-y-auto cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        id={`movie-detail-modal-${movie.id}`}
        className={`relative rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden my-auto animate-fade-in flex flex-col cursor-default border ${
          isDarkMode ? "bg-[#0d0e14] border-gray-800 text-gray-200" : "bg-white border-slate-200 text-slate-800"
        }`}
      >
        {/* Navigation Controls Bar */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <button
            onClick={onClose}
            id="modal-back-arrow-btn"
            className="pointer-events-auto px-3.5 py-1.5 rounded-xl bg-black/70 hover:bg-black text-white transition active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs font-bold border border-gray-700/60 shadow-lg"
            title="Go back to list"
          >
            <ArrowLeft size={14} />
            <span>Go Back</span>
          </button>

          <button
            onClick={onClose}
            id="modal-close-btn"
            className="pointer-events-auto p-2.5 rounded-full bg-black/70 hover:bg-black text-white transition active:scale-90 cursor-pointer border border-gray-700/60 shadow-lg"
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* HERO HEADER: Poster Card (100% visible, crisp) + Top Details */}
        <div className={`relative p-6 md:p-8 pt-16 flex flex-col md:flex-row gap-6 md:gap-8 items-start border-b ${
          isDarkMode ? "bg-gradient-to-b from-[#161724] to-[#0d0e14] border-gray-800/80" : "bg-gradient-to-b from-slate-100 to-white border-slate-200"
        }`}>
          {/* Unobscured Crisp Poster Image Card */}
          <div className="w-36 sm:w-44 md:w-56 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border-2 border-gray-700/50 bg-black relative group">
            <img 
              src={movieData.poster || movie.poster} 
              alt={movie.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackPoster(movie.id, movie.title);
              }}
            />
            {movie.isUpcoming || movie.releaseStatus === "Upcoming" || !movie.rating ? (
              <span className="absolute top-2 right-2 bg-amber-500 text-black font-black text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md shadow">
                UNRELEASED
              </span>
            ) : (
              <span className="absolute top-2 right-2 bg-black/85 backdrop-blur-md text-amber-400 font-black text-xs px-2 py-0.5 rounded-md border border-amber-500/30">
                ★ {movie.rating}
              </span>
            )}
          </div>

          {/* Top Title & Metadata Info (Positioned BESIDE the poster, NOT on top) */}
          <div className="flex-1 space-y-4 text-left">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-600 text-white font-extrabold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-md shadow">
                  {movie.ott} {movie.type === "series" ? "Series" : "Movie"}
                </span>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                  isDarkMode ? "bg-gray-800/80 border-gray-700 text-gray-300" : "bg-slate-200 border-slate-300 text-slate-700"
                }`}>
                  {movie.year} • {movie.language}
                </span>
                {movie.duration && (
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                    {movie.duration}
                  </span>
                )}
              </div>

              <h1 className={`text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight ${
                isDarkMode ? "text-white" : "text-slate-900"
              }`}>
                {movie.title}
              </h1>

              {movie.originalTitle && (
                <p className="text-xs md:text-sm text-gray-400 font-medium italic">{movie.originalTitle}</p>
              )}
            </div>

            {movie.tagline && (
              <p className="text-xs md:text-sm text-blue-500 font-semibold tracking-wide italic">
                “{movie.tagline}”
              </p>
            )}

            {/* Genres Pills */}
            <div className="flex flex-wrap gap-1.5">
              {movie.genres.map((g) => (
                <span 
                  key={g} 
                  className={`text-xs px-2.5 py-1 rounded-lg font-semibold border ${
                    isDarkMode ? "bg-[#181a26] text-gray-300 border-gray-800" : "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Quick Action Buttons Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {movie.isUpcoming || movie.releaseStatus === "Upcoming" ? (
                <div className="py-2.5 px-5 bg-amber-500/15 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 flex items-center gap-2 shadow-sm">
                  <Clock size={15} className="text-amber-400" />
                  <span>Theatrical Release Pending ({movie.expectedReleaseDate || "In Theaters 2026"})</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onMarkWatched(movie.type === "movie" ? 120 : 45);
                    alert(`Started watching "${movie.title}" on ${movie.ott}! Session saved to History.`);
                  }}
                  className="py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <Play size={15} fill="white" />
                  <span>Watch on {movie.ott}</span>
                </button>
              )}

              <button
                id="watch-trailer-btn"
                onClick={() => {
                  fetch("/api/my-stuff/track-trailer", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: userEmail, movieId: movie.id })
                  }).catch(e => console.error(e));
                  setIsPlayingTrailer(true);
                }}
                className={`py-2.5 px-4 font-extrabold text-xs rounded-xl flex items-center gap-2 transition active:scale-95 cursor-pointer border ${
                  isDarkMode ? "bg-gray-900 hover:bg-gray-800 text-gray-300 border-gray-800" : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                }`}
              >
                <Video size={14} className="text-red-500 fill-red-500/10" />
                <span>Watch Trailer</span>
              </button>

              <button
                onClick={onToggleLike}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  isLiked 
                    ? "bg-red-500/15 text-red-400 border-red-500/30" 
                    : isDarkMode ? "bg-gray-900 text-gray-400 border-gray-800 hover:text-white" : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
                title="Like this item"
              >
                <Heart size={16} className={isLiked ? "fill-red-500" : ""} />
              </button>

              <button
                onClick={onToggleSave}
                className={`p-2.5 rounded-xl border transition cursor-pointer ${
                  isSaved 
                    ? "bg-blue-500/15 text-blue-400 border-blue-500/30" 
                    : isDarkMode ? "bg-gray-900 text-gray-400 border-gray-800 hover:text-white" : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
                title="Add to Watchlist"
              >
                <Bookmark size={16} className={isSaved ? "fill-blue-500" : ""} />
              </button>
            </div>
          </div>
        </div>

        {/* MAIN BODY: Details, Synopsis, Episode Boxes, Cast & Reviews (Flows neatly BELOW top banner) */}
        <div className="p-6 md:p-8 space-y-8 text-left">
          
          {/* Plot Synopsis Block */}
          <div className="space-y-2">
            <h3 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>
              Overview & Plot Synopsis
            </h3>
            <p className={`text-sm leading-relaxed font-sans ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>
              {movie.plot}
            </p>
          </div>

          {/* IF TV SERIES: KISSKH STYLE EPISODE BOXES */}
          {movie.type === "series" && (
            <div className={`border rounded-2xl p-5 space-y-4 ${
              isDarkMode ? "bg-[#111218] border-gray-800/80" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b pb-3 border-gray-800/60">
                <div className="flex items-center gap-3">
                  <Tv size={18} className="text-blue-500" />
                  <h3 className={`text-sm font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    Episode List ({filteredEpisodes.length})
                  </h3>
                  
                  {/* Season selector Dropdown */}
                  <select
                    value={selectedSeasonNumber}
                    onChange={(e) => setSelectedSeasonNumber(Number(e.target.value))}
                    className={`appearance-none border text-xs font-bold px-3 py-1.5 pr-6 rounded-lg cursor-pointer focus:outline-none ${
                      isDarkMode ? "bg-[#181a24] border-gray-700 text-white" : "bg-white border-slate-300 text-slate-800"
                    }`}
                  >
                    {movie.seasons?.map(s => (
                      <option key={s.seasonNumber} value={s.seasonNumber}>
                        {s.seasonNumber === 0 ? "Special Episodes" : `Season ${s.seasonNumber}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search within episodes */}
                <div className="relative flex items-center">
                  <Search size={13} className="absolute left-3 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search episode no/title..."
                    value={episodeSearch}
                    onChange={(e) => setEpisodeSearch(e.target.value)}
                    className={`text-xs pl-8 pr-3 py-1.5 rounded-lg border focus:outline-none ${
                      isDarkMode ? "bg-[#181a24] border-gray-800 text-white" : "bg-white border-slate-300 text-slate-800"
                    }`}
                  />
                  {episodeSearch && (
                    <button onClick={() => setEpisodeSearch("")} className="absolute right-2 text-[10px] text-gray-500 font-bold">Clear</button>
                  )}
                </div>
              </div>

              {/* KissKH Style Compact Grid of Episode Boxes */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5 pt-1">
                {filteredEpisodes.map((ep) => {
                  const key = `${movie.id}_S${ep.seasonNumber}_E${ep.episodeNumber}`;
                  const prog = localProgress[key];
                  const isCompleted = prog?.completed || prog?.watchProgress === 100;
                  const isPlaying = playingEpisode?.episodeNumber === ep.episodeNumber;

                  return (
                    <button
                      key={ep.id}
                      onClick={() => handlePlayEpisode(ep)}
                      className={`relative py-2.5 px-2 rounded-xl text-xs font-black transition-all cursor-pointer flex flex-col items-center justify-center border shadow-sm ${
                        isPlaying
                          ? "bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-600/30 scale-105 z-10"
                          : isCompleted
                            ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/80"
                            : isDarkMode
                              ? "bg-[#181924] text-gray-200 border-gray-800/80 hover:bg-blue-600 hover:text-white"
                              : "bg-white text-slate-800 border-slate-200 hover:bg-blue-600 hover:text-white"
                      }`}
                      title={`Episode ${ep.episodeNumber}: ${ep.title}`}
                    >
                      <span className="text-sm font-black">{ep.episodeNumber}</span>
                      <span className="text-[9px] font-semibold opacity-70 mt-0.5">SUB</span>

                      {isCompleted && (
                        <span className="absolute -top-1 -right-1 bg-emerald-500 text-black text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center shadow">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Director & Verified Cast Grid */}
          {(() => {
            const rawCast = movieData.cast || movie.cast || [];
            const detailedCastList = movieData.detailedCast && movieData.detailedCast.length > 0 
              ? movieData.detailedCast 
              : rawCast.map((name, idx) => {
                  let roleLabel = "Supporting Cast";
                  if (idx === 0) roleLabel = "Hero / Lead";
                  else if (idx === 1) roleLabel = "Heroine / Co-Lead";
                  else if (idx === 2) roleLabel = "Villain / Main Antagonist";
                  return { name, roleLabel, character: idx === 0 ? "Protagonist" : idx === 1 ? "Female Lead" : idx === 2 ? "Antagonist" : undefined };
                });

            const primary3Cast = detailedCastList.slice(0, 3);
            const additionalCast = detailedCastList.slice(3);

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>
                    Director & Key Starred Cast
                  </h3>
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                    Lead Roles Verified
                  </span>
                </div>

                {/* Director Card */}
                {movieData.director && (
                  <div className={`p-3.5 rounded-2xl border flex items-center gap-3.5 max-w-md ${
                    isDarkMode ? "bg-[#12131b] border-gray-800" : "bg-slate-50 border-slate-200"
                  }`}>
                    <div className="w-10 h-10 rounded-full bg-blue-600/20 text-blue-400 font-black flex items-center justify-center text-xs shrink-0 border border-blue-500/30 shadow">
                      {movieData.director.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-black truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>{movieData.director}</p>
                      <p className="text-[10px] text-gray-400 font-semibold">Director / Filmmaker</p>
                    </div>
                  </div>
                )}

                {/* Main 3 Lead Roles: Hero, Heroine, Villain */}
                <div className="space-y-2 pt-1">
                  <p className={`text-[11px] font-extrabold uppercase tracking-wider ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>
                    Primary Lead Cast (Hero • Heroine • Villain)
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {primary3Cast.map((c, idx) => (
                      <div key={idx} className={`p-3.5 rounded-2xl border flex items-center gap-3.5 relative overflow-hidden transition hover:border-blue-500/40 ${
                        isDarkMode ? "bg-[#12131b] border-gray-800" : "bg-slate-50 border-slate-200"
                      }`}>
                        <img
                          src={getActorPhoto(c.name, c.photo)}
                          alt={c.name}
                          className={`w-12 h-12 rounded-full object-cover shrink-0 border-2 shadow-md ${
                            c.roleLabel.includes("Heroine") || c.roleLabel.includes("Co-Lead")
                              ? "border-pink-500/60"
                              : c.roleLabel.includes("Villain") || c.roleLabel.includes("Antagonist")
                                ? "border-red-500/60"
                                : "border-blue-500/60"
                          }`}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1e293b&color=38bdf8&bold=true`;
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-black truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>{c.name}</p>
                          <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-md mt-0.5 border ${
                            c.roleLabel.includes("Heroine") || c.roleLabel.includes("Co-Lead")
                              ? "bg-pink-500/15 text-pink-400 border-pink-500/30"
                              : c.roleLabel.includes("Villain") || c.roleLabel.includes("Antagonist")
                                ? "bg-red-500/15 text-red-400 border-red-500/30"
                                : "bg-blue-500/15 text-blue-400 border-blue-500/30"
                          }`}>
                            {c.roleLabel}
                          </span>
                          {c.character && (
                            <p className="text-[10px] text-gray-400 truncate mt-0.5 italic">as {c.character}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Down Arrow toggle button for full supporting cast */}
                {additionalCast.length > 0 && (
                  <div className="pt-2">
                    <button
                      onClick={() => setShowAllCast(!showAllCast)}
                      className={`w-full py-2.5 px-4 rounded-xl border font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm ${
                        isDarkMode
                          ? "bg-[#181926] hover:bg-gray-800 text-blue-400 border-gray-800"
                          : "bg-slate-100 hover:bg-slate-200 text-blue-600 border-slate-300"
                      }`}
                    >
                      <span>{showAllCast ? "Hide Additional Cast" : `View Full Cast (${additionalCast.length} More Actors)`}</span>
                      <ChevronDown size={16} className={`transition-transform duration-300 ${showAllCast ? "rotate-180 text-blue-400" : "text-blue-500"}`} />
                    </button>

                    {/* Expanded Cast Grid */}
                    {showAllCast && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-3 animate-fade-in">
                        {additionalCast.map((c, idx) => (
                          <div key={idx} className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                            isDarkMode ? "bg-[#12131b] border-gray-800" : "bg-slate-50 border-slate-200"
                          }`}>
                            <img
                              src={getActorPhoto(c.name, c.photo)}
                              alt={c.name}
                              className="w-9 h-9 rounded-full object-cover shrink-0 border border-gray-700 shadow-sm"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1e293b&color=38bdf8&bold=true`;
                              }}
                            />
                            <div className="min-w-0">
                              <p className={`text-xs font-bold truncate ${isDarkMode ? "text-white" : "text-slate-900"}`}>{c.name}</p>
                              <p className="text-[9px] text-gray-400 truncate">{c.roleLabel || "Supporting Cast"}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Similar Recommended Dramas */}
          {similarMovies.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-gray-800/60">
              <h3 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>
                <Sparkles size={14} className="text-amber-400" />
                Recommended Recommendations You May Enjoy
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {similarMovies.map((sm) => (
                  <div
                    key={sm.id}
                    onClick={() => onSelectMovie(sm)}
                    className={`group border p-2 rounded-xl cursor-pointer transition-all duration-200 text-left flex flex-col justify-between shadow-sm hover:shadow-md ${
                      isDarkMode ? "bg-[#111218] border-gray-800 hover:border-blue-500/40" : "bg-white border-slate-200 hover:border-blue-500/40"
                    }`}
                  >
                    <div className="aspect-[3/4] rounded-lg overflow-hidden mb-2 bg-black relative">
                      <img 
                        src={sm.poster} 
                        alt={sm.title} 
                        referrerPolicy="no-referrer" 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackPoster(sm.id, sm.title);
                        }}
                      />
                      <span className="absolute top-1.5 right-1.5 bg-black/80 backdrop-blur-sm text-amber-400 font-extrabold text-[9px] px-1.5 py-0.5 rounded border border-gray-800">
                        ★ {sm.rating}
                      </span>
                    </div>

                    <div>
                      <p className={`text-xs font-bold truncate group-hover:text-blue-500 ${isDarkMode ? "text-gray-200" : "text-slate-800"}`}>{sm.title}</p>
                      <p className="text-[10px] text-gray-500 truncate mt-0.5">{sm.genres.slice(0, 2).join(" • ")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audience Feedback & Reviews */}
          <div className="space-y-4 pt-4 border-t border-gray-800/60">
            <h3 className={`text-xs font-black uppercase tracking-wider flex items-center gap-2 ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>
              <MessageSquare size={14} className="text-blue-500" />
              Audience Reviews ({reviews.length})
            </h3>

            {showFeedbackToast && (
              <div className="p-3 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span>{showFeedbackToast}</span>
              </div>
            )}

            {/* Input Review Form */}
            <form onSubmit={handlePostReview} className={`p-4 rounded-2xl border space-y-3 ${
              isDarkMode ? "bg-[#111218] border-gray-800" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>Write a Review</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setNewRating(s)}
                      className="p-0.5 text-gray-500 hover:text-amber-400 transition cursor-pointer"
                    >
                      <Star size={16} className={newRating >= s ? "text-amber-400 fill-amber-400" : "text-gray-600"} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Express your thoughts about this drama..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className={`w-full text-xs pl-3 pr-10 py-2.5 rounded-xl border focus:outline-none ${
                    isDarkMode ? "bg-[#181a24] border-gray-800 text-white" : "bg-white border-slate-300 text-slate-800"
                  }`}
                  required
                />
                <button type="submit" className="absolute right-2 p-1.5 text-blue-500 hover:text-blue-400 transition cursor-pointer">
                  <Send size={14} />
                </button>
              </div>
            </form>

            {/* Reviews List */}
            {reviews.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-2">No viewer reviews yet. Be the first to express your thoughts!</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                    isDarkMode ? "bg-[#111218] border-gray-800" : "bg-slate-50 border-slate-200"
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 font-bold text-[10px] flex items-center justify-center">
                          {rev.userDisplayName.substring(0, 2).toUpperCase()}
                        </div>
                        <span className={`font-extrabold ${isDarkMode ? "text-gray-200" : "text-slate-800"}`}>{rev.userDisplayName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-500">{rev.date}</span>
                        <div className="px-2 py-0.5 rounded text-amber-400 font-extrabold text-[10px] border border-gray-700 bg-black/60">
                          ★ {rev.rating}
                        </div>
                      </div>
                    </div>
                    <p className={`leading-normal font-sans ${isDarkMode ? "text-gray-300" : "text-slate-700"}`}>{rev.comment}</p>
                    <div className="pt-1 flex items-center justify-end">
                      <button
                        onClick={() => handleUpvoteReview(rev.id)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 transition cursor-pointer border ${
                          isDarkMode ? "bg-gray-900 border-gray-800 text-gray-400 hover:text-blue-400" : "bg-white border-slate-200 text-slate-600 hover:text-blue-600"
                        }`}
                      >
                        👍 Helpful ({reviewLikes[rev.id] || 0})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* FULLSCREEN VIDEO PLAYER OVERLAY */}
        {playingEpisode && (
          <div className="absolute inset-0 bg-[#07080b] z-50 animate-fade-in flex flex-col md:flex-row overflow-hidden">
            <div className="w-full md:w-64 bg-gray-950/90 border-r border-gray-800 p-4 flex flex-col justify-between shrink-0 h-1/3 md:h-full text-left">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Tv size={15} className="text-red-500" />
                  <span className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                    Season {selectedSeasonNumber} Episodes
                  </span>
                </div>
                <div className="space-y-2 max-h-[180px] md:max-h-[380px] overflow-y-auto pr-1">
                  {episodesOfSelectedSeason.map((ep) => {
                    const epKey = `${movie.id}_S${ep.seasonNumber}_E${ep.episodeNumber}`;
                    const prog = localProgress[epKey];
                    const isComp = prog?.completed || prog?.watchProgress === 100;
                    const isActive = playingEpisode.episodeNumber === ep.episodeNumber;

                    return (
                      <div 
                        key={ep.id}
                        onClick={() => handlePlayEpisode(ep)}
                        className={`p-2 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition ${
                          isActive 
                            ? "bg-red-600/10 border-red-500/40 text-red-400 font-bold" 
                            : "bg-gray-900/40 border-transparent hover:bg-gray-900 text-gray-400 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isComp ? <span className="text-green-500 font-bold shrink-0">✔</span> : <span className="text-gray-600 shrink-0">○</span>}
                          <span className="truncate">Ep {ep.episodeNumber}. {ep.title}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={() => setPlayingEpisode(null)}
                className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Exit Player
              </button>
            </div>

            <div className="flex-1 flex flex-col justify-between p-6 relative bg-gradient-to-b from-gray-900 to-[#07080b]">
              <div className="flex items-start justify-between z-10 text-left">
                <div>
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest bg-red-600/10 border border-red-500/20 px-2 py-0.5 rounded-md">
                    Now Playing • {movie.ott} Stream
                  </span>
                  <h3 className="text-xl font-extrabold text-white mt-1">
                    {movie.title} — Season {playingEpisode.seasonNumber}, Episode {playingEpisode.episodeNumber}
                  </h3>
                </div>
                <button
                  onClick={() => setPlayingEpisode(null)}
                  className="p-2 bg-gray-900 hover:bg-red-600 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-4">
                <PlayCircle size={64} className="text-red-600 animate-pulse drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
                <span className="text-xs font-mono font-bold text-red-500 bg-red-600/10 border border-red-500/20 px-3 py-1 rounded-full uppercase tracking-widest animate-pulse mt-3">
                  Streaming active • 1080p
                </span>
              </div>

              <div className="space-y-4 z-10 pt-16">
                <div className="space-y-1 text-left">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-red-500 flex items-center gap-1">
                      <Clock size={11} /> Playback Position: {Math.floor(playbackTime)} mins
                    </span>
                    <span className="text-gray-500">Total Length: {playingEpisode.runtime} mins</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={playingEpisode.runtime}
                    step="0.5"
                    value={playbackTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPlaybackTime(val);
                      saveEpisodeProgress(playingEpisode, val, playingEpisode.runtime, val >= playingEpisode.runtime);
                    }}
                    className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1 border-t border-gray-800/60">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={handlePrevEpisode}
                      className="px-3.5 py-1.5 bg-gray-900 text-xs font-bold text-gray-300 rounded-lg border border-gray-800 cursor-pointer"
                    >
                      ◀ Prev Episode
                    </button>
                    <button
                      onClick={handleNextEpisode}
                      className="px-3.5 py-1.5 bg-red-600 text-xs font-extrabold text-white rounded-lg cursor-pointer"
                    >
                      ▶ Next Episode
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
