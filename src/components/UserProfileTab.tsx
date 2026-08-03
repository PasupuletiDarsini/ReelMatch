import React, { useState, useEffect } from "react";
import { 
  User, ShieldCheck, Mail, Calendar, Camera, Edit3, Settings, 
  Eye, Heart, Clock, MessageSquare, Key, Trash2, CheckCircle2, AlertTriangle, Play
} from "lucide-react";
import { UserProfile, UserDataStore, Movie, Review } from "../types";

interface UserProfileTabProps {
  user: UserProfile;
  userData: UserDataStore;
  allMedia: Movie[];
  onUpdateProfile: (name: string, bio: string) => Promise<void>;
  onUpdateBirthday?: (birthday: string) => Promise<void>;
}

// Preset Covers
const PRESET_COVERS = [
  { id: "interstellar", name: "Interstellar Space", url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200" },
  { id: "cyberpunk", name: "Cyberpunk City", url: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200" },
  { id: "cinema", name: "Classic Cinema Theatre", url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200" },
  { id: "anime", name: "Anime Meadow Skyline", url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200" }
];

// Preset Avatars
const PRESET_AVATARS = [
  { id: "critic", name: "Cinephile Critic", url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150" },
  { id: "geek", name: "Popcorn Collector", url: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=150" },
  { id: "noir", name: "Noir Detective", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=150" },
  { id: "star", name: "Hollywood Director", url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150" }
];

// Popular Genres list for toggling
const POPULAR_GENRES = ["Sci-Fi", "Action", "Drama", "Thriller", "Adventure", "Romance", "Comedy", "Horror", "Mystery", "Animation"];
const POPULAR_LANGUAGES = ["English", "Hindi", "Telugu", "Tamil", "Korean", "Spanish", "Japanese", "French"];

export default function UserProfileTab({
  user,
  userData,
  allMedia,
  onUpdateProfile,
  onUpdateBirthday
}: UserProfileTabProps) {
  // Navigation tabs within Profile
  const [activeSubTab, setActiveSubTab] = useState<"stats" | "favorites" | "mediaLists" | "activity" | "settings">("stats");

  // Profile Edit States
  const [displayName, setDisplayName] = useState<string>(user.displayName || "");
  const [username, setUsername] = useState<string>(user.username || user.email.split("@")[0]);
  const [fullName, setFullName] = useState<string>(user.fullName || "John Doe");
  const [bio, setBio] = useState<string>(user.bio || "Action and Thriller fan looking for smart recommendations.");
  const [birthday, setBirthday] = useState<string>(userData.birthday || "1995-06-29");
  
  // Custom design states
  const [profilePhoto, setProfilePhoto] = useState<string>(user.profilePhoto || PRESET_AVATARS[0].url);
  const [coverPhoto, setCoverPhoto] = useState<string>(user.coverPhoto || PRESET_COVERS[0].url);

  // Favorites States
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(user.favoriteGenres || ["Sci-Fi", "Action", "Thriller"]);
  const [favoriteLanguages, setFavoriteLanguages] = useState<string[]>(user.favoriteLanguages || ["English", "Korean"]);
  const [favoriteActors, setFavoriteActors] = useState<string>((user.favoriteActors || ["Christopher Nolan", "Matthew McConaughey"]).join(", "));
  const [favoriteDirectors, setFavoriteDirectors] = useState<string>((user.favoriteDirectors || ["Christopher Nolan", "Denis Villeneuve"]).join(", "));

  // Settings Toggles
  const [privateProfile, setPrivateProfile] = useState<boolean>(user.privacySettings?.privateProfile ?? false);
  const [hideWatchHistory, setHideWatchHistory] = useState<boolean>(user.privacySettings?.hideWatchHistory ?? false);
  const [hideRatings, setHideRatings] = useState<boolean>(user.privacySettings?.hideRatings ?? false);

  const [emailUpdates, setEmailUpdates] = useState<boolean>(user.notificationSettings?.emailUpdates ?? true);
  const [weeklyDigest, setWeeklyDigest] = useState<boolean>(user.notificationSettings?.weeklyDigest ?? true);
  const [newReleases, setNewReleases] = useState<boolean>(user.notificationSettings?.newReleases ?? false);

  // Password Update
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>("");

  // Feedback & Operations UI
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  
  // User reviews cache
  const [userReviews, setUserReviews] = useState<Review[]>([]);

  // Reload reviews of the specific user
  useEffect(() => {
    fetch(`/api/reviews`)
      .then(r => r.json())
      .then((data: Review[]) => {
        const mine = data.filter(r => r.userEmail.toLowerCase() === user.email.toLowerCase());
        setUserReviews(mine);
      })
      .catch(err => console.error("Error loading user reviews:", err));
  }, [user.email, userData.ratings]);

  // Handle saving the full profile details
  const handleFullSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    const payload = {
      email: user.email,
      displayName,
      bio,
      username,
      fullName,
      profilePhoto,
      coverPhoto,
      favoriteGenres,
      favoriteLanguages,
      favoriteActors: favoriteActors.split(",").map(a => a.trim()).filter(Boolean),
      favoriteDirectors: favoriteDirectors.split(",").map(d => d.trim()).filter(Boolean)
    };

    try {
      const res = await fetch("/api/profile/update-full", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save details");

      // Trigger standard callback to sync App state
      await onUpdateProfile(displayName, bio);
      if (onUpdateBirthday && birthday) {
        await onUpdateBirthday(birthday);
      }

      setSuccessMsg("Profile calibration updated successfully!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update details");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle saving privacy and notification settings
  const handleSettingsSave = async () => {
    setIsSaving(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      // 1. Privacy Update
      const res1 = await fetch("/api/profile/privacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          privacySettings: { privateProfile, hideWatchHistory, hideRatings }
        })
      });

      // 2. Notifications Update
      const res2 = await fetch("/api/profile/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          notificationSettings: { emailUpdates, weeklyDigest, newReleases }
        })
      });

      if (!res1.ok || !res2.ok) throw new Error("Settings save returned error");

      setSuccessMsg("Privacy and notification rules synchronized successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to synchronize profile settings.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle secure password change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newPassword || newPassword !== confirmNewPassword) {
      setErrorMsg("New passwords do not match or are empty!");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password change rejected");

      setSuccessMsg("Secure password has been successfully calibrated!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || "Could not change password.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle account purging / self-deletion
  const handleDeleteAccount = async () => {
    try {
      const res = await fetch("/api/profile/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email })
      });
      if (res.ok) {
        localStorage.clear();
        location.reload(); // Hard refresh to flush state and route back to login!
      } else {
        throw new Error("Purge request failed on server.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to purge account.");
      setShowDeleteModal(false);
    }
  };

  // Toggle Genre Favorite pill
  const handleToggleGenre = (genre: string) => {
    if (favoriteGenres.includes(genre)) {
      setFavoriteGenres(favoriteGenres.filter(g => g !== genre));
    } else {
      setFavoriteGenres([...favoriteGenres, genre]);
    }
  };

  // Toggle Language Favorite pill
  const handleToggleLanguage = (lang: string) => {
    if (favoriteLanguages.includes(lang)) {
      setFavoriteLanguages(favoriteLanguages.filter(l => l !== lang));
    } else {
      setFavoriteLanguages([...favoriteLanguages, lang]);
    }
  };

  // Calculate statistics
  const watchedCount = userData.history ? userData.history.length : 0;
  const savedCount = userData.watchlist ? userData.watchlist.length : 0;
  const likedCount = userData.liked ? userData.liked.length : 0;
  const ratingsCount = userData.ratings ? Object.keys(userData.ratings).length : 0;

  // Calculate Average Rating
  const scores = Object.values(userData.ratings || {});
  const avgRating = scores.length > 0 
    ? (scores.reduce((acc, score) => acc + score, 0) / scores.length).toFixed(1) 
    : "—";

  // Calculate Total Watch Time
  const totalMin = userData.history 
    ? userData.history.reduce((sum, item) => sum + (item.durationWatched || 0), 0) 
    : 0;
  const watchTimeHours = (totalMin / 60).toFixed(1);

  // Compute Favorite Genre
  let topGenre = "Sci-Fi";
  if (userData.history && userData.history.length > 0) {
    const genreCounts: Record<string, number> = {};
    const watchedSet = new Set(userData.history.map(h => h.movieId));
    allMedia
      .filter(m => watchedSet.has(m.id))
      .forEach(m => {
        m.genres.forEach(g => {
          genreCounts[g] = (genreCounts[g] || 0) + 1;
        });
      });
    const sorted = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
    if (sorted.length > 0) {
      topGenre = sorted[0][0];
    }
  }

  // Get active lists
  const watchlistItems = allMedia.filter(m => userData.watchlist.includes(m.id));
  const likedItems = allMedia.filter(m => userData.liked.includes(m.id));
  const recentlyWatchedItems = (userData.history || []).map(hist => {
    const media = allMedia.find(m => m.id === hist.movieId);
    return {
      media,
      watchedAt: hist.watchedAt,
      progress: hist.durationWatched || 10
    };
  }).filter(item => item.media !== undefined);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 font-sans text-gray-200 animate-fade-in relative">
      
      {/* 1. Cinematic Header Banner with cover and avatar edit capability */}
      <div className="relative rounded-3xl overflow-hidden border border-gray-800 shadow-xl bg-[#0d0e15] group">
        
        {/* Cover Image */}
        <div className="h-44 md:h-56 w-full relative">
          <img 
            src={coverPhoto} 
            alt="Profile Cover" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover brightness-[0.6] transition duration-500" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e15] to-transparent"></div>
          
          {/* Cover Selector Hover Controls */}
          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {PRESET_COVERS.map(cov => (
              <button
                key={cov.id}
                type="button"
                onClick={() => setCoverPhoto(cov.url)}
                title={cov.name}
                className={`p-2 bg-black/70 hover:bg-black/90 border rounded-lg text-[10px] font-bold text-white transition ${coverPhoto === cov.url ? "border-blue-500 ring-2 ring-blue-500/20" : "border-gray-800"}`}
              >
                {cov.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* User Badge Details */}
        <div className="px-6 pb-6 pt-0 flex flex-col md:flex-row items-center md:items-end gap-5 -mt-16 md:-mt-20 relative z-10">
          
          {/* Avatar Container */}
          <div className="relative group/avatar">
            <img 
              src={profilePhoto} 
              alt={displayName} 
              referrerPolicy="no-referrer"
              className="w-24 h-24 md:w-32 md:h-32 rounded-3xl object-cover border-4 border-[#0d0e15] shadow-xl bg-[#12131a]" 
            />
            {/* Avatar Selector Overlays */}
            <div className="absolute inset-0 bg-black/80 rounded-3xl opacity-0 group-hover/avatar:opacity-100 flex flex-col justify-center items-center gap-1.5 transition-opacity p-1 text-center">
              <Camera size={16} className="text-blue-400" />
              <span className="text-[8px] font-extrabold uppercase tracking-wider text-gray-300">Switch Avatar</span>
              <div className="flex gap-1 mt-1 justify-center max-w-full overflow-x-auto p-0.5">
                {PRESET_AVATARS.map(av => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setProfilePhoto(av.url)}
                    className={`w-5 h-5 rounded-full overflow-hidden border ${profilePhoto === av.url ? "border-blue-500" : "border-gray-700"}`}
                    title={av.name}
                  >
                    <img src={av.url} alt="av" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Texts info */}
          <div className="text-center md:text-left flex-1 space-y-1">
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center md:justify-start gap-1.5">
                {displayName || "Anonymous User"}
                <ShieldCheck size={18} className="text-blue-400" />
              </h1>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold self-center">
                @{username}
              </span>
            </div>
            
            <p className="text-xs text-gray-400 font-medium max-w-lg italic">
              "{bio}"
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1.5 text-xs text-gray-500 pt-1">
              <span className="flex items-center gap-1 font-medium">
                <Mail size={12} className="text-gray-600" /> {user.email}
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Calendar size={12} className="text-gray-600" /> Joined {user.joinedDate || "June 2026"}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="border-t border-gray-800/60 bg-[#0b0c11] flex overflow-x-auto">
          {[
            { id: "stats", label: "Cinephile Stats", icon: Clock },
            { id: "favorites", label: "Calibration", icon: Heart },
            { id: "mediaLists", label: "Watchlist & Likes", icon: Eye },
            { id: "activity", label: "My Reviews", icon: MessageSquare },
            { id: "settings", label: "Profile & Safety", icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-5 py-4 flex items-center gap-2 text-xs font-black tracking-wide border-b-2 whitespace-nowrap transition cursor-pointer ${activeSubTab === tab.id ? "text-blue-400 border-blue-500 bg-[#0e0f16]" : "text-gray-400 border-transparent hover:text-white hover:bg-gray-800/10"}`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

      </div>

      {/* Banner Notifications */}
      {successMsg && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-900/50 rounded-2xl text-emerald-400 text-xs text-center font-bold flex items-center justify-center gap-2 animate-fade-in shadow-lg">
          <CheckCircle2 size={16} />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-2xl text-red-400 text-xs text-center font-bold flex items-center justify-center gap-2 animate-fade-in shadow-lg">
          <AlertTriangle size={16} />
          {errorMsg}
        </div>
      )}

      {/* 2. TAB CONTENTS */}
      
      {/* Tab: Cinephile Stats */}
      {activeSubTab === "stats" && (
        <div className="space-y-6">
          {/* Stat Bento Grids */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="p-5 bg-[#0d0e15] border border-gray-800/80 rounded-2xl flex flex-col justify-between shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Total Watched</span>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-black text-white">{watchedCount}</span>
                <span className="text-xs text-gray-500">films</span>
              </div>
            </div>

            <div className="p-5 bg-[#0d0e15] border border-gray-800/80 rounded-2xl flex flex-col justify-between shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Watch Hours</span>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-black text-blue-500">{watchTimeHours}</span>
                <span className="text-xs text-gray-500">hrs</span>
              </div>
            </div>

            <div className="p-5 bg-[#0d0e15] border border-gray-800/80 rounded-2xl flex flex-col justify-between shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Average Rating</span>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-black text-amber-500">{avgRating}</span>
                <span className="text-xs text-gray-500">/ 5★</span>
              </div>
            </div>

            <div className="p-5 bg-[#0d0e15] border border-gray-800/80 rounded-2xl flex flex-col justify-between shadow-sm">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">My Reviews</span>
              <div className="flex items-baseline gap-1 mt-3">
                <span className="text-3xl font-black text-emerald-500">{userReviews.length}</span>
                <span className="text-xs text-gray-500">written</span>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Genre Affinity Panel */}
            <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Genre Affinity</h3>
              <div className="space-y-3 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">Top Genre Affinity:</span>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 font-black">{topGenre}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">Watchlist Items Saved:</span>
                  <span className="text-white font-black">{savedCount}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">Liked Catalog Titles:</span>
                  <span className="text-white font-black">{likedCount}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">Total Ratings Registered:</span>
                  <span className="text-white font-black">{ratingsCount}</span>
                </div>
              </div>
            </div>

            {/* Custom Rating Distribution Graphic (SVG based for reliability) */}
            <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">My Rating Distribution</h3>
              <div className="flex h-32 items-end justify-between gap-1 px-4 pt-4">
                {[1, 2, 3, 4, 5].map(stars => {
                  const count = scores.filter(s => Math.round(s) === stars).length;
                  const maxCount = Math.max(...[1, 2, 3, 4, 5].map(st => scores.filter(s => Math.round(s) === st).length), 1);
                  const pct = Math.max(5, (count / maxCount) * 80); // Min height 5% for visual rhythm
                  return (
                    <div key={stars} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] text-gray-500 font-bold">{count}</span>
                      <div 
                        style={{ height: `${pct}%` }}
                        className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-md transition-all duration-500 hover:from-blue-500 hover:to-indigo-400 group relative"
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 p-1 rounded bg-[#181922] border border-gray-800 text-[8px] font-bold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                          {stars} Stars: {count}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-gray-400">{stars}★</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Tab: Favorites Calibration */}
      {activeSubTab === "favorites" && (
        <form onSubmit={handleFullSave} className="p-6 bg-[#0d0e15] border border-gray-800 rounded-3xl space-y-6">
          <div>
            <h2 className="text-lg font-black text-white">Hybrid Filter Calibration</h2>
            <p className="text-xs text-gray-400 mt-0.5">Toggle favorite items to automatically realign Collaborative and Content-based recommendation vectors.</p>
          </div>

          <div className="space-y-5">
            {/* Genres */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                Favorite Genres (Select multiple)
              </label>
              <div className="flex flex-wrap gap-2">
                {POPULAR_GENRES.map(genre => {
                  const active = favoriteGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => handleToggleGenre(genre)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${active ? "bg-blue-600 text-white border border-blue-500" : "bg-[#14151f] text-gray-400 border border-gray-800 hover:text-white"}`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Languages */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                Preferred Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {POPULAR_LANGUAGES.map(lang => {
                  const active = favoriteLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${active ? "bg-blue-600 text-white border border-blue-500" : "bg-[#14151f] text-gray-400 border border-gray-800 hover:text-white"}`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actors & Directors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Favorite Actors (Comma separated)
                </label>
                <input
                  type="text"
                  value={favoriteActors}
                  onChange={(e) => setFavoriteActors(e.target.value)}
                  placeholder="Matthew McConaughey, Cillian Murphy"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Favorite Directors (Comma separated)
                </label>
                <input
                  type="text"
                  value={favoriteDirectors}
                  onChange={(e) => setFavoriteDirectors(e.target.value)}
                  placeholder="Christopher Nolan, Denis Villeneuve"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Synchronizing Filters..." : "CALIBRATE RECOMMENDATION ALGORITHM"}
          </button>
        </form>
      )}

      {/* Tab: Media lists (Watchlist & Likes) */}
      {activeSubTab === "mediaLists" && (
        <div className="space-y-8">
          
          {/* Watchlist Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
              <Eye size={14} className="text-blue-500" />
              Active Saved Watchlist ({watchlistItems.length})
            </h3>
            {watchlistItems.length === 0 ? (
              <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl text-xs text-gray-500 text-center">
                Your watchlist is empty. Tap the save icon on any movie card to add it here.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {watchlistItems.map(movie => (
                  <div key={movie.id} className="bg-[#0d0e15] border border-gray-800 rounded-2xl overflow-hidden group shadow-md relative">
                    <img 
                      src={movie.poster} 
                      alt={movie.title} 
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover group-hover:scale-105 transition duration-300" 
                    />
                    <div className="p-3 bg-gradient-to-t from-black to-black/80">
                      <span className="text-[9px] uppercase font-bold text-blue-400">{movie.ott}</span>
                      <h4 className="text-xs font-bold text-white truncate mt-0.5">{movie.title}</h4>
                      <p className="text-[10px] text-gray-400">{movie.year} • {movie.rating}★</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Liked Movies Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
              <Heart size={14} className="text-red-500" />
              Liked Collections ({likedItems.length})
            </h3>
            {likedItems.length === 0 ? (
              <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl text-xs text-gray-500 text-center">
                No titles marked as liked yet. Click the heart icon on any movie to express appreciation.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {likedItems.map(movie => (
                  <div key={movie.id} className="bg-[#0d0e15] border border-gray-800 rounded-2xl overflow-hidden group shadow-md relative">
                    <img 
                      src={movie.poster} 
                      alt={movie.title} 
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover group-hover:scale-105 transition duration-300" 
                    />
                    <div className="p-3 bg-gradient-to-t from-black to-black/80">
                      <span className="text-[9px] uppercase font-bold text-blue-400">{movie.ott}</span>
                      <h4 className="text-xs font-bold text-white truncate mt-0.5">{movie.title}</h4>
                      <p className="text-[10px] text-gray-400">{movie.year} • {movie.rating}★</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab: Activity (Recent Watched, Reviews) */}
      {activeSubTab === "activity" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Recently Watched */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
              <Clock size={14} className="text-blue-500" />
              Recently Watched History ({recentlyWatchedItems.length})
            </h3>
            {recentlyWatchedItems.length === 0 ? (
              <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl text-xs text-gray-500 text-center">
                History database empty. Play a trailer or track minutes to generate streams.
              </div>
            ) : (
              <div className="space-y-3">
                {recentlyWatchedItems.map((hist, idx) => (
                  <div key={idx} className="p-3 bg-[#0d0e15] border border-gray-800 rounded-2xl flex items-center gap-3 shadow-sm">
                    <img 
                      src={hist.media?.poster} 
                      alt={hist.media?.title} 
                      referrerPolicy="no-referrer"
                      className="w-12 h-16 rounded-lg object-cover bg-gray-900 shrink-0" 
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{hist.media?.title}</h4>
                      <span className="text-[9px] text-gray-500 font-semibold block mt-0.5">
                        Watched on {new Date(hist.watchedAt).toLocaleDateString()}
                      </span>
                      {/* Duration Progress bar */}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1 bg-gray-800 rounded-full flex-1 overflow-hidden">
                          <div 
                            style={{ width: `${Math.min(100, (hist.progress / 45) * 100)}%` }} 
                            className="h-full bg-blue-500 rounded-full"
                          ></div>
                        </div>
                        <span className="text-[9px] font-bold text-gray-400 font-mono">
                          {hist.progress}m
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Written Reviews */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
              <MessageSquare size={14} className="text-emerald-500" />
              My Reviews & Critiques ({userReviews.length})
            </h3>
            {userReviews.length === 0 ? (
              <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-2xl text-xs text-gray-500 text-center">
                You haven't authored any movie reviews yet. Open any movie details popup to write one.
              </div>
            ) : (
              <div className="space-y-3">
                {userReviews.map(rev => {
                  const m = allMedia.find(item => item.id === rev.movieId);
                  return (
                    <div key={rev.id} className="p-4 bg-[#0d0e15] border border-gray-800 rounded-2xl space-y-2 shadow-sm">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-black text-white">{m ? m.title : "Unknown Film"}</h4>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 font-bold">
                          {rev.rating} ★
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 font-sans leading-relaxed">
                        "{rev.comment}"
                      </p>
                      <span className="text-[9px] text-gray-500 block">
                        Published on {rev.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Tab: Profile and Safety settings */}
      {activeSubTab === "settings" && (
        <div className="space-y-6">
          
          {/* Main profile fields edit */}
          <form onSubmit={handleFullSave} className="p-6 bg-[#0d0e15] border border-gray-800 rounded-3xl space-y-6">
            <div>
              <h2 className="text-base font-black text-white">Profile Details Settings</h2>
              <p className="text-xs text-gray-400">Configure your username, display tags, bio summary and other MERN profile parameters.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Birthday Calibration
                </label>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Personal Biography
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Saving details..." : "SAVE PROFILE DETAILS"}
            </button>
          </form>

          {/* Privacy and Notification toggles */}
          <div className="p-6 bg-[#0d0e15] border border-gray-800 rounded-3xl space-y-6">
            <div>
              <h2 className="text-base font-black text-white">Privacy & Notification Settings</h2>
              <p className="text-xs text-gray-400">Configure safety permissions and communications parameters.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Privacy rules */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Privacy Controls</h4>
                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={privateProfile}
                      onChange={(e) => setPrivateProfile(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Private Cinephile Profile</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Hide your biography, list aggregates, and joins from public view.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hideWatchHistory}
                      onChange={(e) => setHideWatchHistory(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Hide Active Watch History</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Do not expose recently watched metrics to community feeds.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hideRatings}
                      onChange={(e) => setHideRatings(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Hide Written Reviews</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Ratings distribution and review logs will be private.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Notification preferences */}
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Communication Alerts</h4>
                <div className="space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={emailUpdates}
                      onChange={(e) => setEmailUpdates(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Email Newsletters & Critical Alerts</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Receive account confirmation status alerts and changes directly.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={weeklyDigest}
                      onChange={(e) => setWeeklyDigest(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">Weekly Recommendation Digest</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Receive weekly custom hybrid recommendation newsletters.</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={newReleases}
                      onChange={(e) => setNewReleases(e.target.checked)}
                      className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold text-white block">New Releases Notifications</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Alerts when movies fitting your high 5-star genre parameters are added.</span>
                    </div>
                  </label>
                </div>
              </div>

            </div>

            <button
              type="button"
              onClick={handleSettingsSave}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer"
            >
              SAVE SAFETY SETTINGS
            </button>
          </div>

          {/* Change password forms */}
          <form onSubmit={handleChangePassword} className="p-6 bg-[#0d0e15] border border-gray-800 rounded-3xl space-y-6">
            <div>
              <h2 className="text-base font-black text-white">Calibration / Change Password</h2>
              <p className="text-xs text-gray-400">Recalibrate secure account access codes to block intruder interference.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Calibrating Password..." : "CALIBRATE NEW PASSWORD"}
            </button>
          </form>

          {/* Account deletion warning block */}
          <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-3xl space-y-4">
            <div>
              <h2 className="text-base font-black text-red-400 flex items-center gap-2">
                <Trash2 size={18} />
                Danger Zone: Purge Account
              </h2>
              <p className="text-xs text-gray-400 mt-1">Once you confirm deletion of your ReelMatch account, all watchlist elements, ratings matrices, reviews, and activity histories will be permanently purged from the server's database storage.</p>
            </div>
            
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer flex items-center gap-2"
            >
              <Trash2 size={14} />
              PURGE MY ACCOUNT PERMANENTLY
            </button>
          </div>

        </div>
      )}

      {/* 3. CONFIRM DELETE MODAL OVERLAY */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#0f1016] border border-red-900/40 max-w-sm w-full p-6 rounded-3xl space-y-5 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-600/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-500">
              <AlertTriangle size={24} className="animate-bounce" />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-white">Purge Profile?</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Are you absolutely sure you wish to permanently destroy your profile <span className="text-white font-bold">{user.email}</span>? This operation is irreversible and all your data will be purged.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="py-2.5 bg-[#171821] hover:bg-[#1f202b] border border-gray-800 rounded-xl text-xs font-black text-gray-300 transition cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl transition shadow-md shadow-red-600/10 cursor-pointer"
              >
                YES, PURGE DATA
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
