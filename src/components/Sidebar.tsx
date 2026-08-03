import React from "react";
import { 
  Home, Film, Tv, Flame, Sparkles, Layers, 
  Bookmark, Heart, History, PlayCircle, MessageSquare, 
  User, Bell, Settings, Mail, Sun, Moon, LogOut, X,
  SlidersHorizontal, Globe, Compass, Award, Star, Shield, FileText
} from "lucide-react";
import ReelMatchLogo from "./ReelMatchLogo";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  isDarkMode, 
  setIsDarkMode, 
  onLogout, 
  isOpen, 
  onClose 
}: SidebarProps) {

  const browseItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "recommended", label: "Recommended For You", icon: Sparkles },
    { id: "trending", label: "Trending Hits", icon: Flame },
    { id: "popular", label: "Popular", icon: Award },
    { id: "new-releases", label: "New Releases", icon: Sparkles },
    { id: "movies", label: "Movies", icon: Film },
    { id: "web-series", label: "Web Series", icon: Tv },
  ];

  const regionalItems = [
    { id: "hollywood", label: "Hollywood", icon: Globe },
    { id: "telugu", label: "Telugu Movies", icon: Compass },
    { id: "tamil", label: "Tamil Movies", icon: Film },
    { id: "malayalam", label: "Malayalam Movies", icon: Sparkles },
    { id: "hindi", label: "Hindi Movies", icon: PlayCircle },
  ];

  const specialItems = [
    { id: "kdramas", label: "K-Dramas", icon: Heart },
    { id: "cdramas", label: "C-Dramas", icon: Sparkles },
    { id: "jdramas", label: "J-Dramas", icon: Star },
    { id: "anime", label: "Anime", icon: Layers },
    { id: "thai", label: "Thailand", icon: Globe },
  ];

  const myStuffItems = [
    { id: "library", label: "My Library", icon: Bookmark },
    { id: "watchlist", label: "Watchlist Queue", icon: PlayCircle },
    { id: "history", label: "Watch History", icon: History },
    { id: "ai-chat", label: "AI Chat Assistant", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const adminAndDocsItems = [
    { id: "admin", label: "Admin Control Panel", icon: Shield },
    { id: "docs", label: "Project & Thesis Hub", icon: FileText },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    onClose(); // close mobile sidebar drawer
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside 
        id="app-sidebar"
        className={`fixed md:sticky top-0 left-0 h-screen w-64 flex flex-col z-50 transform transition-transform duration-300 md:transform-none border-r ${
          isDarkMode 
            ? "bg-[#0d0e12] border-gray-800 text-gray-200" 
            : "bg-white border-slate-200 text-slate-800 shadow-sm"
        } ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Header Title with Branding */}
        <div className={`p-5 flex items-center justify-between border-b ${isDarkMode ? "border-gray-800/80" : "border-slate-200"}`}>
          <ReelMatchLogo size="md" isDarkMode={isDarkMode} />
          <button 
            id="sidebar-close-btn"
            onClick={onClose} 
            className={`md:hidden p-1 rounded-lg ${isDarkMode ? "text-gray-400 hover:text-white hover:bg-gray-800" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"}`}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-thin">
          
          {/* BROWSE */}
          <div>
            <h3 className={`px-3 text-[10px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? "text-gray-500" : "text-slate-400"}`}>
              Browse
            </h3>
            <ul className="space-y-1">
              {browseItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`sidebar-tab-${item.id}`}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer rounded-lg ${
                        isActive 
                          ? isDarkMode
                            ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 font-bold" 
                            : "bg-blue-50 text-blue-600 border-l-2 border-blue-600 font-bold"
                          : isDarkMode
                            ? "text-gray-400 hover:text-gray-100 hover:bg-white/5"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      <Icon size={16} className={isActive ? (isDarkMode ? "text-blue-400" : "text-blue-600") : (isDarkMode ? "text-gray-400" : "text-slate-500")} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* LANGUAGES & REGIONS */}
          <div>
            <h3 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
              Languages
            </h3>
            <ul className="space-y-1">
              {regionalItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`sidebar-tab-${item.id}`}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                        isActive 
                          ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 font-bold" 
                          : "text-gray-400 hover:text-gray-100 hover:bg-white/5"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-blue-400" : "text-gray-400"} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* SPECIAL CATEGORIES */}
          <div>
            <h3 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
              Specialized
            </h3>
            <ul className="space-y-1">
              {specialItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`sidebar-tab-${item.id}`}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                        isActive 
                          ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 font-bold" 
                          : "text-gray-400 hover:text-gray-100 hover:bg-white/5"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-blue-400" : "text-gray-400"} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* MY STUFF */}
          <div>
            <h3 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
              My Stuff
            </h3>
            <ul className="space-y-1">
              {myStuffItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`sidebar-tab-${item.id}`}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                        isActive 
                          ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 font-bold" 
                          : "text-gray-400 hover:text-gray-100 hover:bg-white/5"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-blue-400" : "text-gray-400"} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* ADMIN & RESEARCH */}
          <div>
            <h3 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
              Admin & Thesis Research
            </h3>
            <ul className="space-y-1">
              {adminAndDocsItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      id={`sidebar-tab-${item.id}`}
                      onClick={() => handleTabClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
                        isActive 
                          ? "bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 font-bold" 
                          : "text-gray-400 hover:text-gray-100 hover:bg-white/5"
                      }`}
                    >
                      <Icon size={16} className={isActive ? "text-blue-400" : "text-gray-400"} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* THEME CONTROL */}
          <div className="pt-2 border-t border-gray-800/80">
            <h3 className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">
              Theme
            </h3>
            <div className="grid grid-cols-2 gap-2 bg-[#121319] p-1.5 rounded-xl border border-gray-800">
              <button
                id="theme-btn-light"
                onClick={() => setIsDarkMode(false)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isDarkMode 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/15" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Sun size={14} />
                Light
              </button>
              <button
                id="theme-btn-dark"
                onClick={() => setIsDarkMode(true)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isDarkMode 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/15" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Moon size={14} />
                Dark
              </button>
            </div>
          </div>

        </div>

        {/* Footer Logout Button */}
        <div className="p-4 border-t border-gray-800/80 bg-[#0a0b0e]">
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-ref-500/5 hover:bg-red-950/15 transition cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
