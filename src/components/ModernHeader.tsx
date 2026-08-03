import React, { useState } from "react";
import { Menu, Search, Mic, MicOff, Bell, User, ArrowLeft, Check, Trash2, Inbox } from "lucide-react";
import ReelMatchLogo from "./ReelMatchLogo";

interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "recommendation";
}

interface ModernHeaderProps {
  onToggleSidebar: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  userDisplayName: string;
  userEmail: string;
  onSearchSubmit: (term: string) => void;
  onProfileClick: () => void;
  onBack?: () => void;
  canGoBack?: boolean;
  isDarkMode?: boolean;
}

export default function ModernHeader({
  onToggleSidebar,
  searchTerm,
  setSearchTerm,
  userDisplayName,
  userEmail,
  onSearchSubmit,
  onProfileClick,
  onBack,
  canGoBack,
  isDarkMode = true
}: ModernHeaderProps) {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "n1",
      title: "🔥 Exclusive 2026 Blockbusters!",
      message: "Avengers: Doomsday and The Batman Part II are now available for calibration and matching.",
      time: "Just now",
      read: false,
      type: "info"
    },
    {
      id: "n2",
      title: "🍿 Weekend Match Ready",
      message: "We've found 3 high-probability movies matching your recent interest in high-concept Sci-Fi.",
      time: "2 hours ago",
      read: false,
      type: "recommendation"
    },
    {
      id: "n3",
      title: "✅ Watchlist Synced Successfully",
      message: "All items in your Watchlist have been securely saved and backed up to your profile.",
      time: "1 day ago",
      read: true,
      type: "success"
    }
  ]);

  const userInitials = userDisplayName ? userDisplayName.substring(0, 1).toUpperCase() : "U";

  const handleMicClick = () => {
    setIsListening(true);
    const mockPhrases = ["Stranger Things", "Breaking Bad", "The Bear", "Action Movies", "Christopher Nolan", "Telugu Drama"];
    const randomPhrase = mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
    
    // Simulate hearing voice search phrases
    setTimeout(() => {
      setSearchTerm(randomPhrase);
      setIsListening(false);
      onSearchSubmit(randomPhrase);
    }, 1800);
  };

  const handleToggleRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header 
      id="app-header" 
      className={`sticky top-0 backdrop-blur-md border-b px-4 md:px-6 py-3.5 flex items-center justify-between gap-4 z-30 transition-colors ${
        isDarkMode 
          ? "bg-[#0d0e12]/95 border-gray-800/80 text-white" 
          : "bg-white/95 border-slate-200 text-slate-800 shadow-sm"
      }`}
    >
      {/* Drawer Toggle, Back Arrow & Brand */}
      <div className="flex items-center gap-2.5">
        {/* Back Arrow button for redirecting to previous tab or closing details */}
        {canGoBack && (
          <button
            id="header-back-arrow-btn"
            onClick={onBack}
            className={`p-2 mr-1 rounded-xl border transition duration-150 active:scale-95 cursor-pointer flex items-center gap-1 text-[11px] font-bold ${
              isDarkMode 
                ? "bg-[#13141b] border-gray-800/40 hover:border-gray-700/80 hover:bg-gray-800 text-blue-400 hover:text-white" 
                : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-blue-600 hover:text-blue-700"
            }`}
            title="Go back to previous tab or close details screen"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back</span>
          </button>
        )}

        <button
          id="header-hamburger-btn"
          onClick={onToggleSidebar}
          className={`p-2 -ml-1 rounded-xl md:hidden cursor-pointer transition ${
            isDarkMode 
              ? "text-gray-400 hover:text-white hover:bg-gray-800/80" 
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
          aria-label="Toggle Sidebar Menu"
        >
          <Menu size={20} />
        </button>
        
        {/* Compact Logo inside header */}
        <div className="flex items-center gap-2">
          <ReelMatchLogo size="sm" isDarkMode={isDarkMode} />
        </div>
      </div>

      {/* Advanced Search Bar Section with Clickable Search Button */}
      <div className="flex-1 max-w-xl relative">
        <div className="relative flex items-center">
          {/* Clickable search magnifying glass button */}
          <button
            type="button"
            onClick={() => onSearchSubmit(searchTerm)}
            className={`absolute left-3 p-1 rounded-lg transition-colors cursor-pointer ${
              isDarkMode 
                ? "text-gray-500 hover:text-white hover:bg-gray-800/60" 
                : "text-slate-400 hover:text-slate-900 hover:bg-slate-100"
            }`}
            title="Submit Search"
          >
            <Search className="w-4 h-4" />
          </button>
          
          <input
            id="header-search-input"
            type="text"
            placeholder="Search movies, web series, directors, languages..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (e.target.value === "") {
                onSearchSubmit(""); // Clear search filter automatically if input emptied
              }
            }}
            onKeyDown={(e) => e.key === "Enter" && onSearchSubmit(searchTerm)}
            className={`w-full border focus:border-blue-500 rounded-xl pl-11 pr-24 py-2 text-sm focus:outline-none transition-all ${
              isDarkMode 
                ? "bg-[#13141b] border-gray-800 text-gray-200 placeholder-gray-500" 
                : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
            }`}
          />

          <div className="absolute right-2 flex items-center gap-1.5">
            {/* Clear option if text is entered */}
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  onSearchSubmit("");
                }}
                className={`text-[10px] font-bold px-1 py-0.5 transition ${
                  isDarkMode ? "text-gray-500 hover:text-gray-200" : "text-slate-400 hover:text-slate-700"
                }`}
                title="Clear input"
              >
                Clear
              </button>
            )}

            {/* Explicit active Clickable 'Search' text button */}
            <button
              type="button"
              id="header-search-submit-btn"
              onClick={() => onSearchSubmit(searchTerm)}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] rounded-lg transition active:scale-95 cursor-pointer leading-none"
              title="Click to search catalog items"
            >
              Search
            </button>
            
            {/* MicroPhone simulated controller */}
            <button
              id="header-mic-btn"
              onClick={handleMicClick}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isListening 
                  ? "bg-blue-500/10 text-blue-500 animate-pulse" 
                  : isDarkMode 
                    ? "text-gray-400 hover:text-white hover:bg-gray-800" 
                    : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              }`}
              title="Simulate Voice Search"
            >
              {isListening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
          </div>
        </div>

        {/* Floating Voice Indicator */}
        {isListening && (
          <div className="absolute top-12 left-0 right-0 bg-blue-950 border border-blue-800 p-2 text-xs text-blue-300 rounded-xl flex items-center justify-center gap-2 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            Listening... Try speaking! (Simulating: "Breaking Bad")
          </div>
        )}
      </div>

      {/* User Actions Bar */}
      <div className="flex items-center gap-3">
        {/* Fast Watchlist Notification Indicator with Stateful Dropdown */}
        <div className="relative">
          <button 
            id="header-notification-btn"
            className={`p-2 rounded-xl border relative cursor-pointer transition duration-150 ${
              showNotifications 
                ? "text-blue-400 bg-[#181a24] border-blue-500/50" 
                : isDarkMode 
                  ? "text-gray-400 hover:text-white hover:bg-[#13141b] border-gray-800/40" 
                  : "text-slate-500 hover:text-slate-950 hover:bg-slate-100 border-slate-200"
            }`}
            onClick={() => setShowNotifications(!showNotifications)}
            title="Open Notifications Inbox"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            )}
          </button>

          {/* Floating Notifications Dropdown Box */}
          {showNotifications && (
            <div 
              id="notifications-dropdown-menu"
              className={`absolute right-0 mt-3.5 w-80 md:w-96 backdrop-blur-xl border rounded-2xl shadow-2xl p-4 z-50 space-y-3 animate-fade-in text-left text-xs ${
                isDarkMode 
                  ? "bg-[#111218]/95 border-gray-800 text-gray-200" 
                  : "bg-white/95 border-slate-200 text-slate-800"
              }`}
            >
              <div className={`flex items-center justify-between pb-2 border-b ${isDarkMode ? "border-gray-800" : "border-slate-100"}`}>
                <div className="flex items-center gap-2">
                  <span className={`font-extrabold text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>Inbox Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[9px] bg-blue-600 text-white rounded-md font-bold">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {notifications.length > 0 && (
                    <>
                      <button 
                        onClick={handleMarkAllRead}
                        className="text-[10px] text-gray-400 hover:text-blue-400 transition cursor-pointer flex items-center gap-1"
                        title="Mark all as read"
                      >
                        <Check size={11} /> Mark all read
                      </button>
                      <button 
                        onClick={handleClearAll}
                        className="text-[10px] text-gray-400 hover:text-red-400 transition cursor-pointer flex items-center gap-1"
                        title="Clear all notifications"
                      >
                        <Trash2 size={11} /> Clear
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* List of Notifications */}
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {notifications.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center text-gray-500 gap-2">
                    <Inbox size={28} className="text-gray-600" />
                    <p className="font-medium">Your notification box is completely clear!</p>
                    <p className="text-[10px] text-gray-600">We'll alert you when matches are calculated.</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n.id}
                      onClick={() => handleToggleRead(n.id)}
                      className={`p-2.5 rounded-xl border transition cursor-pointer relative group flex gap-2.5 items-start ${
                        n.read 
                          ? isDarkMode 
                            ? "bg-[#14151e]/40 border-gray-900/60 opacity-60 hover:opacity-100" 
                            : "bg-slate-50/60 border-slate-100 opacity-60 hover:opacity-100"
                          : isDarkMode 
                            ? "bg-[#181a24] border-gray-800 hover:border-gray-700" 
                            : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-800"
                      }`}
                    >
                      {/* Active Unread Indicator Dot */}
                      {!n.read && (
                        <span className="absolute top-3.5 right-3 w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                      )}

                      {/* Content */}
                      <div className="flex-1 pr-4">
                        <p className={`font-bold text-xs flex items-center gap-1.5 leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                          {n.title}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1 leading-normal">
                          {n.message}
                        </p>
                        <p className="text-[9px] text-gray-500 mt-1.5 font-semibold">
                          {n.time}
                        </p>
                      </div>

                      {/* Individual Delete Button */}
                      <button
                        onClick={(e) => handleDeleteNotification(n.id, e)}
                        className="p-1 rounded text-gray-500 hover:text-red-400 hover:bg-gray-800/50 self-center opacity-0 group-hover:opacity-100 transition duration-150"
                        title="Delete this notification"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="pt-2 border-t border-gray-800 text-center">
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="w-full py-1.5 bg-gray-800/60 hover:bg-gray-800 text-[10px] text-gray-400 hover:text-white rounded-lg font-bold transition"
                >
                  Close Panel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill Button */}
        <button
          id="header-profile-toggle"
          onClick={onProfileClick}
          className={`flex items-center gap-2 pl-1.5 pr-2 py-1.5 border rounded-xl transition cursor-pointer text-left ${
            isDarkMode 
              ? "bg-[#13141b] hover:bg-[#1b1c26] border-gray-800" 
              : "bg-slate-50 hover:bg-slate-100 border-slate-200"
          }`}
        >
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${
            isDarkMode 
              ? "bg-[#1e202d] text-blue-400 border-blue-500/15" 
              : "bg-blue-50 text-blue-600 border-blue-100"
          }`}>
            {userInitials}
          </div>
          <span className={`hidden sm:inline text-xs font-semibold truncate max-w-[100px] ${isDarkMode ? "text-gray-300" : "text-slate-700"}`} title={userDisplayName}>
            {userDisplayName.split(" ")[0]}
          </span>
        </button>
      </div>
    </header>
  );
}
