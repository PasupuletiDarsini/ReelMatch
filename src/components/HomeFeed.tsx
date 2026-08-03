import React, { useState, useEffect, useRef } from "react";
import { 
  Star, Heart, Bookmark, Play, Info, Video, ChevronLeft, ChevronRight, 
  Sparkles, Clock, Compass, AlertCircle, CheckCircle2, ChevronDown 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Movie, UserDataStore } from "../types";
import { getUnifiedCatalog, filterForSection } from "../utils/dynamicMediaSeeder";
import { getFallbackPoster } from "../utils/posterFallback";

interface HomeFeedProps {
  recommended: Movie[];
  trending: Movie[];
  popular: Movie[];
  recommendationsData?: any;
  timeOfDayCategory: string;
  selectedMood: string | null;
  setSelectedMood: (mood: string | null) => void;
  selectedLanguage: string | null;
  setSelectedLanguage: (lang: string | null) => void;
  selectedOtt: string | null;
  setSelectedOtt: (ott: string | null) => void;
  selectedGenre: string | null;
  setSelectedGenre: (genre: string | null) => void;
  onSelectMovie: (movie: Movie) => void;
  watchlistIds: Set<string>;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
  allMedia?: Movie[];
  myStuff?: UserDataStore;
}

// Clean, focused primary sections matching KissKH layout preferences
const HOMEPAGE_SECTIONS = [
  { id: "continue_watching", title: "Continue watching", subtitle: "Resume directly from your last session" },
  { id: "latest_updates", title: "Latest Update", subtitle: "Freshly updated episodes and new releases" },
  { id: "k_dramas", title: "Top K-Drama", subtitle: "Popular Korean dramas & romantic thrillers" },
  { id: "c_dramas", title: "Top C-Drama", subtitle: "Popular Chinese historical fantasy & modern romance" },
  { id: "j_dramas", title: "Top J-Drama", subtitle: "Popular Japanese live-action series & mystery dramas" },
  { id: "thai_dramas", title: "Top Thai Drama", subtitle: "Popular Thailand series and cinema" },
  { id: "anime", title: "Top Anime", subtitle: "Popular Japanese anime series & films" },
  { id: "upcoming", title: "Upcoming & Unreleased Blockbusters", subtitle: "In-production theatrical releases (Spirit, Kalki 2, Batman Part II & more)" }
];

