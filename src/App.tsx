import React, { useState, useEffect, useRef } from "react";
import { 
  X, Star, Flame, Mail, Award, Film, Tv, Bookmark, Heart, 
  History, PlayCircle, Settings, MessageSquare, Compass,
  SlidersHorizontal, Sparkles, Send, Loader2, Globe, Layers
} from "lucide-react";
import { Movie, UserProfile, UserDataStore } from "./types";
import AuthLayout from "./components/AuthLayout";
import GoogleAllowAccess from "./components/GoogleAllowAccess";
import Sidebar from "./components/Sidebar";
import ModernHeader from "./components/ModernHeader";
import HomeFeed from "./components/HomeFeed";
import UserProfileTab from "./components/UserProfileTab";
import DetailModal from "./components/DetailModal";
import MovieCard from "./components/MovieCard";
import ReelMatchLogo from "./components/ReelMatchLogo";
import AdminPanel from "./components/AdminPanel";
import ProjectBlueprint from "./components/ProjectBlueprint";
import MyLibraryPage from "./components/MyLibraryPage";
import RecommendedTab from "./components/RecommendedTab";

export default function App() {
  // Session states
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showGoogleConsent, setShowGoogleConsent] = useState<boolean>(false);
  const [consentEmail, setConsentEmail] = useState<string>("");

  // UI state managers
  const [activeTab, setActiveTab] = useState<string>("home");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [allMedia, setAllMedia] = useState<Movie[]>([]);

  // Tab scroll position preservation map
  const mainContentRef = useRef<HTMLDivElement>(null);
  const tabScrollPositions = useRef<Record<string, number>>({});
  const movieOpenScrollPosition = useRef<number>(0);

  // Save scroll position before activeTab changes
  useEffect(() => {
    return () => {
      if (mainContentRef.current) {
        tabScrollPositions.current[activeTab] = mainContentRef.current.scrollTop;
      }
    };
  }, [activeTab]);

  // Restore scroll position after activeTab changes
  useEffect(() => {
    const savedPosition = tabScrollPositions.current[activeTab] || 0;
    const timer = setTimeout(() => {
      if (mainContentRef.current) {
        mainContentRef.current.scrollTo({
          top: savedPosition,
          behavior: "instant" as any
        });
      }
    }, 40);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Parse initial URL (supports both /tab-name and ?tab=tab-name)
  const parseCurrentUrl = () => {
    const pathname = window.location.pathname.replace(/^\/|\/$/g, "");
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const movieParam = params.get("movie");

    const validTabs = [
      "home", "movies", "series", "trending", "popular", "new-releases", 
      "hollywood", "telugu", "tamil", "malayalam", "hindi", "kdramas", 
      "jdramas", "anime", "web-series", "library", "watchlist", "history", "liked", 
      "continue", "reviews", "profile", "settings", "recommendations-custom", "ai-chat"
    ];

    let tab = "home";
    if (validTabs.includes(pathname)) {
      tab = pathname;
    } else if (tabParam && validTabs.includes(tabParam)) {
      tab = tabParam;
    }
    return { tab, movieId: movieParam };
  };

  // Sync state with native URL and browser history (Popstate)
  useEffect(() => {
    if (allMedia.length === 0) return;

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state) {
        if (state.activeTab) {
          setActiveTab(state.activeTab);
        }
        if (state.selectedMovieId) {
          const found = allMedia.find(m => m.id === state.selectedMovieId);
          setSelectedMovie(found || null);
        } else {
          setSelectedMovie(null);
        }
      } else {
        const { tab, movieId } = parseCurrentUrl();
        setActiveTab(tab);
        if (movieId) {
          const found = allMedia.find(m => m.id === movieId);
          setSelectedMovie(found || null);
        } else {
          setSelectedMovie(null);
        }
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [allMedia]);

  // Parse initial query params on mount/load
  useEffect(() => {
    if (allMedia.length === 0) return;

    const { tab, movieId } = parseCurrentUrl();
    setActiveTab(tab);
    if (movieId) {
      const found = allMedia.find(m => m.id === movieId);
      if (found) {
        setSelectedMovie(found);
      }
    }

    if (!window.history.state) {
      window.history.replaceState({
        activeTab: tab,
        selectedMovieId: movieId || null
      }, "", `/${tab}${window.location.search || `?tab=${tab}`}`);
    }
  }, [allMedia]);

  const navigateToTab = (tabId: string) => {
    // Save scroll position for the current tab first
    if (mainContentRef.current) {
      tabScrollPositions.current[activeTab] = mainContentRef.current.scrollTop;
    }
    setActiveTab(tabId);
    window.history.pushState({ activeTab: tabId, selectedMovieId: null }, "", `/${tabId}?tab=${tabId}`);
  };

  const handleSelectMovie = (m: Movie) => {
    if (mainContentRef.current) {
      movieOpenScrollPosition.current = mainContentRef.current.scrollTop;
    }
    setSelectedMovie(m);
    window.history.pushState({ activeTab, selectedMovieId: m.id }, "", `/${activeTab}?tab=${activeTab}&movie=${m.id}`);

    if (currentUser) {
      fetch("/api/my-stuff/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          movieId: m.id
        })
      })
        .then(() => {
          fetchMyStuff(); // refresh recently viewed and clicks lists
        })
        .catch(err => console.error("Failed to track click:", err));
    }
  };

  const handleCloseMovieDetail = () => {
    setSelectedMovie(null);
    window.history.pushState({ activeTab, selectedMovieId: null }, "", `/${activeTab}?tab=${activeTab}`);

    // Restore scroll position
    setTimeout(() => {
      if (mainContentRef.current && movieOpenScrollPosition.current > 0) {
        mainContentRef.current.scrollTo({
          top: movieOpenScrollPosition.current,
          behavior: "instant" as any
        });
      }
    }, 50);
  };

  const handleGoBack = () => {
    if (selectedMovie) {
      handleCloseMovieDetail();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateToTab("home");
    }
  };

  // Recommendations filters
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedOtt, setSelectedOtt] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Customize Recommendations states
  const [prefGenres, setPrefGenres] = useState<string[]>([]);
  const [prefLanguages, setPrefLanguages] = useState<string[]>([]);
  const [prefActors, setPrefActors] = useState<string[]>([]);
  const [prefDirectors, setPrefDirectors] = useState<string[]>([]);
  const [prefIndustries, setPrefIndustries] = useState<string[]>([]);
  const [prefReleaseYears, setPrefReleaseYears] = useState<string[]>([]);
  const [prefMaxRuntime, setPrefMaxRuntime] = useState<number>(180);

  // AI Chat Assistant states
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "Hello! I am ReelMatch AI. I have full knowledge of our curated movie catalog and your watch preferences. Ask me to find you a movie based on your mood, cast/director preferences, or streaming services!" }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [copiedPPT, setCopiedPPT] = useState<boolean>(false);

  // Loaded database state lists
  const [myStuff, setMyStuff] = useState<UserDataStore>({
    history: [
      { movieId: "s_spooky_in_love", durationWatched: 20, lastWatched: "2026-08-02" },
      { movieId: "s_the_east_palace", durationWatched: 18, lastWatched: "2026-08-02" },
      { movieId: "s_overdo_drama", durationWatched: 22, lastWatched: "2026-08-02" },
      { movieId: "s_queenoftears", durationWatched: 25, lastWatched: "2026-08-01" },
      { movieId: "s_lovelyrunner", durationWatched: 15, lastWatched: "2026-08-01" },
      { movieId: "s_crashlanding", durationWatched: 28, lastWatched: "2026-07-31" }
    ],
    watchlist: ["s_queenoftears", "s_lovelyrunner", "s4", "m1"],
    liked: ["s_spooky_in_love", "s_the_east_palace", "m2", "s1"],
    ratings: {
      "s_spooky_in_love": 5,
      "s_the_east_palace": 5,
      "s_overdo_drama": 5
    }
  });

  // Split recommendations
  const [recList, setRecList] = useState<Movie[]>([]);
  const [trendingList, setTrendingList] = useState<Movie[]>([]);
  const [popularList, setPopularList] = useState<Movie[]>([]);
  const [recommendationsData, setRecommendationsData] = useState<any>(null);
  const [timeCategory, setTimeCategory] = useState<string>("Late Night Binge");

  // Load user from localStorage on mount.
  useEffect(() => {
    const savedEmail = localStorage.getItem("reelmatch_email");
    const savedName = localStorage.getItem("reelmatch_name") || "Pasupuleti Lakshminarayana";
    if (savedEmail) {
      setCurrentUser({
        id: "u1",
        displayName: savedName,
        email: savedEmail,
        bio: "Movie buff looking for great storyline and action recommendations.",
        joinedDate: "June 2026"
      });
    }
  }, []);

  // Fetch all media items
  const fetchAllMedia = () => {
    fetch("/api/media")
      .then(res => res.json())
      .then(data => setAllMedia(data))
      .catch(err => console.error("Failed to load media catalogue:", err));
  };

  // Fetch specialized recommend groups
  const fetchRecommendations = () => {
    if (!currentUser) return;
    
    let url = `/api/recommendations?email=${encodeURIComponent(currentUser.email)}`;
    if (selectedMood) url += `&mood=${encodeURIComponent(selectedMood)}`;
    if (selectedLanguage) url += `&language=${encodeURIComponent(selectedLanguage)}`;
    if (selectedOtt) url += `&ott=${encodeURIComponent(selectedOtt)}`;
    if (selectedGenre) url += `&genre=${encodeURIComponent(selectedGenre)}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setRecList(data.recommended || []);
        setTrendingList(data.trending || []);
        setPopularList(data.popular || []);
        setRecommendationsData(data);
        if (data.timeOfDayCategory) {
          setTimeCategory(data.timeOfDayCategory);
        }
      })
      .catch(err => console.error("Failed to calculate recommender groups:", err));
  };

  // Fetch user personal checklists
  const fetchMyStuff = () => {
    if (!currentUser) return;
    fetch(`/api/my-stuff?email=${encodeURIComponent(currentUser.email)}`)
      .then(res => res.json())
      .then(data => {
        setMyStuff(data);
        if (data.preferences) {
          setPrefGenres(data.preferences.genres || []);
          setPrefLanguages(data.preferences.languages || []);
          setPrefActors(data.preferences.actors || []);
          setPrefDirectors(data.preferences.directors || []);
          setPrefIndustries(data.preferences.industries || []);
          setPrefReleaseYears(data.preferences.releaseYears || []);
          setPrefMaxRuntime(data.preferences.maxRuntime || 180);
        }
      })
      .catch(err => console.error("Failed to retrieve profile checklists:", err));
  };

  // Trigger loading when filters or user parameters update
  useEffect(() => {
    fetchAllMedia();
  }, []);

  // Trigger live TMDB search when user types in search bar
  useEffect(() => {
    if (!searchTerm || searchTerm.trim().length < 2) return;
    const timer = setTimeout(() => {
      fetch(`/api/external/search?q=${encodeURIComponent(searchTerm.trim())}`)
        .then(res => res.json())
        .then(tmdbResults => {
          if (Array.isArray(tmdbResults) && tmdbResults.length > 0) {
            setAllMedia(prev => {
              const map = new Map<string, Movie>();
              prev.forEach(m => map.set(m.id, m));
              tmdbResults.forEach(m => map.set(m.id, m));
              return Array.from(map.values());
            });
          }
        })
        .catch(err => console.error("Live TMDB Search error:", err));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Listen to keyboard shortcuts globally
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl) {
        const tag = activeEl.tagName.toLowerCase();
        if (tag === "input" || tag === "textarea") {
          return;
        }
      }

      if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        const searchInput = document.getElementById("header-search-input");
        if (searchInput) {
          searchInput.focus();
        }
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        const surpriseBtn = document.getElementById("surprise-me-btn");
        if (surpriseBtn) {
          surpriseBtn.click();
        }
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        const firstMoodBtn = document.querySelector('[id^="mood-btn-"]') as HTMLElement;
        if (firstMoodBtn) {
          firstMoodBtn.click();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchMyStuff();
      fetchRecommendations();
    }
  }, [currentUser, selectedMood, selectedLanguage, selectedOtt, selectedGenre, activeTab]);

  const handleLogin = (email: string, name?: string) => {
    const actName = name || email.split("@")[0];
    const profile: UserProfile = {
      id: "u_" + Date.now(),
      displayName: actName,
      email: email,
      bio: "Action and Thriller fan looking for smart recommendations.",
      joinedDate: "June 2026"
    };
    setCurrentUser(profile);
    localStorage.setItem("reelmatch_email", email);
    localStorage.setItem("reelmatch_name", actName);
    setShowGoogleConsent(false);
  };

  const handleGoogleConsentTrigger = (email: string) => {
    setConsentEmail(email);
    setShowGoogleConsent(true);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("reelmatch_email");
    localStorage.removeItem("reelmatch_name");
    setActiveTab("home");
  };

  // Interactive toggle like callbacks
  const handleToggleLike = async (movieId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/my-stuff/toggle-liked", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUser.email, movieId })
      });
      if (res.ok) {
        fetchMyStuff();
        fetchRecommendations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Watchlist saved callback
  const handleToggleSave = async (movieId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/my-stuff/toggle-watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: currentUser.email, movieId })
      });
      if (res.ok) {
        fetchMyStuff();
        fetchRecommendations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark watched or update sliders progress
  const handleMarkWatched = async (duration: number) => {
    if (!currentUser || !selectedMovie) return;
    try {
      const res = await fetch("/api/my-stuff/add-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: currentUser.email, 
          movieId: selectedMovie.id,
          durationWatched: duration 
        })
      });
      if (res.ok) {
        fetchMyStuff();
        fetchRecommendations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit custom star ratings
  const handleRateMovie = async (ratingScore: number) => {
    if (!currentUser || !selectedMovie) return;
    try {
      const res = await fetch("/api/my-stuff/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          movieId: selectedMovie.id,
          rating: ratingScore
        })
      });
      if (res.ok) {
        fetchMyStuff();
        fetchRecommendations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger search on typing key enter
  const handleSearchSubmit = (term: string) => {
    if (!term.trim()) {
      setSearchTerm("");
      return;
    }

    // Track search term on backend for preferences tuning
    if (currentUser) {
      fetch("/api/my-stuff/track-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          term: term.trim()
        })
      })
        .then(() => fetchMyStuff())
        .catch(err => console.error("Failed to track search term:", err));
    }

    // Call proximal live fetch query
    fetch(`/api/external/search?q=${encodeURIComponent(term)}`)
      .then(res => res.json())
      .then(data => {
        fetchAllMedia();
        fetchRecommendations();
        navigateToTab("home");
      })
      .catch(err => console.error("Proxied external search error:", err));
  };

  // Edit user profiles
  const handleUpdateProfile = async (displayName: string, bio: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          displayName,
          bio
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        localStorage.setItem("reelmatch_name", data.user.displayName);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Bookmark Timestamps
  const handleAddBookmark = (movieId: string, timestamp: string, note: string) => {
    if (!currentUser) return;
    fetch("/api/my-stuff/bookmarks/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: currentUser.email,
        movieId,
        timestamp,
        note
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          fetchMyStuff();
        }
      })
      .catch(err => console.error("Failed to add bookmark:", err));
  };

  const handleRemoveBookmark = (bookmarkId: string) => {
    if (!currentUser) return;
    fetch("/api/my-stuff/bookmarks/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: currentUser.email,
        bookmarkId
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          fetchMyStuff();
        }
      })
      .catch(err => console.error("Failed to remove bookmark:", err));
  };

  // Birthday update
  const handleUpdateBirthday = async (birthday: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/my-stuff/birthday/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: currentUser.email,
          birthday
        })
      });
      if (res.ok) {
        fetchMyStuff();
        fetchRecommendations(); // refresh recommendation engine triggers with birthmonth context!
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Check state to load appropriate login grids
  if (!currentUser) {
    if (showGoogleConsent) {
      return (
        <GoogleAllowAccess 
          email={consentEmail || "reelmatch@gmail.com"}
          onAllow={() => handleLogin(consentEmail || "reelmatch@gmail.com")}
          onDeny={() => setShowGoogleConsent(false)}
        />
      );
    }
    return (
      <AuthLayout 
        onLoginSuccess={handleLogin}
        onShowGoogleConsent={handleGoogleConsentTrigger}
      />
    );
  }

  // Helper variables for liked and watchlist mapping
  const watchlistSet = new Set<string>(myStuff.watchlist || []);
  const likedSet = new Set<string>(myStuff.liked || []);

  const renderActiveTabContent = () => {
    // Standard filtered catalogues
    let itemsToFilter = allMedia;

    if (selectedGenre) {
      itemsToFilter = itemsToFilter.filter(m => m.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase()));
    }

    switch (activeTab) {
      case "home":
        return (
          <HomeFeed 
            recommended={recList}
            trending={trendingList}
            popular={popularList}
            recommendationsData={recommendationsData}
            timeOfDayCategory={timeCategory}
            selectedMood={selectedMood}
            setSelectedMood={setSelectedMood}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            selectedOtt={selectedOtt}
            setSelectedOtt={setSelectedOtt}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            onSelectMovie={handleSelectMovie}
            watchlistIds={watchlistSet}
            likedIds={likedSet}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            allMedia={allMedia}
            myStuff={myStuff}
          />
        );

      case "recommended":
        return (
          <RecommendedTab 
            recommended={recList}
            allMedia={allMedia}
            onSelectMovie={handleSelectMovie}
            likedSet={likedSet}
            watchlistSet={watchlistSet}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            isDarkMode={isDarkMode}
          />
        );

      case "movies":
        const moviesList = itemsToFilter.filter(m => m.type === "movie");
        const releasedMovies = moviesList.filter(m => !m.isUpcoming && m.releaseStatus !== "Upcoming");
        const upcomingMovies = moviesList.filter(m => m.isUpcoming || m.releaseStatus === "Upcoming");
        return (
          <div className="space-y-8">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Film size={20} className="text-blue-500" />
                  Featured Movies Catalogue
                </h2>
                <p className="text-xs text-gray-400 mt-1">High fidelity blockbuster movies and cinema classics available to stream</p>
              </div>
              {releasedMovies.length === 0 ? (
                <p className="text-xs text-gray-500 py-6 text-center">No released movies match your active filter.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {releasedMovies.map(m => (
                    <MovieCard 
                      key={m.id} 
                      movie={m} 
                      onClick={() => handleSelectMovie(m)}
                      isLiked={likedSet.has(m.id)}
                      isSaved={watchlistSet.has(m.id)}
                      onToggleLike={() => handleToggleLike(m.id)}
                      onToggleSave={() => handleToggleSave(m.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            {upcomingMovies.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-gray-800/80">
                <div>
                  <h2 className="text-lg font-extrabold text-amber-400 flex items-center gap-2">
                    <Clock size={18} className="text-amber-400" />
                    Upcoming & Unreleased Blockbusters (In Production)
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">Theatrical releases currently in production (Spirit, Kalki 2, The Batman Part II & more)</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {upcomingMovies.map(m => (
                    <MovieCard 
                      key={m.id} 
                      movie={m} 
                      onClick={() => handleSelectMovie(m)}
                      isLiked={likedSet.has(m.id)}
                      isSaved={watchlistSet.has(m.id)}
                      onToggleLike={() => handleToggleLike(m.id)}
                      onToggleSave={() => handleToggleSave(m.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case "series":
      case "web-series":
        const seriesList = itemsToFilter.filter(m => m.type === "series");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Tv size={20} className="text-blue-500" />
                Web Series Recommendations
              </h2>
              <p className="text-xs text-gray-400 mt-1">Bingeable series catalog ordered by storyline reviews</p>
            </div>
            {seriesList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center">No series match your active filter.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {seriesList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "trending":
        const trendingSorted = [...allMedia].sort((a,b) => b.rating - a.rating);
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Flame size={20} className="text-red-500" />
                Trending Hits (A-List)
              </h2>
              <p className="text-xs text-gray-400 mt-1">Highly-voted web series and movie releases globally</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {trendingSorted.map(m => (
                <MovieCard 
                  key={m.id} 
                  movie={m} 
                  onClick={() => handleSelectMovie(m)}
                  isLiked={likedSet.has(m.id)}
                  isSaved={watchlistSet.has(m.id)}
                  onToggleLike={() => handleToggleLike(m.id)}
                  onToggleSave={() => handleToggleSave(m.id)}
                />
              ))}
            </div>
          </div>
        );

      case "popular":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Award size={20} className="text-indigo-500" />
                Popular Hits
              </h2>
              <p className="text-xs text-gray-400 mt-1">All-time fan favorites and trending sensations</p>
            </div>
            {popularList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">Loading recommendations...</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {popularList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "new":
      case "new-releases":
        const newReleases = allMedia.filter(m => Number(m.year) >= 2023);
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Sparkles size={20} className="text-blue-500" />
                New Additions & Releases
              </h2>
              <p className="text-xs text-gray-400 mt-1">Latest blockbusters and web series added to catalog</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {newReleases.map(m => (
                <MovieCard 
                  key={m.id} 
                  movie={m} 
                  onClick={() => handleSelectMovie(m)}
                  isLiked={likedSet.has(m.id)}
                  isSaved={watchlistSet.has(m.id)}
                  onToggleLike={() => handleToggleLike(m.id)}
                  onToggleSave={() => handleToggleSave(m.id)}
                />
              ))}
            </div>
          </div>
        );

      case "hollywood":
        const hollywoodList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "english");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Globe size={20} className="text-blue-500" />
                Hollywood Movies & Series
              </h2>
              <p className="text-xs text-gray-400 mt-1">Premium English language cinema and television series</p>
            </div>
            {hollywoodList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Hollywood content matches filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {hollywoodList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "telugu":
        const teluguList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "telugu");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Compass size={20} className="text-amber-400" />
                Telugu Movies & Shows
              </h2>
              <p className="text-xs text-gray-400 mt-1">Blockbuster Tollywood entertainment and series</p>
            </div>
            {teluguList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Telugu content matches filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {teluguList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "tamil":
        const tamilList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "tamil");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Film size={20} className="text-orange-500" />
                Tamil Movies & Shows
              </h2>
              <p className="text-xs text-gray-400 mt-1">High-voted Kollywood action drama and cinema</p>
            </div>
            {tamilList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Tamil content matches filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {tamilList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "malayalam":
        const malayalamList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "malayalam");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Sparkles size={20} className="text-teal-400" />
                Malayalam Movies & Shows
              </h2>
              <p className="text-xs text-gray-400 mt-1">Artistic Mollywood screenplays and mystery thrillers</p>
            </div>
            {malayalamList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Malayalam content matches filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {malayalamList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "hindi":
        const hindiList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "hindi");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <PlayCircle size={20} className="text-emerald-500" />
                Hindi Movies & Shows
              </h2>
              <p className="text-xs text-gray-400 mt-1">Blockbuster Bollywood releases and streaming series</p>
            </div>
            {hindiList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Hindi content matches filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {hindiList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "kdramas":
        const kdramaList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "korean");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Heart size={20} className="text-pink-500" />
                K-Dramas (Korean Wave)
              </h2>
              <p className="text-xs text-gray-400 mt-1">Immersive Korean television drama series and movies</p>
            </div>
            {kdramaList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No K-Dramas match filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {kdramaList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "jdramas":
        const jdramaList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "japanese" && !m.genres.some(g => g.toLowerCase() === "anime"));
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Sparkles size={20} className="text-yellow-500" />
                J-Dramas (Japanese Shows)
              </h2>
              <p className="text-xs text-gray-400 mt-1">Captivating Japanese live-action television and cinema</p>
            </div>
            {jdramaList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Japanese Dramas match filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {jdramaList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "anime":
        const animeList = itemsToFilter.filter(m => m.genres && m.genres.some(g => g.toLowerCase() === "anime"));
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Layers size={20} className="text-purple-500" />
                Anime Catalogue
              </h2>
              <p className="text-xs text-gray-400 mt-1">Top-tier Japanese animation series and feature movies</p>
            </div>
            {animeList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Anime matches active filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {animeList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "cdramas":
        const cdramaList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "chinese");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Sparkles size={20} className="text-red-500" />
                C-Dramas & Chinese Movies
              </h2>
              <p className="text-xs text-gray-400 mt-1">Complete collection of Chinese dramas and movies</p>
            </div>
            {cdramaList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Chinese Dramas match filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {cdramaList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "thai":
        const thaiList = itemsToFilter.filter(m => m.language && m.language.toLowerCase() === "thai");
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Globe size={20} className="text-emerald-400" />
                Thai Dramas & Movies
              </h2>
              <p className="text-xs text-gray-400 mt-1">Popular Thailand cinema, series and television</p>
            </div>
            {thaiList.length === 0 ? (
              <p className="text-xs text-gray-500 py-6 text-center font-medium">No Thai Dramas match filters.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {thaiList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "genres":
        const genres = ["Action", "Sci-Fi", "Drama", "Crime", "Thriller", "Mystery", "Anime", "Romance", "Comedy", "Documentary"];
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white">Explore Genres</h2>
              <p className="text-xs text-gray-400 mt-1">Click a category to focus your recommendations</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {genres.map(g => {
                const isCurrent = selectedGenre === g;
                return (
                  <button
                    key={g}
                    onClick={() => {
                      setSelectedGenre(isCurrent ? null : g);
                      setActiveTab("home");
                    }}
                    className={`py-6 px-4 rounded-2xl font-bold text-center border transition-all cursor-pointer ${
                      isCurrent 
                        ? "bg-blue-600/20 border-blue-500 text-blue-400" 
                        : "bg-[#12131a] hover:bg-[#181a24] text-gray-300 border-gray-800/80"
                    }`}
                  >
                    <span className="block text-xl mb-1">🎭</span>
                    {g}
                  </button>
                );
              })}
            </div>
          </div>
        );

      // MY STUFF SELECTORS
      case "library":
        return (
          <MyLibraryPage
            myStuff={myStuff}
            allMedia={allMedia}
            onSelectMovie={handleSelectMovie}
            likedSet={likedSet}
            watchlistSet={watchlistSet}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            initialSubTab="continue"
          />
        );

      case "watchlist":
        const watchlistCards = allMedia.filter(m => watchlistSet.has(m.id));
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Bookmark size={20} className="text-blue-500" />
                My Saved Watchlist
              </h2>
              <p className="text-xs text-gray-400 mt-1">Shows you are planning to watch soon</p>
            </div>
            {watchlistCards.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-10 text-center">Your list is empty. Heart or Bookmark items to fill this page!</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {watchlistCards.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={true}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "liked":
        const likedCards = allMedia.filter(m => likedSet.has(m.id));
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Heart size={20} className="text-red-500" />
                Hearted Movies & Series
              </h2>
              <p className="text-xs text-gray-400 mt-1">Items that strongly boost personal genre weights</p>
            </div>
            {likedCards.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-10 text-center">You haven't liked any items yet.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {likedCards.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={true}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "history":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <History size={20} className="text-blue-500" />
                Watch History History
              </h2>
              <p className="text-xs text-gray-400 mt-1">Completed streams and watch sessions registered server-side</p>
            </div>
            <div className="space-y-3">
              {myStuff.history.map((hist, idx) => {
                const item = allMedia.find(m => m.id === hist.movieId);
                if (!item) return null;
                return (
                  <div key={idx} className="flex gap-4 p-3 bg-[#12131a] border border-gray-800 rounded-2xl items-center">
                    <img 
                      src={item.poster} 
                      alt={item.title} 
                      className="w-12 h-16 rounded-lg object-cover" 
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=200";
                      }}
                    />
                    <div>
                      <h4 className="text-sm font-bold text-gray-100">{item.title}</h4>
                      <p className="text-xs text-gray-500 mt-1">Watched duration: {hist.durationWatched} mins • {new Date(hist.watchedAt).toLocaleDateString()}</p>
                    </div>
                    <button 
                      onClick={() => handleSelectMovie(item)}
                      className="ml-auto px-4 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg cursor-pointer"
                    >
                      Inspect Detail
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "continue":
        const continueWatchList = allMedia.filter(m => {
          const matchingHist = myStuff.history.find(h => h.movieId === m.id);
          // If watched less than a standard duration, suggest continuing binge
          return matchingHist && matchingHist.durationWatched < 110;
        });
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <PlayCircle size={20} className="text-blue-500" />
                Continue watching
              </h2>
              <p className="text-xs text-gray-400 mt-1">Pick up directly from where you left off</p>
            </div>
            {continueWatchList.length === 0 ? (
              <p className="text-xs text-gray-500 py-10 text-center">No partially watched shows. Run slider values in details modal to test!</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {continueWatchList.map(m => (
                  <MovieCard 
                    key={m.id} 
                    movie={m} 
                    onClick={() => handleSelectMovie(m)}
                    isLiked={likedSet.has(m.id)}
                    isSaved={watchlistSet.has(m.id)}
                    onToggleLike={() => handleToggleLike(m.id)}
                    onToggleSave={() => handleToggleSave(m.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case "reviews":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <MessageSquare size={20} className="text-blue-500" />
                My Reviews
              </h2>
              <p className="text-xs text-gray-400 mt-1">Review stars and commentary saved to database file</p>
            </div>
            <div className="p-4 bg-[#12131a] rounded-2xl border border-gray-800 text-xs text-gray-400 text-center">
              Write reviews in the detail modal popup of any film to instantly persist reviews.
            </div>
          </div>
        );

      // ACCOUNT SELECTORS
      case "profile":
        return (
          <UserProfileTab 
            user={currentUser}
            userData={myStuff}
            allMedia={allMedia}
            onUpdateProfile={handleUpdateProfile}
            onUpdateBirthday={handleUpdateBirthday}
          />
        );

      case "notifications":
        const notificationPills = [
          { title: "Trending Action Peak!", body: "New release 'Oppenheimer' directed by Christopher Nolan fits your high 5-star sci-fi score." },
          { title: "Weekly recommendation engine updated", body: "14-point vectors re-calculated for weekend evening watch slots." },
          { title: "TVMaze Web Series Alert", body: "Beyond Stranger Things season discuss modules got parsed into recommended feed." }
        ];
        return (
          <div className="space-y-6 max-w-xl mx-auto">
            <h2 className="text-xl font-bold text-white">Notifications Dashboard</h2>
            <div className="space-y-3">
              {notificationPills.map((notif, idx) => (
                <div key={idx} className="p-4 bg-[#12131a] border border-gray-800 rounded-2xl flex flex-col gap-1">
                  <h4 className="text-xs font-bold text-blue-400">{notif.title}</h4>
                  <p className="text-xs text-gray-300 font-sans mt-0.5">{notif.body}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case "settings":
        const generatePPTContent = () => {
          const moviesCount = allMedia.filter(m => m.type === "movie").length;
          const seriesCount = allMedia.filter(m => m.type === "series").length;
          
          const topMovies = allMedia
            .filter(m => m.type === "movie")
            .slice(0, 5)
            .map(m => `* ${m.title} (${m.year}) - Genre: ${m.genres.join(", ")}, Rating: ${m.rating}/10, OTT: ${m.ott}\n  Plot: ${m.plot}`)
            .join("\n\n");

          const topSeries = allMedia
            .filter(m => m.type === "series")
            .slice(0, 5)
            .map(m => `* ${m.title} (${m.year}) - Genre: ${m.genres.join(", ")}, Rating: ${m.rating}/10, OTT: ${m.ott}\n  Plot: ${m.plot}`)
            .join("\n\n");

          return `=====================================================
REELMATCH PRESENTATION DECK - SITE CONTENT FOR PPT
=====================================================

SLIDE 1: TITLE & PROJECT OVERVIEW
-----------------------------------------------------
* Title: ReelMatch
* Subtitle: Next-Gen Media Discovery & AI Recommendation Platform
* Key Highlights:
  - Personalized movie and series discovery matching individual user tastes.
  - Interactive companion AI Chat powered by Google's Gemini API.
  - Multi-factor algorithm: matches by genre, cast, director, language, and custom tuned sliders.
  - Clean responsive web interface with high-contrast cinematic Dark and Light modes.

SLIDE 2: THE CURATED MOVIES COLLECTION
-----------------------------------------------------
* Title: Dynamic Movies Portfolio (Total Curated Movies: ${moviesCount})
* Core Titles & Metadata:
${topMovies}

SLIDE 3: PREMIUM WEB SERIES & EPISODIC PORTFOLIO
-----------------------------------------------------
* Title: Binge-Worthy Web Series (Total Curated Series: ${seriesCount})
* Core Series Titles & Metadata:
${topSeries}

SLIDE 4: DYNAMIC PLATFORM CAPABILITIES & FEATURES
-----------------------------------------------------
* Title: Core Interactive Product Features
* Platform Features:
  - Dynamic Weights Optimizer: Allows user-customized tuning of Genre similarity vs Cast/Director vs Collaborative filters.
  - Stateful Bookmark Watchlist: Seamless real-time tracking of planned viewings.
  - Intelligent AI Recommendation Chat: Exact matches grounded in the active database.
  - Simulated Hands-Free Voice Search: Voice-assisted browsing experience.
  - Custom Reviews & Interactive Ratings: Community feedback system.

SLIDE 5: SYSTEM ARCHITECTURE & TECHNICAL BLUEPRINT
-----------------------------------------------------
* Title: Modern Full-Stack System Architecture
* Technology Stack:
  - Frontend: React 18, Vite, Tailwind CSS, Framer Motion, and Lucide Icons.
  - Backend: Node.js, Express, and Database Store.
  - AI Integrations: Google Gemini Model API for interactive discovery and recommendations chat.
  - State Management: React hooks, local states, and session persistence.
`;
        };

        const handleCopyPPTText = () => {
          const content = generatePPTContent();
          navigator.clipboard.writeText(content);
          setCopiedPPT(true);
          setTimeout(() => setCopiedPPT(false), 2000);
        };

        const handleDownloadPPTText = () => {
          const content = generatePPTContent();
          const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "ReelMatch_Presentation_Deck.txt";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        };

        return (
          <div className="space-y-6 max-w-2xl mx-auto">
            <h2 className={`text-xl font-bold flex items-center gap-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              <Settings size={20} />
              Platform Settings & Data Export
            </h2>
            
            <div className={`p-5 border rounded-2xl space-y-4 transition-all ${isDarkMode ? "bg-[#12131a] border-gray-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <h4 className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>Weights Optimizer</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Genre Factor (1):</span>
                    <span className="font-bold text-blue-400">Normal (X2)</span>
                  </div>
                  <input type="range" className="w-full h-1.5 bg-gray-900 rounded" value={60} disabled />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Collaborative Filter (2):</span>
                    <span className="font-bold text-blue-400">High weight (X3)</span>
                  </div>
                  <input type="range" className="w-full h-1.5 bg-gray-900 rounded" value={85} disabled />
                </div>
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Cast & Director (3):</span>
                    <span className="font-bold text-blue-400">Medium (X1.5)</span>
                  </div>
                  <input type="range" className="w-full h-1.5 bg-gray-900 rounded" value={45} disabled />
                </div>
              </div>
            </div>

            {/* PowerPoint Exporter Section */}
            <div className={`p-5 border rounded-2xl space-y-4 transition-all ${isDarkMode ? "bg-[#12131a] border-gray-800" : "bg-white border-slate-200 shadow-sm"}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>Presentation Outline Deck Exporter</h4>
                  <p className="text-xs text-gray-500 mt-1">Export every single detail, show catalog, and platform structure formatted as PowerPoint slides!</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyPPTText}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                    title="Copy full PPT slide text outline to clipboard"
                  >
                    {copiedPPT ? "Copied!" : "Copy Slide Text"}
                  </button>
                  <button
                    onClick={handleDownloadPPTText}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                    title="Download Slide Deck as TXT file"
                  >
                    Download .TXT
                  </button>
                </div>
              </div>

              {/* Collapsible/Scrollable Deck Content Preview */}
              <div className="space-y-2">
                <span className={`text-[11px] font-bold ${isDarkMode ? "text-gray-400" : "text-slate-500"}`}>Slide Outline Preview:</span>
                <div className={`p-3.5 border rounded-xl text-[11px] max-h-64 overflow-y-auto ${isDarkMode ? "bg-black/50 border-gray-800/80 text-gray-300 font-mono" : "bg-slate-50 border-slate-200 text-slate-700 font-mono"}`}>
                  <pre className="whitespace-pre-wrap font-mono leading-relaxed">{generatePPTContent()}</pre>
                </div>
              </div>
            </div>
          </div>
        );

      case "recommendations-custom":
        const handleSavePreferences = async (e: React.FormEvent) => {
          e.preventDefault();
          if (!currentUser) return;
          try {
            const payload = {
              email: currentUser.email,
              preferences: {
                genres: prefGenres,
                languages: prefLanguages,
                actors: prefActors,
                directors: prefDirectors,
                industries: prefIndustries,
                releaseYears: prefReleaseYears,
                maxRuntime: prefMaxRuntime
              }
            };
            const res = await fetch("/api/profile/preferences", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
            });
            if (res.ok) {
              alert("Preferences updated successfully! Your smart feeds are now calibrated.");
              fetchMyStuff();
              fetchRecommendations();
            }
          } catch (err) {
            console.error(err);
          }
        };

        const togglePrefGenre = (g: string) => {
          setPrefGenres(prev => prev.includes(g) ? prev.filter(item => item !== g) : [...prev, g]);
        };
        const togglePrefLanguage = (l: string) => {
          setPrefLanguages(prev => prev.includes(l) ? prev.filter(item => item !== l) : [...prev, l]);
        };
        const togglePrefIndustry = (ind: string) => {
          setPrefIndustries(prev => prev.includes(ind) ? prev.filter(item => item !== ind) : [...prev, ind]);
        };
        const togglePrefReleaseYear = (y: string) => {
          setPrefReleaseYears(prev => prev.includes(y) ? prev.filter(item => item !== y) : [...prev, y]);
        };

        return (
          <div className="space-y-6 max-w-2xl mx-auto animate-fade-in pb-12">
            <div>
              <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                <SlidersHorizontal size={24} className="text-blue-500" />
                Customize Recommendations
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Calibrate the multi-factor scoring engine manually. Changes immediately affect your trending, popular, and customized recommended carousels.
              </p>
            </div>

            <form onSubmit={handleSavePreferences} className="space-y-6 bg-[#12131a] p-6 border border-gray-800 rounded-2xl">
              {/* Genres Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Favorite Genres
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Action", "Sci-Fi", "Drama", "Crime", "Thriller", "Mystery", "Anime", "Romance", "Comedy", "Documentary"].map(g => {
                    const active = prefGenres.includes(g);
                    return (
                      <button
                        type="button"
                        key={g}
                        onClick={() => togglePrefGenre(g)}
                        className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                          active 
                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/15" 
                            : "bg-[#181a24] hover:bg-[#202230] text-gray-400 border border-gray-800"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Languages Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                  Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {["English", "Telugu", "Hindi", "Japanese", "Korean", "Thai"].map(l => {
                    const active = prefLanguages.includes(l);
                    return (
                      <button
                        type="button"
                        key={l}
                        onClick={() => togglePrefLanguage(l)}
                        className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                          active 
                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/15" 
                            : "bg-[#181a24] hover:bg-[#202230] text-gray-400 border border-gray-800"
                        }`}
                      >
                        {l}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Movie Industries & Era */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                    Movie Industries
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["Hollywood", "Bollywood", "Tollywood", "Anime/Japan", "K-Drama/Korea"].map(ind => {
                      const active = prefIndustries.includes(ind);
                      return (
                        <button
                          type="button"
                          key={ind}
                          onClick={() => togglePrefIndustry(ind)}
                          className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                            active 
                              ? "bg-blue-600 text-white" 
                              : "bg-[#181a24] text-gray-400 border border-gray-800"
                          }`}
                        >
                          {ind}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">
                    Era / Release Period
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["2020s", "2010s", "2000s", "90s"].map(yr => {
                      const active = prefReleaseYears.includes(yr);
                      return (
                        <button
                          type="button"
                          key={yr}
                          onClick={() => togglePrefReleaseYear(yr)}
                          className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                            active 
                              ? "bg-blue-600 text-white" 
                              : "bg-[#181a24] text-gray-400 border border-gray-800"
                          }`}
                        >
                          {yr}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Maximum Runtime Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Preferred Maximum Runtime
                  </label>
                  <span className="text-xs font-bold text-blue-400">
                    {prefMaxRuntime === 240 ? "Unlimited" : `${prefMaxRuntime} minutes`}
                  </span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="240"
                  step="10"
                  value={prefMaxRuntime}
                  onChange={(e) => setPrefMaxRuntime(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              {/* Actors & Directors input fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Preferred Cast / Actors
                  </label>
                  <input
                    type="text"
                    placeholder="Keanu Reeves, Christian Bale..."
                    value={prefActors.join(", ")}
                    onChange={(e) => setPrefActors(e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                    className="w-full bg-[#181a24] border border-gray-800 focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">Separate names with commas</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Preferred Directors
                  </label>
                  <input
                    type="text"
                    placeholder="Christopher Nolan, Ridley Scott..."
                    value={prefDirectors.join(", ")}
                    onChange={(e) => setPrefDirectors(e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                    className="w-full bg-[#181a24] border border-gray-800 focus:border-blue-500 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">Separate names with commas</p>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-blue-500/10 cursor-pointer mt-4"
              >
                Apply & Calibrate Scoring Engine
              </button>
            </form>
          </div>
        );

      case "ai-chat":
        const handleSendMessage = async (textToSend?: string) => {
          const text = textToSend || chatInput;
          if (!text.trim() || !currentUser || chatLoading) return;

          const updatedMessages = [...chatMessages, { role: "user" as const, text }];
          setChatMessages(updatedMessages);
          if (!textToSend) setChatInput("");
          setChatLoading(true);

          try {
            const res = await fetch("/api/recommendations/ai-chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: currentUser.email,
                messages: updatedMessages
              })
            });
            if (res.ok) {
              const data = await res.json();
              setChatMessages(prev => [...prev, { role: "assistant" as const, text: data.text }]);
            } else {
              setChatMessages(prev => [...prev, { role: "assistant" as const, text: "I ran into an issue connecting to my movie neurons. Please verify your GEMINI_API_KEY is configured in Settings!" }]);
            }
          } catch (err) {
            console.error(err);
            setChatMessages(prev => [...prev, { role: "assistant" as const, text: "Failed to receive recommendations due to a network connection error." }]);
          } finally {
            setChatLoading(false);
          }
        };

        const presetPills = [
          "Recommend a high-rated thriller with Nolan vibe",
          "Suggest a family comedy from the 2010s era",
          "What sci-fi movies do we have in our catalog?",
          "Calibrate some matches for a weekend late night binge"
        ];

        const chatUserInitials = currentUser?.displayName ? currentUser.displayName.substring(0, 1).toUpperCase() : "U";

        return (
          <div className="space-y-4 max-w-5xl mx-auto flex flex-col h-[76vh] md:h-[78vh] animate-fade-in pb-2 w-full">
            <div className="flex items-center justify-between flex-none bg-[#111218] p-4 rounded-2xl border border-gray-800/60 shadow-lg">
              <div>
                <h2 className="text-lg md:text-xl font-black text-white flex items-center gap-2">
                  <Sparkles size={20} className="text-blue-500 animate-pulse" />
                  AI Match Assistant
                </h2>
                <p className="text-[11px] md:text-xs text-gray-400 mt-0.5">
                  Have a live conversation with ReelMatch AI. Tell us your mood, cast desires, or ask questions about our catalog!
                </p>
              </div>
              
              {chatMessages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Are you sure you want to clear your chat history?")) {
                      setChatMessages([]);
                    }
                  }}
                  className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/30 text-red-400 hover:text-red-300 font-bold text-[11px] rounded-lg border border-red-900/40 transition duration-150 active:scale-95 cursor-pointer"
                  title="Wipe Chat History"
                >
                  Clear Chat
                </button>
              )}
            </div>

            {/* Core Messages & Suggestions container */}
            <div className="flex-1 bg-[#12131a] border border-gray-800/80 rounded-2xl p-4 md:p-6 overflow-y-auto space-y-5 flex flex-col justify-between shadow-inner h-full">
              
              {chatMessages.length === 0 ? (
                /* Beautiful Centered Welcome and Prompt Selector Grid (Like modern Gemini) */
                <div className="my-auto py-8 text-center max-w-xl mx-auto space-y-6">
                  <div className="w-14 h-14 bg-blue-600/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto shadow-md">
                    <Sparkles size={26} className="text-blue-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">How can I help you stream tonight?</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Our advanced recommendation engine is connected directly to your streaming catalog, personal interests, and watch histories.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
                    {presetPills.map((pill, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => handleSendMessage(pill)}
                        className="p-3.5 rounded-xl text-xs font-semibold bg-[#181a24] hover:bg-[#1f212f] text-gray-300 hover:text-white border border-gray-800 hover:border-gray-700 transition duration-150 shadow-sm text-left active:scale-[0.98] cursor-pointer flex flex-col justify-between h-24 group"
                      >
                        <span className="leading-relaxed">{pill}</span>
                        <span className="text-[10px] text-blue-400 font-bold group-hover:underline">Ask AI &rarr;</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Dynamic Conversation Stream */
                <div className="space-y-4 overflow-y-auto pr-1">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex gap-3 items-start ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                    >
                      {/* Avatar Initials / Neural Logo */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shadow-md border ${
                        msg.role === "user" 
                          ? "bg-blue-600/10 text-blue-400 border-blue-500/30" 
                          : "bg-indigo-600/10 text-indigo-400 border-indigo-500/30"
                      }`}>
                        {msg.role === "user" ? (
                          <span>{chatUserInitials}</span>
                        ) : (
                          <Sparkles size={14} className="text-indigo-400 animate-pulse" />
                        )}
                      </div>

                      {/* Bubble Text Body */}
                      <div className={`max-w-[78%] rounded-2xl p-3.5 text-sm leading-relaxed shadow-lg ${
                        msg.role === "user" 
                          ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-none" 
                          : "bg-[#181a24] text-gray-100 border border-gray-800/80 rounded-tl-none"
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-extrabold text-[9px] uppercase tracking-wider text-gray-400">
                            {msg.role === "user" ? "You" : "ReelMatch AI Counsel"}
                          </p>
                        </div>
                        <div className="whitespace-pre-wrap font-sans leading-relaxed text-xs md:text-sm">
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="flex gap-3 items-start flex-row animate-pulse">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold">
                        <Loader2 size={14} className="animate-spin text-indigo-400" />
                      </div>
                      <div className="bg-[#181a24] text-gray-400 border border-gray-800/80 rounded-2xl rounded-tl-none p-3.5 max-w-[75%] text-xs flex items-center gap-2">
                        <span>Analyzing database catalog, directors, and 2026 releases...</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Form input field with presets when conversation is active */}
            <div className="flex-none space-y-3">
              {chatMessages.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest whitespace-nowrap mr-1">Shortcuts:</span>
                  {presetPills.map((pill, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => handleSendMessage(pill)}
                      className="py-1 px-2.5 rounded-lg text-[10px] font-bold bg-[#12131a] hover:bg-[#181a24] text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              )}

              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} 
                className="flex gap-2 bg-[#12131a] p-2 border border-gray-800 rounded-2xl shadow-lg"
              >
                <input
                  type="text"
                  placeholder="Ask anything (e.g., recommend a 2026 movie, or tell me some high-rated action flicks)..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-transparent text-xs md:text-sm text-white px-3 py-2.5 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="py-2.5 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 shrink-0"
                >
                  <Send size={14} />
                  <span className="text-xs font-bold hidden sm:inline">Dispatch</span>
                </button>
              </form>
            </div>
          </div>
        );

      case "admin":
        return (
          <AdminPanel 
            allMedia={allMedia}
            currentUserEmail={currentUser ? currentUser.email : "reelmatch@gmail.com"}
            onRefreshMedia={async () => {
              fetchAllMedia();
              fetchRecommendations();
            }}
          />
        );

      case "docs":
        return <ProjectBlueprint />;

      case "contact":
        return (
          <div className="space-y-6 max-w-md mx-auto animate-fade-in text-center py-6">
            <div className="w-14 h-14 bg-blue-600/10 border border-blue-500 rounded-2xl mx-auto flex items-center justify-center font-bold text-xl text-blue-400">
              R
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">Contact Developer</h2>
              <p className="text-xs text-gray-400 mt-1 font-medium select-all">reelmatch@gmail.com</p>
              <p className="text-[11px] text-gray-500 mt-1">Developer: Darshini</p>
            </div>
            
            <form onSubmit={(e) => { e.preventDefault(); alert("Simulated message dispatched to reelmatch@gmail.com!"); }} className="bg-[#12131a] p-5 border border-gray-800 rounded-2xl text-left space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Your Message</label>
                <textarea rows={3} placeholder="Inquire about custom algorithms or report bugs..." className="w-full bg-[#181a24] text-xs border border-gray-800 focus:border-blue-500 rounded-xl p-3 focus:outline-none" required />
              </div>
              <button type="submit" className="w-full py-2 bg-blue-600 text-xs font-bold text-white rounded-xl shadow-md cursor-pointer">
                Send Message
              </button>
            </form>
          </div>
        );

      default:
        return <p className="text-xs text-gray-400">Tab view {activeTab} coming soon!</p>;
    }
  };

  const selectedRating = selectedMovie ? (myStuff.ratings[selectedMovie.id] || 0) : 0;

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? "bg-[#090a0f] text-gray-200" : "bg-slate-50 text-slate-800"}`}>
      
      <div className="flex">
        {/* Left Side Navigation menu */}
        <Sidebar 
          activeTab={activeTab}
          setActiveTab={navigateToTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          onLogout={handleLogout}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Dynamic page main grid container */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Unified Header controls */}
          <ModernHeader 
            isDarkMode={isDarkMode}
            onToggleSidebar={() => setIsSidebarOpen(true)}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            userDisplayName={currentUser?.displayName || "User"}
            userEmail={currentUser?.email || ""}
            onSearchSubmit={handleSearchSubmit}
            onProfileClick={() => navigateToTab("profile")}
            onBack={handleGoBack}
            canGoBack={selectedMovie !== null || activeTab !== "home"}
          />

          {/* Core scrollable screen boundaries */}
          <main ref={mainContentRef} className="flex-1 p-4 md:p-6 overflow-y-auto flex flex-col justify-between">
            <div className="flex-1 pb-10">
              {renderActiveTabContent()}
            </div>

            {/* Compact simple branding footer */}
            <footer className="mt-8 pt-6 border-t border-gray-800/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left pb-4 text-xs text-gray-500">
              <div className="flex items-center gap-3">
                <ReelMatchLogo size="sm" isDarkMode={isDarkMode} />
                <span className="hidden sm:inline text-gray-700">|</span>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">
                  Developed by <span className="text-blue-500 font-black">Darshini</span>
                </span>
              </div>
              
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px]">
                <span>© 2026 ReelMatch</span>
                <span className="text-gray-700">•</span>
                <a 
                  href="mailto:reelmatch@gmail.com" 
                  className="text-gray-400 hover:text-blue-400 transition"
                >
                  reelmatch@gmail.com
                </a>
              </div>
            </footer>
          </main>
        </div>
      </div>

      {/* Pop-up Overlay modal details */}
      {selectedMovie && (
        <DetailModal 
          movie={selectedMovie}
          onClose={handleCloseMovieDetail}
          userEmail={currentUser.email}
          isLiked={likedSet.has(selectedMovie.id)}
          isSaved={watchlistSet.has(selectedMovie.id)}
          onToggleLike={() => handleToggleLike(selectedMovie.id)}
          onToggleSave={() => handleToggleSave(selectedMovie.id)}
          onMarkWatched={handleMarkWatched}
          onRate={handleRateMovie}
          userRating={selectedRating}
          allMedia={allMedia}
          onSelectMovie={handleSelectMovie}
          userDisplayName={currentUser.displayName}
          onRefreshMedia={fetchAllMedia}
          myStuff={myStuff}
          onAddBookmark={handleAddBookmark}
          onRemoveBookmark={handleRemoveBookmark}
        />
      )}

    </div>
  );
}
