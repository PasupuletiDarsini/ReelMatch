import React, { useState, useEffect } from "react";
import { 
  Activity, Users, Film, PlusCircle, Trash2, Edit3, 
  RefreshCw, BarChart2, Search, Database, ShieldCheck, 
  Check, X, Sliders, Globe, Tv, AlertCircle
} from "lucide-react";
import { Movie, UserProfile } from "../types";

interface AdminPanelProps {
  allMedia: Movie[];
  currentUserEmail: string;
  onRefreshMedia: () => Promise<void>;
}

interface AnalyticsData {
  catalogSummary: {
    totalTitles: number;
    totalMovies: number;
    totalSeries: number;
    totalUsers: number;
    totalLogs: number;
  };
  genreDistribution: Record<string, number>;
  ottDistribution: Record<string, number>;
  topLiked: { id: string; title: string; count: number }[];
  topWatched: { id: string; title: string; count: number }[];
  systemPerformance: {
    recommendationCacheHit: string;
    averageComputeTimeMs: string;
    redisStatus: string;
  };
}

interface SystemLog {
  timestamp: string;
  message: string;
  type: string;
}

interface UserWithStats extends UserProfile {
  watchlistCount: number;
  historyCount: number;
  likedCount: number;
  ratingsCount: number;
  totalWatchTime: number;
}