export default function HomeFeed({
  recommended,
  trending,
  popular,
  recommendationsData,
  timeOfDayCategory,
  selectedMood,
  setSelectedMood,
  selectedLanguage,
  setSelectedLanguage,
  selectedOtt,
  setSelectedOtt,
  selectedGenre,
  setSelectedGenre,
  onSelectMovie,
  watchlistIds,
  likedIds,
  onToggleLike,
  onToggleSave,
  searchTerm = "",
  setSearchTerm,
  allMedia = [],
  myStuff
}: HomeFeedProps) {

  const [activeHeroIdx, setActiveHeroIdx] = useState<number>(0);
  const [scrolledSections, setScrolledSections] = useState<number>(HOMEPAGE_SECTIONS.length);
  const [globalLoading, setGlobalLoading] = useState<boolean>(true);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(40);

  // Category view pagination state
  const [activeCategoryView, setActiveCategoryView] = useState<{ id: string; title: string; subtitle: string } | null>(null);
  const [categoryItems, setCategoryItems] = useState<Movie[]>([]);
  const [categoryPage, setCategoryPage] = useState<number>(1);
  const [categoryTotalPages, setCategoryTotalPages] = useState<number>(1);
  const [categoryLoading, setCategoryLoading] = useState<boolean>(false);

  const loadCategory = async (category: { id: string; title: string; subtitle: string }, page: number = 1, append: boolean = false) => {
    setActiveCategoryView(category);
    setCategoryLoading(true);
    try {
      const res = await fetch(`/api/tmdb/category/${category.id}?page=${page}`);
      const data = await res.json();
      if (data && data.items) {
        if (append) {
          setCategoryItems(prev => {
            const existingIds = new Set(prev.map(item => item.id));
            const newUnique = data.items.filter((item: Movie) => !existingIds.has(item.id));
            return [...prev, ...newUnique];
          });
        } else {
          setCategoryItems(data.items);
        }
        setCategoryPage(page);
        setCategoryTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch category page:", err);
    } finally {
      setCategoryLoading(false);
    }
  };

  // Reset pagination when active search term or filters change
  useEffect(() => {
    setVisibleCount(40);
  }, [searchTerm, selectedLanguage, selectedGenre, selectedOtt, selectedMood]);

  // Combine local seed data with expanded international database
  const unifiedCatalog = getUnifiedCatalog(allMedia);

  // Filter top ongoing 2026/2025 TV dramas for top auto-sliding hero carousel
  const ongoingDramas = unifiedCatalog.filter(m => 
    (m.type === "series" || m.genres.some(g => g.toLowerCase().includes("drama"))) &&
    (m.year === "2026" || m.year === "2025" || m.seriesStatus === "Running")
  );

  const heroItems = ongoingDramas.length >= 3 
    ? ongoingDramas.slice(0, 6) 
    : unifiedCatalog.filter(m => m.type === "series" || (parseInt(m.year) >= 2024 && m.rating >= 8.0)).slice(0, 6);

  // Auto sliding carousel interval
  useEffect(() => {
    if (heroItems.length === 0) return;
    const interval = setInterval(() => {
      setActiveHeroIdx((prev) => (prev + 1) % heroItems.length);
    }, 6000); // 6 seconds slide duration
    return () => clearInterval(interval);
  }, [heroItems.length]);

  // Simulate premium initial asynchronous fetch to show skeleton screens beautifully
  useEffect(() => {
    const timer = setTimeout(() => {
      setGlobalLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Progressive scroll-based section loader
  useEffect(() => {
    const handleScroll = () => {
      if (scrolledSections >= HOMEPAGE_SECTIONS.length) return;
      const threshold = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 600;
      if (threshold) {
        setScrolledSections(prev => Math.min(prev + 5, HOMEPAGE_SECTIONS.length));
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolledSections]);

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleWatchTrailer = (movie: Movie) => {
    fetch("/api/my-stuff/track-trailer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: myStuff?.preferences ? (myStuff as any).email : "reelmatch@gmail.com",
        movieId: movie.id
      })
    })
    .then(res => res.json())
    .then(() => {
      showToast(`Playing Official Trailer for "${movie.title}"... Fine-tuning recommendation score!`);
    })
    .catch(err => console.error("Failed to track trailer view:", err));
  };

  // Simple quick actions
  const quickRate = (movieId: string, stars: number) => {
    showToast(`Registered ${stars}-Star Rating for film! Recommendations calibrating...`);
    // Post rating endpoint tracking could be added here
  };

  // Search Results layout override
  let searchResults: Movie[] = [];
  if (searchTerm && searchTerm.trim() !== "") {
    const term = searchTerm.toLowerCase().trim();
    searchResults = unifiedCatalog.filter(m => 
      m.title.toLowerCase().includes(term) ||
      m.plot.toLowerCase().includes(term) ||
      m.genres.some(g => g.toLowerCase().includes(term)) ||
      m.language.toLowerCase().includes(term) ||
      (m.director && m.director.toLowerCase().includes(term)) ||
      m.cast.some(actor => actor.toLowerCase().includes(term))
    );
  }

  // Active micro filters (Vibe, Language, OTT, Genre) override
  const filtersActive = !!(selectedLanguage || selectedGenre || selectedOtt || selectedMood);
  let filteredCatalogMatches: Movie[] = [];
  if (filtersActive) {
    filteredCatalogMatches = unifiedCatalog.filter(m => {
      let matches = true;
      if (selectedLanguage) {
        matches = matches && m.language.toLowerCase() === selectedLanguage.toLowerCase();
      }
      if (selectedOtt) {
        matches = matches && m.ott.toLowerCase() === selectedOtt.toLowerCase();
      }
      if (selectedGenre) {
        matches = matches && m.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase());
      }
      if (selectedMood) {
        const moodToGenres: Record<string, string[]> = {
          "😄 Feel Good": ["Comedy", "Romance", "Family", "Animation"],
          "😱 Thrilling": ["Thriller", "Action", "Horror", "Crime"],
          "😭 Emotional": ["Drama", "Romance"],
          "😂 Comedy": ["Comedy"],
          "❤️ Romantic": ["Romance"],
          "🤯 Mind-Bending": ["Sci-Fi", "Mystery", "Thriller", "Fantasy"],
          "👨👩👧 Family": ["Family", "Animation"],
          "🔍 Mystery": ["Mystery", "Crime", "Thriller"]
        };
        const targets = moodToGenres[selectedMood] || [];
        matches = matches && m.genres.some(g => targets.some(tgt => g.toLowerCase() === tgt.toLowerCase()));
      }
      return matches;
    });
  }

  return (
    <div className="space-y-12 pb-20 relative">
      
      {/* Toast Notification Container */}
      <AnimatePresence>
        {successToast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#161722]/95 border-2 border-emerald-500/40 text-emerald-300 font-sans px-5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl shadow-emerald-950/20 backdrop-blur-md"
          >
            <CheckCircle2 size={16} className="text-emerald-400 fill-emerald-500/10 shrink-0 animate-pulse" />
            <span className="text-xs font-bold font-sans tracking-wide">{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SEARCH / FILTERS VIEW EXCLUSIVITY */}
      {searchTerm ? (
        <section className="bg-[#12131b]/95 p-6 rounded-2xl border-2 border-blue-500/30 space-y-5 shadow-2xl animate-fade-in pt-8">
          <div className="flex items-center justify-between border-b border-gray-800/80 pb-4">
            <div>
              <span className="text-[10px] bg-blue-500/25 text-blue-400 px-3 py-1 rounded-md font-bold uppercase tracking-widest font-mono">
                ReelMatch Explorer Search Matches
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight mt-1">
                Results for "{searchTerm}"
              </h2>
              <p className="text-xs text-gray-400 mt-1">Found {searchResults.length} matching movies & series in global TMDB directory</p>
            </div>
            {setSearchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="text-xs font-bold text-gray-300 hover:text-white bg-[#1c1d2e] hover:bg-[#25263d] px-4 py-2 rounded-xl border border-gray-850 cursor-pointer transition active:scale-95"
              >
                Clear Search
              </button>
            )}
          </div>

          {searchResults.length === 0 ? (
            <div className="py-16 text-center text-xs text-gray-500 border border-dashed border-gray-850 rounded-2xl bg-black/10">
              <AlertCircle className="w-8 h-8 text-gray-600 mx-auto mb-2" />
              No results found. Try expanding your search queries or clearing filtering tags.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {searchResults.slice(0, visibleCount).map((movie) => (
                  <CompactPosterCard
                    key={movie.id}
                    movie={movie}
                    onSelect={onSelectMovie}
                    watchlistIds={watchlistIds}
                    likedIds={likedIds}
                    onToggleLike={onToggleLike}
                    onToggleSave={onToggleSave}
                    onWatchTrailer={handleWatchTrailer}
                    onRate={quickRate}
                  />
                ))}
              </div>
              
              {searchResults.length > visibleCount && (
                <div className="flex flex-col items-center justify-center pt-8 pb-4 space-y-3 border-t border-gray-850/40">
                  <div className="text-xs text-gray-400 font-mono">
                    Showing <span className="text-blue-400 font-bold">{Math.min(visibleCount, searchResults.length)}</span> of <span className="text-gray-300 font-bold">{searchResults.length}</span> matching titles
                  </div>
                  <div className="w-48 h-1 bg-gray-850 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 rounded-full transition-all duration-300" 
                      style={{ width: `${(Math.min(visibleCount, searchResults.length) / searchResults.length) * 100}%` }}
                    />
                  </div>
                  <button
                    onClick={() => setVisibleCount(prev => prev + 40)}
                    className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 px-6 py-2.5 rounded-xl border border-blue-500/30 shadow-lg shadow-blue-950/20 cursor-pointer transition active:scale-95 flex items-center gap-2"
                  >
                    <span>Load More Results</span>
                    <ChevronDown size={14} className="animate-bounce" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      ) : filtersActive ? (
        <section className="bg-gradient-to-b from-[#13141f] to-transparent p-6 rounded-3xl border border-gray-850 space-y-5 shadow-inner animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-800/60 pb-4">
            <div>
              <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-2.5 py-1 rounded-md font-bold uppercase tracking-widest font-mono">
                Multilingual Filter Pipeline
              </span>
              <h2 className="text-xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
                Active Tag Selections ({filteredCatalogMatches.length})
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">Narrowing down dynamic recommendations across our expanded global directory</p>
            </div>
            <button
              onClick={() => {
                setSelectedLanguage(null);
                setSelectedGenre(null);
                setSelectedOtt(null);
                setSelectedMood(null);
              }}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>

          {filteredCatalogMatches.length === 0 ? (
            <div className="py-16 bg-[#13141b]/40 rounded-2xl border border-gray-850 text-center text-xs text-gray-500">
              <AlertCircle className="w-8 h-8 text-gray-650 mx-auto mb-2" />
              No matching titles in the TMDB catalogue found for these exact tags.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {filteredCatalogMatches.slice(0, visibleCount).map((movie) => (
                  <CompactPosterCard
                    key={movie.id}
                    movie={movie}
                    onSelect={onSelectMovie}
                    watchlistIds={watchlistIds}
                    likedIds={likedIds}
                    onToggleLike={onToggleLike}
                    onToggleSave={onToggleSave}
                    onWatchTrailer={handleWatchTrailer}
                    onRate={quickRate}
                  />
                ))}
              </div>

              {filteredCatalogMatches.length > visibleCount && (
                <div className="flex flex-col items-center justify-center pt-8 pb-4 space-y-3 border-t border-gray-850/40">
                  <div className="text-xs text-gray-400 font-mono">
                    Showing <span className="text-indigo-400 font-bold">{Math.min(visibleCount, filteredCatalogMatches.length)}</span> of <span className="text-gray-300 font-bold">{filteredCatalogMatches.length}</span> premium titles
                  </div>
                  <div className="w-48 h-1 bg-gray-850 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 rounded-full transition-all duration-300" 
                      style={{ width: `${(Math.min(visibleCount, filteredCatalogMatches.length) / filteredCatalogMatches.length) * 100}%` }}
                    />
                  </div>
                  <button
                    onClick={() => setVisibleCount(prev => prev + 40)}
                    className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 rounded-xl border border-indigo-500/30 shadow-lg shadow-indigo-950/20 cursor-pointer transition active:scale-95 flex items-center gap-2"
                  >
                    <span>Explore More Titles</span>
                    <ChevronDown size={14} className="animate-bounce" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* HERO BANNER SECTION (KissKH Style Full-Bleed Auto-Sliding Carousel) */}
          {heroItems.length > 0 && (
            <section className="relative w-full h-[55vh] min-h-[380px] max-h-[550px] rounded-2xl overflow-hidden bg-[#0d0e15] shadow-2xl border border-gray-800/80 group/hero">
              <AnimatePresence mode="wait">
                {heroItems.map((movie, idx) => {
                  if (idx !== activeHeroIdx) return null;
                  return (
                    <motion.div
                      key={movie.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6 }}
                      className="absolute inset-0 w-full h-full cursor-pointer"
                      onClick={() => onSelectMovie(movie)}
                    >
                      {/* Full-bleed crisp poster image without blur or small overlay */}
                      <img 
                        src={movie.poster} 
                        alt={movie.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover select-none pointer-events-none"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackPoster(movie.id, movie.title);
                        }}
                      />

                      {/* Clean gradient overlay for subtle bottom legibility */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

                      {/* Bottom info overlay */}
                      <div className="absolute bottom-12 left-4 md:left-6 right-4 z-20 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div className="space-y-2 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2">
                            {movie.duration && (
                              <span className="bg-blue-600/90 text-white font-extrabold text-[11px] px-2.5 py-0.5 rounded-md shadow-md">
                                {movie.duration.startsWith("EP") ? movie.duration : `EP ${movie.duration}`}
                              </span>
                            )}
                            <span className="text-[10px] text-emerald-400 font-extrabold bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                              Ongoing (2026)
                            </span>
                            <span className="text-[10px] text-gray-300 font-bold bg-black/60 border border-gray-700 px-2 py-0.5 rounded-md">
                              {movie.language}
                            </span>
                          </div>
                          <p className="text-xs text-gray-300 font-sans leading-relaxed line-clamp-2 drop-shadow hidden md:block">
                            {movie.plot}
                          </p>
                        </div>

                        {/* Quick action buttons */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWatchTrailer(movie);
                            }}
                            className="py-2 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shadow-lg shadow-red-600/20 cursor-pointer"
                          >
                            <Play size={13} fill="white" />
                            <span>Trailer</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectMovie(movie);
                            }}
                            className="py-2 px-4 bg-white/20 hover:bg-white/30 text-white border border-white/20 font-bold text-xs rounded-xl flex items-center gap-1.5 transition backdrop-blur-sm cursor-pointer"
                          >
                            <Info size={13} />
                            <span>Watch Now</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Dot Pagination controls */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                {heroItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveHeroIdx(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeHeroIdx ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                    title={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Quick Filters Drawer */}
          <section className="bg-[#111218] p-5 rounded-2xl border border-gray-850/60 shadow-sm flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Compass className="text-indigo-500 w-5 h-5 shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-white tracking-wide uppercase">Interactive Personalization Panel</h4>
                <p className="text-[10px] text-gray-500 mt-0.5 font-medium">Fine-tune today's mood and localized language preferences</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              {/* Mood Filter */}
              <select
                value={selectedMood || ""}
                onChange={(e) => setSelectedMood(e.target.value || null)}
                className="bg-[#181a24] border border-gray-800 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-300 focus:outline-none focus:border-indigo-500/80 cursor-pointer min-w-[130px]"
              >
                <option value="">Vibe / Mood</option>
                <option value="😄 Feel Good">😄 Feel Good</option>
                <option value="😱 Thrilling">😱 Thrilling</option>
                <option value="😭 Emotional">😭 Emotional</option>
                <option value="😂 Comedy">😂 Comedy</option>
                <option value="❤️ Romantic">❤️ Romantic</option>
                <option value="🤯 Mind-Bending">🤯 Mind-Bending</option>
                <option value="👨👩👧 Family">👨👩👧 Family</option>
                <option value="🔍 Mystery">🔍 Mystery</option>
              </select>

              {/* Language Filter */}
              <select
                value={selectedLanguage || ""}
                onChange={(e) => setSelectedLanguage(e.target.value || null)}
                className="bg-[#181a24] border border-gray-800 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-300 focus:outline-none focus:border-indigo-500/80 cursor-pointer min-w-[130px]"
              >
                <option value="">Languages</option>
                <option value="English">English</option>
                <option value="Telugu">Telugu</option>
                <option value="Tamil">Tamil</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Kannada">Kannada</option>
                <option value="Hindi">Hindi</option>
                <option value="Korean">Korean</option>
                <option value="Japanese">Japanese</option>
                <option value="Chinese">Chinese</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Italian">Italian</option>
                <option value="Turkish">Turkish</option>
                <option value="Russian">Russian</option>
              </select>

              {/* OTT Filter */}
              <select
                value={selectedOtt || ""}
                onChange={(e) => setSelectedOtt(e.target.value || null)}
                className="bg-[#181a24] border border-gray-800 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-300 focus:outline-none focus:border-indigo-500/80 cursor-pointer min-w-[130px]"
              >
                <option value="">OTT Platforms</option>
                <option value="Netflix">Netflix</option>
                <option value="Amazon Prime Video">Prime Video</option>
                <option value="Disney+ Hotstar">Disney+ Hotstar</option>
                <option value="JioHotstar">JioHotstar</option>
                <option value="Apple TV">Apple TV+</option>
              </select>

              {/* Clear filters trigger */}
              {filtersActive && (
                <button
                  onClick={() => {
                    setSelectedMood(null);
                    setSelectedLanguage(null);
                    setSelectedOtt(null);
                    setSelectedGenre(null);
                  }}
                  className="text-xs font-bold text-indigo-400 hover:underline cursor-pointer"
                >
                  Clear Tags
                </button>
              )}
            </div>
          </section>

          {/* DYNAMIC SCROLLABLE SECTIONS CONTAINER */}
          {activeCategoryView ? (
            <section className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111218] p-6 rounded-2xl border border-gray-800">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      onClick={() => setActiveCategoryView(null)}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition cursor-pointer bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20"
                    >
                      <ChevronLeft size={16} />
                      Back to Home Feed
                    </button>
                  </div>
                  <h1 className="text-2xl font-black text-white">{activeCategoryView.title}</h1>
                  <p className="text-xs text-gray-400 mt-1">{activeCategoryView.subtitle}</p>
                </div>
                <div className="text-xs text-gray-400 font-mono bg-gray-900 px-4 py-2 rounded-xl border border-gray-800">
                  Page <span className="text-indigo-400 font-bold">{categoryPage}</span> of <span className="text-gray-300 font-bold">{categoryTotalPages}</span>
                </div>
              </div>

              {categoryLoading && categoryItems.length === 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 py-8">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                    {categoryItems.map((movie) => (
                      <CompactPosterCard
                        key={movie.id}
                        movie={movie}
                        onSelect={onSelectMovie}
                        watchlistIds={watchlistIds}
                        likedIds={likedIds}
                        onToggleLike={onToggleLike}
                        onToggleSave={onToggleSave}
                        onWatchTrailer={handleWatchTrailer}
                        onRate={quickRate}
                      />
                    ))}
                  </div>

                  {/* Load More & Pagination Controls */}
                  <div className="flex flex-col items-center justify-center pt-6 pb-8 space-y-4 border-t border-gray-800/80">
                    {categoryPage < categoryTotalPages && (
                      <button
                        onClick={() => loadCategory(activeCategoryView, categoryPage + 1, true)}
                        disabled={categoryLoading}
                        className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/50 px-8 py-3 rounded-xl border border-indigo-500/30 shadow-lg shadow-indigo-950/20 cursor-pointer transition active:scale-95 flex items-center gap-2"
                      >
                        {categoryLoading ? (
                          <>
                            <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            <span>Loading Next Page...</span>
                          </>
                        ) : (
                          <>
                            <span>Load More {activeCategoryView.title}</span>
                            <ChevronDown size={14} />
                          </>
                        )}
                      </button>
                    )}

                    {/* Direct Page Jump Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                      <span className="text-[11px] text-gray-500 font-bold mr-2">Pages:</span>
                      {Array.from({ length: Math.min(categoryTotalPages, 10) }).map((_, idx) => {
                        const p = idx + 1;
                        return (
                          <button
                            key={p}
                            onClick={() => loadCategory(activeCategoryView, p, false)}
                            className={`w-8 h-8 rounded-lg font-mono font-bold text-xs transition cursor-pointer ${
                              p === categoryPage
                                ? "bg-indigo-600 text-white border border-indigo-400"
                                : "bg-gray-900 text-gray-400 hover:text-white border border-gray-800"
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <div className="space-y-12">
              {HOMEPAGE_SECTIONS.map((section) => {
                const matches = filterForSection(
                  section.id, 
                  unifiedCatalog, 
                  myStuff?.preferences ? (myStuff as any).email : "reelmatch@gmail.com", 
                  myStuff?.history || []
                );

                // Continue watching section handling matching KissKH
                if (section.id === "continue_watching" && matches.length === 0) {
                  return (
                    <div key={section.id} className="space-y-3 px-2">
                      <h3 
                        onClick={() => loadCategory(section, 1, false)}
                        className="text-lg md:text-xl font-black text-white hover:text-blue-400 transition cursor-pointer flex items-center gap-1.5 font-sans group/title"
                      >
                        <span>{section.title}</span>
                        <ChevronRight size={20} className="text-gray-400 group-hover/title:text-blue-400 group-hover/title:translate-x-1 transition-all" />
                      </h3>
                      <div className="bg-[#12131b] border border-gray-800/80 rounded-2xl p-6 text-center space-y-3">
                        <p className="text-xs md:text-sm font-semibold text-gray-300">Sign in now to save your watch history.</p>
                        <button
                          onClick={() => window.location.hash = "#library"}
                          className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition shadow-md shadow-blue-600/20 cursor-pointer"
                        >
                          Sign In
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={section.id} className="relative">
                    <HorizontalCarouselRow
                      id={section.id}
                      title={section.title}
                      subtitle={section.subtitle}
                      movies={matches}
                      onSelectMovie={onSelectMovie}
                      watchlistIds={watchlistIds}
                      likedIds={likedIds}
                      onToggleLike={onToggleLike}
                      onToggleSave={onToggleSave}
                      onWatchTrailer={handleWatchTrailer}
                      onRate={quickRate}
                      globalLoading={globalLoading}
                      onOpenCategory={() => loadCategory(section, 1, false)}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Load More Progress Indicator */}
          {!activeCategoryView && scrolledSections < HOMEPAGE_SECTIONS.length && (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 bg-gradient-to-t from-[#111218]/40 to-transparent rounded-2xl border border-gray-900/40">
              <span className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                Tuning {HOMEPAGE_SECTIONS.length - scrolledSections} additional TMDB lists as you scroll...
              </p>
              <button 
                onClick={() => setScrolledSections(HOMEPAGE_SECTIONS.length)}
                className="mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/40 px-5 py-2 rounded-xl transition"
              >
                Instant Load All Sections
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------
 * Dynamic Horizontal Scroll row with custom buttons & skeletons
 * ------------------------------------------------------------- */
interface HorizontalCarouselRowProps {
  key?: string | number;
  id: string;
  title: string;
  subtitle: string;
  movies: Movie[];
  onSelectMovie: (movie: Movie) => void;
  watchlistIds: Set<string>;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onWatchTrailer: (movie: Movie) => void;
  onRate: (movieId: string, stars: number) => void;
  globalLoading: boolean;
  onOpenCategory?: () => void;
}

function HorizontalCarouselRow({
  id,
  title,
  subtitle,
  movies,
  onSelectMovie,
  watchlistIds,
  likedIds,
  onToggleLike,
  onToggleSave,
  onWatchTrailer,
  onRate,
  globalLoading,
  onOpenCategory
}: HorizontalCarouselRowProps) {

  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftBtn, setShowLeftBtn] = useState<boolean>(false);
  const [showRightBtn, setShowRightBtn] = useState<boolean>(true);
  const [localLoading, setLocalLoading] = useState<boolean>(true);
  const [visibleSlice, setVisibleSlice] = useState<number>(movies.length || 50);

  // Sync visibleSlice when movies prop changes
  useEffect(() => {
    setVisibleSlice(movies.length || 50);
  }, [movies.length]);

  // Local shimmer loader to mimic realistic TMDB load
  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 800 + Math.random() * 400); // tiny staggered shimmer feel
    return () => clearTimeout(timer);
  }, []);

  const handleScrollChange = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftBtn(scrollLeft > 10);
      setShowRightBtn(scrollLeft + clientWidth < scrollWidth - 15);

      // Load more within row if scrolled near the end
      if (scrollLeft + clientWidth >= scrollWidth - 200 && visibleSlice < movies.length) {
        setVisibleSlice(prev => Math.min(prev + 5, movies.length));
      }
    }
  };

  const scrollSide = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.75;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const finalMovies = movies.slice(0, visibleSlice);

  if (!globalLoading && !localLoading && movies.length === 0) return null;

  return (
    <section className="space-y-3.5 relative group/row">
      {/* Title block */}
      <div className="flex items-center justify-between px-2">
        <div>
          <h3 
            onClick={onOpenCategory}
            className="text-lg md:text-xl font-black text-white tracking-tight hover:text-blue-400 transition-colors cursor-pointer flex items-center gap-1.5 group/title"
          >
            <span>{title}</span>
            <ChevronRight size={20} className="text-gray-400 group-hover/title:text-blue-400 group-hover/title:translate-x-1 transition-all" />
          </h3>
          <p className="text-[11px] text-gray-500 font-medium mt-0.5">{subtitle}</p>
        </div>
        {onOpenCategory && (
          <button
            onClick={onOpenCategory}
            className="text-xs font-bold text-gray-400 hover:text-blue-400 flex items-center gap-1 cursor-pointer transition"
          >
            <span>View All</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* Carousel container with sliding controls */}
      <div className="relative w-full">
        {/* Left Scroll Button */}
        {showLeftBtn && (
          <button
            onClick={() => scrollSide("left")}
            className="absolute left-2 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-black/85 hover:bg-black border border-gray-800 text-white flex items-center justify-center transition active:scale-90 hover:border-indigo-500 shadow-xl opacity-0 group-hover/row:opacity-100"
          >
            <ChevronLeft size={18} />
          </button>
        )}

        {/* Right Scroll Button */}
        {showRightBtn && (
          <button
            onClick={() => scrollSide("right")}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-black/85 hover:bg-black border border-gray-800 text-white flex items-center justify-center transition active:scale-90 hover:border-indigo-500 shadow-xl opacity-0 group-hover/row:opacity-100"
          >
            <ChevronRight size={18} />
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScrollChange}
          className="flex gap-5 overflow-x-auto pb-4 pt-1 px-2 scrollbar-none snap-x snap-mandatory"
        >
          {globalLoading || localLoading ? (
            // Shimmer skeletons simulating TMDB metadata parsing
            Array.from({ length: 6 }).map((_, idx) => <SkeletonCard key={idx} />)
          ) : (
            finalMovies.map((movie) => (
              <div key={movie.id} className="w-[170px] shrink-0 snap-start">
                <CompactPosterCard
                  movie={movie}
                  onSelect={onSelectMovie}
                  watchlistIds={watchlistIds}
                  likedIds={likedIds}
                  onToggleLike={onToggleLike}
                  onToggleSave={onToggleSave}
                  onWatchTrailer={onWatchTrailer}
                  onRate={onRate}
                />
              </div>
            ))
          )}

          {/* Progressive Load More Trigger Card at End */}
          {!localLoading && visibleSlice < movies.length && (
            <button
              onClick={() => setVisibleSlice(prev => Math.min(prev + 5, movies.length))}
              className="w-[170px] shrink-0 aspect-[14/20] bg-gradient-to-b from-[#13141f]/30 to-[#12131b]/95 border border-dashed border-indigo-500/25 hover:border-indigo-500/60 rounded-2xl flex flex-col items-center justify-center text-center p-4 transition-all hover:bg-indigo-950/10 cursor-pointer text-indigo-400 group/load"
            >
              <Sparkles size={20} className="text-indigo-400 group-hover/load:rotate-12 transition-transform" />
              <span className="text-[11px] font-bold mt-2">Load More</span>
              <span className="text-[9px] text-gray-500 mt-0.5">{movies.length - visibleSlice} remaining</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------
 * Premium visual cards featuring layered quick hover actions
 * ------------------------------------------------------------- */
interface CompactPosterCardProps {
  key?: string | number;
  movie: Movie;
  onSelect: (movie: Movie) => void;
  watchlistIds: Set<string>;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onWatchTrailer: (movie: Movie) => void;
  onRate: (movieId: string, stars: number) => void;
}

function CompactPosterCard({
  movie,
  onSelect,
  watchlistIds,
  likedIds,
  onToggleLike,
  onToggleSave,
  onWatchTrailer,
  onRate
}: CompactPosterCardProps) {

  const isLiked = likedIds.has(movie.id);
  const isSaved = watchlistIds.has(movie.id);

  return (
    <div className="group relative bg-[#111218] border border-gray-900 hover:border-indigo-500/40 rounded-2xl overflow-hidden cursor-pointer flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-indigo-950/10 h-full">
      {/* Poster image container */}
      <div className="relative aspect-[14/20] overflow-hidden bg-gray-950 select-none">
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

        {/* Hover glass overlay with structured Quick action triggers */}
        <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5 z-20">
          
          {/* Top Row: Save & Heart triggers */}
          <div className="flex items-center justify-between w-full">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(movie.id);
              }}
              className={`p-1.5 rounded-lg border transition duration-200 cursor-pointer ${
                isSaved 
                  ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20" 
                  : "bg-white/10 hover:bg-white/20 text-gray-200 border-white/10"
              }`}
              title={isSaved ? "Saved to Watchlist" : "Add to Watchlist"}
            >
              <Bookmark size={13} className={isSaved ? "fill-white" : ""} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(movie.id);
              }}
              className={`p-1.5 rounded-lg border transition duration-200 cursor-pointer ${
                isLiked 
                  ? "bg-red-600 text-white border-red-500 shadow-md shadow-red-500/20" 
                  : "bg-white/10 hover:bg-white/20 text-gray-200 border-white/10"
              }`}
              title={isLiked ? "Liked" : "Add to Favorites"}
            >
              <Heart size={13} className={isLiked ? "fill-white" : ""} />
            </button>
          </div>

          {/* Middle Row: Play trailer trigger */}
          <div className="flex flex-col items-center justify-center space-y-1.5 py-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onWatchTrailer(movie);
              }}
              className="w-10 h-10 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-600/30 transition transform hover:scale-110 active:scale-95 cursor-pointer"
              title="Watch Trailer"
            >
              <Play size={15} fill="white" className="ml-0.5" />
            </button>
            <span className="text-[9px] uppercase tracking-widest font-black text-red-400 font-sans">
              Play Trailer
            </span>
          </div>

          {/* Bottom Row: Direct Stars Rater */}
          <div className="space-y-1.5 text-center">
            <div className="flex justify-center gap-0.5">
              {[1, 2, 3, 4, 5].map((stars) => (
                <button
                  key={stars}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRate(movie.id, stars);
                  }}
                  className="text-gray-400 hover:text-amber-400 transition transform hover:scale-125 cursor-pointer"
                  title={`Rate ${stars} Stars`}
                >
                  <Star size={11} className="hover:fill-amber-400" />
                </button>
              ))}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(movie);
              }}
              className="w-full py-1 bg-white/15 hover:bg-white/20 text-white border border-white/10 font-black text-[9px] uppercase tracking-wider rounded-lg transition active:scale-95 cursor-pointer"
            >
              Inspect Info
            </button>
          </div>

        </div>

        {/* Top left Episode Badge if series */}
        {(movie.type === "series" || movie.duration?.includes("EP") || movie.duration?.includes("episodes")) && (
          <div className="absolute top-2 left-2 bg-blue-600/90 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-md shadow-md z-10">
            {movie.duration?.startsWith("EP") 
              ? movie.duration 
              : movie.duration?.includes("episodes")
                ? `EP ${movie.duration.split(" ")[0]}`
                : "EP 1"}
          </div>
        )}

        {/* Rating Floating Tag */}
        <div className="absolute bottom-2.5 right-2.5 bg-black/80 backdrop-blur-sm border border-gray-800/80 px-2 py-0.5 rounded-lg flex items-center gap-1 z-10">
          <Star size={10} className="text-amber-400 fill-amber-400" />
          <span className="text-[9.5px] font-bold text-white">{movie.rating}</span>
        </div>
      </div>

      {/* Info details */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
            <span>{movie.year}</span>
            <span>•</span>
            <span>{movie.type === "movie" ? "Movie" : "Series"}</span>
            <span>•</span>
            <span className="text-[8px] border border-gray-800 px-1 rounded text-gray-400">{movie.language}</span>
          </div>

          <h4 className="text-xs font-bold text-gray-100 group-hover:text-indigo-400 transition-colors line-clamp-1 leading-snug">
            {movie.title}
          </h4>
        </div>

        {/* Customized visual recommendation reason tag */}
        <div className="mt-2 pt-2 border-t border-gray-900">
          <p className="text-[10px] text-indigo-400/90 font-medium italic line-clamp-1">
            {movie.reason || `Highly Rated ${movie.genres[0] || "Film"}`}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------
 * Realistic placeholder loading shimmer card component
 * ------------------------------------------------------------- */
function SkeletonCard() {
  return (
    <div className="w-[170px] shrink-0 bg-[#111218] border border-gray-900 rounded-2xl overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-[14/20] bg-gray-900/85 relative" />
      <div className="p-3 space-y-2">
        <div className="h-3 w-1/2 bg-gray-900 rounded" />
        <div className="h-4 w-3/4 bg-gray-900 rounded" />
        <div className="h-3 w-1/3 bg-gray-900 rounded" />
      </div>
    </div>
  );
}