export default function AdminPanel({ allMedia, currentUserEmail, onRefreshMedia }: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "catalog" | "users" | "logs">("dashboard");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [users, setUsers] = useState<UserWithStats[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [logFilter, setLogFilter] = useState<string>("all");
  
  // Catalog Management Search & Filters
  const [catalogSearch, setCatalogSearch] = useState<string>("");
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  
  // Movie Add/Edit Form State
  const [formTitle, setFormTitle] = useState<string>("");
  const [formType, setFormType] = useState<"movie" | "series">("movie");
  const [formYear, setFormYear] = useState<string>("2026");
  const [formRating, setFormRating] = useState<number>(7.5);
  const [formGenres, setFormGenres] = useState<string>("Action, Drama");
  const [formPlot, setFormPlot] = useState<string>("");
  const [formCast, setFormCast] = useState<string>("");
  const [formDirector, setFormDirector] = useState<string>("");
  const [formLanguage, setFormLanguage] = useState<string>("English");
  const [formOtt, setFormOtt] = useState<string>("Netflix");
  const [formDuration, setFormDuration] = useState<string>("120 min");
  const [formPoster, setFormPoster] = useState<string>("");
  const [formSuccess, setFormSuccess] = useState<string>("");
  
  const [userSuccess, setUserSuccess] = useState<string>("");

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error("Failed to fetch admin analytics:", err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/admin/logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Failed to fetch admin logs:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error("Failed to fetch admin users:", err);
    }
  };

  const loadAllAdminData = async () => {
    setIsLoading(true);
    await Promise.all([fetchAnalytics(), fetchLogs(), fetchUsers()]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadAllAdminData();
    // Auto refresh logs every 7 seconds
    const interval = setInterval(fetchLogs, 7000);
    return () => clearInterval(interval);
  }, []);

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess("");
    const genresArr = formGenres.split(",").map(g => g.trim()).filter(Boolean);
    const castArr = formCast ? formCast.split(",").map(c => c.trim()).filter(Boolean) : ["Featured Cast"];
    
    const payload = {
      title: formTitle,
      type: formType,
      year: formYear,
      rating: Number(formRating),
      genres: genresArr,
      plot: formPlot,
      cast: castArr,
      director: formDirector || "Unknown Director",
      language: formLanguage,
      ott: formOtt,
      duration: formDuration
    };

    try {
      const res = await fetch("/api/admin/media/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setFormSuccess(`Successfully inserted "${formTitle}" into the catalog!`);
        // Reset form
        setFormTitle("");
        setFormPlot("");
        setFormCast("");
        setFormDirector("");
        setFormDuration("120 min");
        
        await onRefreshMedia();
        await fetchAnalytics();
        await fetchLogs();
      } else {
        const err = await res.json();
        alert("Failed: " + err.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMovie) return;
    
    const genresArr = typeof formGenres === "string" ? formGenres.split(",").map(g => g.trim()).filter(Boolean) : formGenres;
    const castArr = typeof formCast === "string" ? formCast.split(",").map(c => c.trim()).filter(Boolean) : formCast;

    const payload = {
      id: editingMovie.id,
      title: formTitle,
      type: formType,
      year: formYear,
      rating: Number(formRating),
      genres: genresArr,
      plot: formPlot,
      cast: castArr,
      director: formDirector,
      language: formLanguage,
      ott: formOtt,
      duration: formDuration,
      poster: formPoster
    };

    try {
      const res = await fetch("/api/admin/media/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setFormSuccess(`Successfully updated "${formTitle}"!`);
        setEditingMovie(null);
        await onRefreshMedia();
        await fetchAnalytics();
        await fetchLogs();
      } else {
        const err = await res.json();
        alert("Failed to edit: " + err.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMovie = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${title}" from the catalog?`)) return;
    try {
      const res = await fetch("/api/admin/media/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        await onRefreshMedia();
        await fetchAnalytics();
        await fetchLogs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (email.toLowerCase() === currentUserEmail.toLowerCase()) {
      alert("You cannot delete your own logged-in admin user.");
      return;
    }
    if (!confirm(`Are you sure you want to permanently delete user ${email} and all their history?`)) return;
    try {
      const res = await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, action: "delete" })
      });
      if (res.ok) {
        setUserSuccess(`Successfully deleted user ${email}`);
        await fetchUsers();
        await fetchAnalytics();
        await fetchLogs();
        setTimeout(() => setUserSuccess(""), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditMovie = (movie: Movie) => {
    setEditingMovie(movie);
    setIsAdding(false);
    setFormTitle(movie.title);
    setFormType(movie.type);
    setFormYear(movie.year);
    setFormRating(movie.rating);
    setFormGenres(movie.genres.join(", "));
    setFormPlot(movie.plot);
    setFormCast(movie.cast.join(", "));
    setFormDirector(movie.director || "");
    setFormLanguage(movie.language);
    setFormOtt(movie.ott || "Netflix");
    setFormDuration(movie.duration || "120 min");
    setFormPoster(movie.poster || "");
    setFormSuccess("");
  };

  const startAddMovieMode = () => {
    setEditingMovie(null);
    setIsAdding(true);
    setFormTitle("");
    setFormType("movie");
    setFormYear("2026");
    setFormRating(7.5);
    setFormGenres("Action, Thriller");
    setFormPlot("");
    setFormCast("");
    setFormDirector("");
    setFormLanguage("English");
    setFormOtt("Netflix");
    setFormDuration("120 min");
    setFormPoster("");
    setFormSuccess("");
  };

  // Filter Catalog
  const filteredCatalog = allMedia.filter(m => 
    m.title.toLowerCase().includes(catalogSearch.toLowerCase()) || 
    m.genres.some(g => g.toLowerCase().includes(catalogSearch.toLowerCase())) ||
    m.language.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  // Filter Logs
  const filteredLogs = logs.filter(l => 
    logFilter === "all" || l.type.toLowerCase() === logFilter.toLowerCase()
  );

  const getLogBadgeColor = (type: string) => {
    switch (type) {
      case "system": return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
      case "admin": return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "user": return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "watch": return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "click": return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "like": return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      case "search": return "bg-sky-500/10 text-sky-400 border border-sky-500/20";
      default: return "bg-gray-500/10 text-gray-400 border border-gray-500/20";
    }
  };

  if (isLoading && !analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-400">
        <RefreshCw size={36} className="animate-spin text-blue-500 mb-3" />
        <span className="text-sm font-semibold tracking-wider font-mono">Calibrating Admin Command Center...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in max-w-7xl mx-auto px-4 md:px-0">
      
      {/* Admin Title Banner */}
      <div className="bg-[#12131a] border border-gray-800 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-500 shadow-md">
            <Database size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">Admin System Control Panel</h1>
            <p className="text-xs text-gray-500 font-medium">Real-time catalog orchestration, user audit, and ML telemetry pipeline.</p>
          </div>
        </div>
        <button 
          id="admin-btn-sync"
          onClick={loadAllAdminData}
          className="flex items-center gap-2 bg-[#1b1c26] hover:bg-[#232433] border border-gray-800 text-gray-300 px-4 py-2 rounded-xl text-xs font-bold transition duration-150 active:scale-95 cursor-pointer"
        >
          <RefreshCw size={14} className="text-blue-500" />
          Sync Telemetry
        </button>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-gray-800 gap-2">
        {(["dashboard", "catalog", "users", "logs"] as const).map((tab) => (
          <button
            key={tab}
            id={`admin-subtab-${tab}`}
            onClick={() => setActiveSubTab(tab)}
            className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition duration-150 cursor-pointer ${
              activeSubTab === tab 
                ? "border-blue-500 text-blue-400" 
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* SUB TAB CONTENT */}
      
      {activeSubTab === "dashboard" && analytics && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl shadow-sm">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total catalog</div>
              <div className="text-3xl font-black text-white mt-2">{analytics.catalogSummary.totalTitles}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">{analytics.catalogSummary.totalMovies} Movies / {analytics.catalogSummary.totalSeries} Series</div>
            </div>
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl shadow-sm">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Users</div>
              <div className="text-3xl font-black text-blue-500 mt-2">{analytics.catalogSummary.totalUsers}</div>
              <div className="text-[10px] text-emerald-400 mt-1 font-mono">● Online & Syncing</div>
            </div>
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl shadow-sm">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Registered Logs</div>
              <div className="text-3xl font-black text-white mt-2">{analytics.catalogSummary.totalLogs}</div>
              <div className="text-[10px] text-purple-400 mt-1 font-mono">Live Logs Stream</div>
            </div>
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl shadow-sm">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Compute Speed</div>
              <div className="text-3xl font-black text-sky-400 mt-2">{analytics.systemPerformance.averageComputeTimeMs}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">15-Factor Vector Sort</div>
            </div>
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl shadow-sm col-span-2 lg:col-span-1">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">Redis Cache Hits</div>
              <div className="text-3xl font-black text-emerald-500 mt-2">{analytics.systemPerformance.recommendationCacheHit}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">{analytics.systemPerformance.redisStatus}</div>
            </div>
          </div>

          {/* Core Analytics SVG Bar Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Genre Popularity Bar Chart (SVG-based) */}
            <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <BarChart2 size={14} className="text-blue-500" />
                Catalog Genre Density (Item Count)
              </h3>
              
              <div className="space-y-3.5 pt-1">
                {(Object.entries(analytics.genreDistribution) as [string, number][])
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 6)
                  .map(([genre, count]) => {
                    const maxVal = Math.max(...(Object.values(analytics.genreDistribution) as number[]));
                    const percentage = maxVal > 0 ? (count / maxVal) * 100 : 0;
                    return (
                      <div key={genre} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-gray-300">{genre}</span>
                          <span className="font-mono text-gray-500">{count} items</span>
                        </div>
                        <div className="w-full h-2 bg-[#1b1c26] rounded-full overflow-hidden border border-gray-800/50">
                          <div 
                            style={{ width: `${percentage}%` }} 
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* OTT platform distribution rings/meters */}
            <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Globe size={14} className="text-blue-500" />
                Streaming Platforms (OTT Platform Distribution)
              </h3>
              
              <div className="space-y-3.5 pt-1">
                {(Object.entries(analytics.ottDistribution) as [string, number][])
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 6)
                  .map(([ott, count]) => {
                    const maxVal = Math.max(...(Object.values(analytics.ottDistribution) as number[]));
                    const percentage = maxVal > 0 ? (count / maxVal) * 100 : 0;
                    
                    const getOttColor = (name: string) => {
                      switch (name.toLowerCase()) {
                        case "netflix": return "from-red-600 to-rose-500";
                        case "prime video": return "from-blue-600 to-sky-400";
                        case "disney+ hotstar": case "hotstar": return "from-teal-600 to-emerald-400";
                        case "aha": return "from-orange-600 to-amber-500";
                        case "sony liv": case "sonyliv": return "from-purple-600 to-indigo-500";
                        default: return "from-blue-500 to-indigo-500";
                      }
                    };
                    
                    return (
                      <div key={ott} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-gray-300">{ott}</span>
                          <span className="font-mono text-gray-500">{count} titles</span>
                        </div>
                        <div className="w-full h-2 bg-[#1b1c26] rounded-full overflow-hidden border border-gray-800/50">
                          <div 
                            style={{ width: `${percentage}%` }} 
                            className={`h-full bg-gradient-to-r ${getOttColor(ott)} rounded-full`}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

          </div>

          {/* User Engagement Analytics Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Top Liked Media items */}
            <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                🔥 Most Liked Titles (Total User Likes)
              </h3>
              <div className="divide-y divide-gray-800/50">
                {analytics.topLiked.length > 0 ? (
                  analytics.topLiked.map((item, idx) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono font-black text-gray-600 text-xs w-4">#{idx+1}</span>
                        <span className="text-xs font-bold text-gray-300 truncate">{item.title}</span>
                      </div>
                      <span className="text-[10px] font-black uppercase font-mono tracking-wider bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full">
                        ❤️ {item.count} likes
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-gray-500">No user liked records computed yet.</div>
                )}
              </div>
            </div>

            {/* Top Watched Media items */}
            <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                👀 Most Watched Titles (Binge-History Count)
              </h3>
              <div className="divide-y divide-gray-800/50">
                {analytics.topWatched.length > 0 ? (
                  analytics.topWatched.map((item, idx) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono font-black text-gray-600 text-xs w-4">#{idx+1}</span>
                        <span className="text-xs font-bold text-gray-300 truncate">{item.title}</span>
                      </div>
                      <span className="text-[10px] font-black uppercase font-mono tracking-wider bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">
                        🍿 {item.count} views
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-gray-500">No watch history telemetry gathered yet.</div>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {activeSubTab === "catalog" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* CATALOG EDIT/INSERT PANEL */}
          <div className="lg:col-span-1 bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center justify-between">
              <span>{editingMovie ? "Edit Catalog Item" : "Insert Custom Movie"}</span>
              {editingMovie && (
                <button 
                  onClick={startAddMovieMode}
                  className="text-[10px] font-bold text-blue-400 hover:underline cursor-pointer"
                >
                  Switch to New Form
                </button>
              )}
            </h3>

            {formSuccess && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-800 text-emerald-400 rounded-xl text-xs text-center font-bold animate-pulse">
                {formSuccess}
              </div>
            )}

            <form onSubmit={editingMovie ? handleEditMovie : handleAddMovie} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Title</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  placeholder="e.g. Oppenheimer"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Type</label>
                  <select 
                    value={formType}
                    onChange={e => setFormType(e.target.value as "movie" | "series")}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  >
                    <option value="movie">Movie</option>
                    <option value="series">Web Series</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Release Year</label>
                  <input 
                    type="text" 
                    value={formYear}
                    onChange={e => setFormYear(e.target.value)}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold font-mono"
                    placeholder="e.g. 2024"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Rating (1-10)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="1"
                    max="10"
                    value={formRating}
                    onChange={e => setFormRating(Number(e.target.value))}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold font-mono"
                    placeholder="e.g. 8.4"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Duration / Season</label>
                  <input 
                    type="text" 
                    value={formDuration}
                    onChange={e => setFormDuration(e.target.value)}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold font-mono"
                    placeholder="e.g. 180 min"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Genres (Comma separated)</label>
                <input 
                  type="text" 
                  value={formGenres}
                  onChange={e => setFormGenres(e.target.value)}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  placeholder="e.g. Action, Thriller, Drama"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Language</label>
                  <input 
                    type="text" 
                    value={formLanguage}
                    onChange={e => setFormLanguage(e.target.value)}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                    placeholder="e.g. Telugu"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">OTT Provider</label>
                  <select 
                    value={formOtt}
                    onChange={e => setFormOtt(e.target.value)}
                    className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  >
                    <option value="Netflix">Netflix</option>
                    <option value="Prime Video">Prime Video</option>
                    <option value="Disney+ Hotstar">Disney+ Hotstar</option>
                    <option value="SonyLIV">SonyLIV</option>
                    <option value="Zee5">Zee5</option>
                    <option value="Aha">Aha</option>
                    <option value="Crunchyroll">Crunchyroll</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Director</label>
                <input 
                  type="text" 
                  value={formDirector}
                  onChange={e => setFormDirector(e.target.value)}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  placeholder="e.g. Christopher Nolan"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Cast (Comma separated)</label>
                <input 
                  type="text" 
                  value={formCast}
                  onChange={e => setFormCast(e.target.value)}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
                  placeholder="e.g. Cillian Murphy, Emily Blunt"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Plot Synopsis</label>
                <textarea 
                  rows={3}
                  value={formPlot}
                  onChange={e => setFormPlot(e.target.value)}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  placeholder="Enter dynamic movie plot description..."
                />
              </div>

              <button
                type="submit"
                id="admin-form-submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                {editingMovie ? <Edit3 size={14} /> : <PlusCircle size={14} />}
                {editingMovie ? "Commit Updates to DB" : "Add to Media Catalog"}
              </button>
            </form>
          </div>

          {/* ACTIVE DATABASE SEARCH & LIST */}
          <div className="lg:col-span-2 bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Active Catalog ({allMedia.length} Titles)
              </h3>
              
              <div className="relative w-full sm:w-60">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-500" />
                <input 
                  type="text"
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                  placeholder="Search catalog titles..."
                  className="w-full bg-[#181a24] border border-gray-800 text-xs rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="overflow-y-auto max-h-[600px] border border-gray-800 rounded-xl divide-y divide-gray-800">
              {filteredCatalog.length > 0 ? (
                filteredCatalog.map((movie) => (
                  <div key={movie.id} className="p-3.5 flex items-start justify-between gap-3 hover:bg-white/[0.02] transition">
                    <div className="flex gap-3 min-w-0">
                      <img 
                        src={movie.poster} 
                        alt="" 
                        className="w-10 h-14 object-cover rounded bg-gray-900 border border-gray-800 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs font-bold text-white truncate">{movie.title}</h4>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-mono ${
                            movie.type === "movie" ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"
                          }`}>
                            {movie.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-mono mt-0.5">{movie.year} • {movie.language} • OTT: {movie.ott || "N/A"}</p>
                        <p className="text-[10px] text-gray-400 mt-1 line-clamp-2">{movie.plot}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        id={`catalog-edit-${movie.id}`}
                        onClick={() => startEditMovie(movie)}
                        className="p-1.5 bg-[#1b1c26] hover:bg-blue-900/20 text-gray-400 hover:text-blue-400 rounded-lg transition border border-gray-800 cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        id={`catalog-delete-${movie.id}`}
                        onClick={() => handleDeleteMovie(movie.id, movie.title)}
                        className="p-1.5 bg-[#1b1c26] hover:bg-red-900/20 text-gray-400 hover:text-red-400 rounded-lg transition border border-gray-800 cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-gray-500">No matching titles found in memory DB.</div>
              )}
            </div>
          </div>

        </div>
      )}

      {activeSubTab === "users" && (
        <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Registered Users Directory
          </h3>

          {userSuccess && (
            <div className="p-3 bg-emerald-950/30 border border-emerald-800 text-emerald-400 rounded-xl text-xs text-center font-bold">
              {userSuccess}
            </div>
          )}

          <div className="overflow-x-auto border border-gray-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#181a24] border-b border-gray-800 text-gray-400 font-bold uppercase tracking-wider">
                  <th className="p-3.5">User Profile</th>
                  <th className="p-3.5">Stats</th>
                  <th className="p-3.5 font-mono">Binge Time</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[0.01] transition">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white uppercase shadow-sm">
                          {user.displayName ? user.displayName[0] : "U"}
                        </div>
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            {user.displayName}
                            {user.email.toLowerCase() === "reelmatch@gmail.com" && (
                              <span className="text-[8px] bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider border border-red-500/20">ROOT ADMIN</span>
                            )}
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">{user.email} • Joined {user.joinedDate || "June 2026"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-gray-300">
                      <div className="space-y-0.5 text-[10px]">
                        <div>🍿 Watch History: <span className="font-bold text-blue-400">{user.historyCount}</span></div>
                        <div>⭐️ Ratings: <span className="font-bold text-blue-400">{user.ratingsCount}</span></div>
                        <div>❤️ Likes: <span className="font-bold text-blue-400">{user.likedCount}</span></div>
                        <div>🔖 Watchlist: <span className="font-bold text-blue-400">{user.watchlistCount}</span></div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-gray-300 text-[11px] font-bold">
                      {Math.round(user.totalWatchTime)} mins
                    </td>
                    <td className="p-3.5 text-right">
                      {user.email.toLowerCase() !== "reelmatch@gmail.com" ? (
                        <button
                          id={`user-delete-${user.id}`}
                          onClick={() => handleDeleteUser(user.email)}
                          className="px-3 py-1.5 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-red-900/40 rounded-lg text-[10px] font-bold transition duration-100 cursor-pointer"
                        >
                          Delete Account
                        </button>
                      ) : (
                        <span className="text-[10px] text-gray-500 italic">Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === "logs" && (
        <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Real-Time Activity Telemetry
              </h3>
              <p className="text-[10px] text-gray-500 mt-1">Live tracking of active catalog changes, scoring calculations, and user events.</p>
            </div>
            
            <div className="flex flex-wrap gap-1">
              {["all", "system", "admin", "user", "watch", "click", "like", "watchlist", "search", "rate"].map((type) => (
                <button
                  key={type}
                  id={`log-filter-${type}`}
                  onClick={() => setLogFilter(type)}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border transition cursor-pointer ${
                    logFilter === type 
                      ? "bg-blue-600 border-blue-500 text-white" 
                      : "bg-[#181a24] border-gray-800 text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#090a0e] border border-gray-900 rounded-xl p-4 font-mono text-[11px] h-[500px] overflow-y-auto space-y-2 text-gray-400 scrollbar-thin">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-3.5 py-1 hover:bg-white/[0.01] rounded px-2 transition">
                  <span className="text-[10px] text-gray-600 flex-shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded tracking-wider flex-shrink-0 ${getLogBadgeColor(log.type)}`}>
                    {log.type.toUpperCase()}
                  </span>
                  <span className="text-gray-300 font-medium break-all">{log.message}</span>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 italic">No activity matching filter was logged.</div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
