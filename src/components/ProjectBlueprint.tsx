import React, { useState } from "react";
import { 
  BookOpen, Network, Database, Code, Play, 
  CheckCircle, Server, Terminal, Layers, ArrowRight,
  Info, Cpu, HelpCircle, FileText
} from "lucide-react";

interface ApiRoute {
  method: "GET" | "POST";
  path: string;
  description: string;
  payloadTemplate: string;
}

export default function ProjectBlueprint() {
  const [activeTab, setActiveTab] = useState<"er" | "arch" | "algo" | "sandbox">("er");
  
  // ER Diagram States
  const [selectedEntity, setSelectedEntity] = useState<string>("Users");
  
  // Sandbox States
  const [selectedRoute, setSelectedRoute] = useState<number>(0);
  const [apiPayload, setApiPayload] = useState<string>("{}");
  const [apiResponse, setApiResponse] = useState<string>("");
  const [isTesting, setIsTesting] = useState<boolean>(false);

  const entities = {
    Users: {
      desc: "Represents registered cinephiles. Tracks base credentials, profile data, registration dates, and role authorization.",
      fields: [
        { name: "id", type: "string (Primary Key)", desc: "Unique user identifier generated at creation." },
        { name: "displayName", type: "string", desc: "User's selected nickname for UI displays." },
        { name: "email", type: "string (Unique)", desc: "Login email identifier." },
        { name: "bio", type: "string (Optional)", desc: "Short cinephile summary." },
        { name: "joinedDate", type: "string", desc: "Standard formatted registration date." }
      ],
      relations: [
        "1-to-1 mapping with UserDataStore (via Email key)",
        "1-to-many mapping with Reviews (via email matching)"
      ]
    },
    MediaCatalog: {
      desc: "Stores all movies, TV shows, anime series, and regional entries. Serves as the candidate set for recommendation filters.",
      fields: [
        { name: "id", type: "string (Primary Key)", desc: "Unique media identifier." },
        { name: "title", type: "string", desc: "Official title of the movie or series." },
        { name: "type", type: "'movie' | 'series'", desc: "Specifies media sub-type." },
        { name: "genres", type: "Array<string>", desc: "Lists categorized genre descriptors." },
        { name: "rating", type: "number", desc: "Averaged community score." },
        { name: "year", type: "string", desc: "Release calendar year." },
        { name: "language", type: "string", desc: "Original speaking language of catalog item." },
        { name: "ott", type: "string", desc: "Primary OTT stream provider." },
        { name: "cast", type: "Array<string>", desc: "Primary actors starring in the title." },
        { name: "director", type: "string", desc: "Leading film director." },
        { name: "plot", type: "string", desc: "Detailed plot synopsis." },
        { name: "poster", type: "string", desc: "Image CDN URL or Google AI generated poster base64." }
      ],
      relations: [
        "Referenced by UserHistory, UserWatchlist, UserLikes, and Reviews (via ID)"
      ]
    },
    UserDataStore: {
      desc: "Aggregates specific user interaction states and behavior logs. Crucial for feeding vector calculations in the Hybrid Rec Engine.",
      fields: [
        { name: "history", type: "Array<{movieId, watchedAt, durationWatched}>", desc: "Keeps detailed log of watched sessions and progress." },
        { name: "watchlist", type: "Array<string (movieId)>", desc: "List of saved items." },
        { name: "liked", type: "Array<string (movieId)>", desc: "Bookmarks of liked films." },
        { name: "ratings", type: "Record<string (movieId), number (1-5)>", desc: "Numeric feedback scale ratings." },
        { name: "bookmarks", type: "Array<Bookmark>", desc: "User's timestamp scene captures." },
        { name: "preferences", type: "UserPreferences", desc: "User-tuned ML sliders and tags." }
      ],
      relations: [
        "Belongs to User (via email key)",
        "References multiple MediaCatalog IDs"
      ]
    },
    Reviews: {
      desc: "User comments and sentiment-rich reviews written about movie titles.",
      fields: [
        { name: "id", type: "string", desc: "Review key." },
        { name: "movieId", type: "string", desc: "Foreign key linking back to MediaCatalog." },
        { name: "userEmail", type: "string", desc: "Foreign key referencing user." },
        { name: "userDisplayName", type: "string", desc: "Cached profile name." },
        { name: "rating", type: "number (1-5)", desc: "Star scale feedback." },
        { name: "comment", type: "string", desc: "Textual comment content." }
      ],
      relations: [
        "Belongs to a MediaCatalog item",
        "Belongs to a User"
      ]
    }
  };

  const apiRoutes: ApiRoute[] = [
    {
      method: "GET",
      path: "/api/media",
      description: "Returns the complete database catalog (450+ titles, movies, series, anime) loaded in memory.",
      payloadTemplate: ""
    },
    {
      method: "GET",
      path: "/api/admin/logs",
      description: "Fetches the full-stack scrolling system activity log events.",
      payloadTemplate: ""
    },
    {
      method: "GET",
      path: "/api/admin/analytics",
      description: "Returns calculated statistics, genre weight density, OTT distributions, and cache hits.",
      payloadTemplate: ""
    },
    {
      method: "POST",
      path: "/api/auth/login",
      description: "Logs in or auto-creates a user session inside the system.",
      payloadTemplate: JSON.stringify({ email: "reelmatch@gmail.com" }, null, 2)
    },
    {
      method: "POST",
      path: "/api/recommendations/ai-chat",
      description: "Queries the Google Gemini API to chat like an editor strictly about catalog items.",
      payloadTemplate: JSON.stringify({
        email: "reelmatch@gmail.com",
        messages: [
          { role: "user", text: "Recommend a high-concept Christopher Nolan sci-fi movie!" }
        ]
      }, null, 2)
    }
  ];

  const handleRouteSelect = (idx: number) => {
    setSelectedRoute(idx);
    setApiPayload(apiRoutes[idx].payloadTemplate || "{}");
    setApiResponse("");
  };

  const handleTestApi = async () => {
    setIsTesting(true);
    setApiResponse("");
    const route = apiRoutes[selectedRoute];
    try {
      let options: RequestInit = {
        method: route.method,
        headers: { "Content-Type": "application/json" }
      };
      
      if (route.method === "POST" && apiPayload && apiPayload !== "{}") {
        options.body = apiPayload;
      }
      
      const response = await fetch(route.path + (route.method === "GET" && route.path.includes("?") ? "" : ""), options);
      const data = await response.json();
      
      // Cut long responses to prevent bloating UI
      let formatted = JSON.stringify(data, null, 2);
      if (formatted.length > 8000) {
        formatted = formatted.slice(0, 4000) + "\n\n... [Truncated for readability inside system Blueprint] ...";
      }
      setApiResponse(formatted);
    } catch (err: any) {
      setApiResponse("API Error: " + err.message);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in max-w-7xl mx-auto px-4 md:px-0 text-gray-300">
      
      {/* Blueprint Header */}
      <div className="bg-[#12131a] border border-gray-800 p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-md">
          <BookOpen size={24} />
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">System Design & Presentation Blueprint</h1>
          <p className="text-xs text-gray-500 font-medium">Interactive architecture dossier, entity schemas, and live API sandbox client for defense evaluations.</p>
        </div>
      </div>

      {/* Blueprint Tabs */}
      <div className="flex border-b border-gray-800 gap-2">
        <button
          onClick={() => setActiveTab("er")}
          className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
            activeTab === "er" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Database size={13} />
          Interactive ER Schema
        </button>
        <button
          onClick={() => setActiveTab("arch")}
          className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
            activeTab === "arch" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Network size={13} />
          System Architecture Flow
        </button>
        <button
          onClick={() => setActiveTab("algo")}
          className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
            activeTab === "algo" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Cpu size={13} />
          Hybrid Rec Math Models
        </button>
        <button
          onClick={() => setActiveTab("sandbox")}
          className={`px-4 py-3 text-xs font-bold tracking-wider uppercase border-b-2 transition duration-150 cursor-pointer flex items-center gap-2 ${
            activeTab === "sandbox" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-gray-300"
          }`}
        >
          <Terminal size={13} />
          Live API Sandbox Swagger
        </button>
      </div>

      {/* TAB VIEWS */}

      {activeTab === "er" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Entity Box Diagram (SVG/CSS interactive layout) */}
          <div className="lg:col-span-2 bg-[#12131a] border border-gray-800 p-6 rounded-2xl space-y-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Database Entity-Relationship Schema Map
            </h3>
            
            <div className="relative border border-gray-800 bg-[#090a0e] rounded-xl p-6 min-h-[380px] flex flex-col justify-center gap-6 items-center overflow-x-auto">
              
              {/* Outer grid representation of entities */}
              <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
                {Object.keys(entities).map((entityName) => (
                  <button
                    key={entityName}
                    onClick={() => setSelectedEntity(entityName)}
                    className={`p-4 rounded-xl border text-left transition duration-150 cursor-pointer relative ${
                      selectedEntity === entityName 
                        ? "bg-indigo-600/10 border-indigo-500 shadow-md shadow-indigo-500/5 text-white" 
                        : "bg-[#12131a] border-gray-800 text-gray-400 hover:border-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider">
                      <Database size={12} className={selectedEntity === entityName ? "text-indigo-400" : "text-gray-500"} />
                      {entityName}
                    </div>
                    <p className="text-[10px] text-gray-500 mt-1 line-clamp-2">
                      {entities[entityName as keyof typeof entities].desc}
                    </p>
                    {selectedEntity === entityName && (
                      <div className="absolute -right-1 -top-1 w-3 h-3 bg-indigo-500 rounded-full flex items-center justify-center border border-black animate-pulse">
                        <CheckCircle size={8} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Relationship explanation overlay footer */}
              <div className="w-full max-w-lg border-t border-gray-900 pt-4 text-center">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  ✨ Click an entity to display attributes, relational cardinalities and data models
                </span>
              </div>

            </div>
          </div>

          {/* Selected Entity Details Sidebar */}
          <div className="lg:col-span-1 bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-800 pb-3">
              <Database size={16} className="text-indigo-400" />
              <h3 className="text-sm font-black text-white uppercase tracking-wider">{selectedEntity} Table</h3>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              {entities[selectedEntity as keyof typeof entities].desc}
            </p>

            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Attributes Schema</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {entities[selectedEntity as keyof typeof entities].fields.map((field) => (
                  <div key={field.name} className="bg-[#181a24] p-2 rounded-lg border border-gray-800/60 font-mono text-[10px]">
                    <div className="flex justify-between font-bold text-indigo-400">
                      <span>{field.name}</span>
                      <span className="text-gray-500 text-[9px]">{field.type}</span>
                    </div>
                    <p className="text-gray-400 mt-1 font-sans text-[10px] leading-tight">{field.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-800 pt-3 space-y-2">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Database Relationships</h4>
              <ul className="space-y-1.5">
                {entities[selectedEntity as keyof typeof entities].relations.map((rel, idx) => (
                  <li key={idx} className="text-[10px] text-gray-400 flex items-start gap-1.5 leading-snug">
                    <CheckCircle size={10} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span>{rel}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      )}

      {activeTab === "arch" && (
        <div className="bg-[#12131a] border border-gray-800 p-6 rounded-2xl space-y-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Full-Stack Application Flowchart & Architecture
          </h3>

          <div className="border border-gray-800 bg-[#090a0e] rounded-xl p-6 flex flex-col md:flex-row justify-center items-center gap-6 md:gap-10 overflow-x-auto min-h-[300px]">
            
            {/* FrontEnd Client Node */}
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl text-center w-56 shadow-sm">
              <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">Presentational tier</div>
              <h4 className="text-xs font-black text-white mt-1 uppercase flex items-center justify-center gap-1.5">
                <Server size={12} className="text-indigo-400" />
                Vite React Client
              </h4>
              <p className="text-[10px] text-gray-500 mt-2 font-medium">Single-Screen, Responsive Dark Theme with Neumorphic grids, state binders, and bookmark sync.</p>
            </div>

            {/* Bridge Arrow */}
            <div className="flex flex-col items-center text-gray-700">
              <ArrowRight className="hidden md:block text-indigo-500/80 animate-pulse" size={24} />
              <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-500">REST API</span>
            </div>

            {/* Express API Node */}
            <div className="bg-[#12131a] border border-gray-800 p-4 rounded-xl text-center w-56 shadow-md border-indigo-500/30">
              <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">Logic & API routing</div>
              <h4 className="text-xs font-black text-white mt-1 uppercase flex items-center justify-center gap-1.5">
                <Terminal size={12} className="text-indigo-400" />
                Express.js Server
              </h4>
              <p className="text-[10px] text-gray-500 mt-2 font-medium">Executes multi-factor recommendation calculations, authenticates profiles, and writes JSON database files.</p>
            </div>

            {/* Bridge Arrow */}
            <div className="flex flex-col items-center text-gray-700">
              <ArrowRight className="hidden md:block text-indigo-500/80 animate-pulse" size={24} />
              <span className="text-[9px] font-mono uppercase tracking-widest text-indigo-500">Local I/O & SDK</span>
            </div>

            {/* External API / DB split node */}
            <div className="space-y-4">
              
              {/* Database Layer */}
              <div className="bg-[#12131a] border border-gray-800 p-3 rounded-lg text-left w-56">
                <h5 className="text-[11px] font-bold text-white uppercase flex items-center gap-1.5">
                  <Database size={11} className="text-blue-400" />
                  Local File Database
                </h5>
                <p className="text-[9px] text-gray-500 mt-1">Saves users directory, history lists, likes, and ratings to db.json synchronously.</p>
              </div>

              {/* Gemini AI SDK Layer */}
              <div className="bg-[#12131a] border border-indigo-900/60 p-3 rounded-lg text-left w-56 bg-indigo-950/10">
                <h5 className="text-[11px] font-bold text-indigo-400 uppercase flex items-center gap-1.5">
                  <Cpu size={11} className="text-indigo-400" />
                  Google Gemini LLM
                </h5>
                <p className="text-[9px] text-gray-500 mt-1">Invoked via @google/genai Node SDK to run context-grounded cinephile conversational curations.</p>
              </div>

            </div>

          </div>

          {/* Explanatory Blueprint Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="bg-[#1b1c26]/40 p-4 rounded-xl border border-gray-800/80">
              <h4 className="font-bold text-white flex items-center gap-1.5 mb-1.5">
                <CheckCircle size={14} className="text-emerald-500" />
                Dual-Tier Syncing
              </h4>
              <p className="text-gray-400 leading-relaxed text-[11px]">The application loads an initial high-quality catalog of seed items, but can immediately query real-time TMDB indices dynamically if an API credential exists.</p>
            </div>
            <div className="bg-[#1b1c26]/40 p-4 rounded-xl border border-gray-800/80">
              <h4 className="font-bold text-white flex items-center gap-1.5 mb-1.5">
                <CheckCircle size={14} className="text-emerald-500" />
                Zero-Key Fallbacks
              </h4>
              <p className="text-gray-400 leading-relaxed text-[11px]">The AI assistant gracefully falls back to structured pre-compiled model-based answers in case the Google Gemini cloud servers are disconnected or key is missing.</p>
            </div>
            <div className="bg-[#1b1c26]/40 p-4 rounded-xl border border-gray-800/80">
              <h4 className="font-bold text-white flex items-center gap-1.5 mb-1.5">
                <CheckCircle size={14} className="text-emerald-500" />
                State Persistence
              </h4>
              <p className="text-gray-400 leading-relaxed text-[11px]">User likes, history trackers, watch position bookmarks, and custom ML sliders are persisted permanently to disk, safeguarding efforts from browser cache cleans.</p>
            </div>
          </div>

        </div>
      )}

      {activeTab === "algo" && (
        <div className="bg-[#12131a] border border-gray-800 p-6 rounded-2xl space-y-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
            <Cpu size={14} className="text-indigo-400" />
            Mathematical Hybrid Recommendation Logic (15-Factor Vector Engine)
          </h3>

          <div className="space-y-4">
            
            {/* Intro paragraph */}
            <p className="text-xs text-gray-400 leading-relaxed">
              Instead of simple tag sorting, ReelMatch employs a sophisticated multi-factor candidate ranking logic.
              Every media title in our databasecatalog of 450+ records is dynamically evaluated against a logged user profile across 15 distinct bands to calculate an overall match percentage score:
            </p>

            {/* Matrix weight table */}
            <div className="overflow-x-auto border border-gray-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#181a24] border-b border-gray-800 text-gray-400 font-bold uppercase tracking-wider font-mono text-[10px]">
                    <th className="p-3">Calculation Component</th>
                    <th className="p-3">Weight</th>
                    <th className="p-3">Scoring Logic and Math Models</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60 font-sans text-gray-300">
                  <tr>
                    <td className="p-3 font-bold">User Activity Vector</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">35%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Aggregates watch completion percentages, likes, bookmarks, and clicks.
                      Formula: 
                      <code className="bg-black/40 px-1 py-0.5 rounded text-indigo-300 font-mono mx-1">Score = (Liked_Boost * 100) + (Completion_Percent * 0.4) - (Abandoned_Penalty * 35)</code>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Content Feature Similarity</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">20%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Computes Jaccard Genre overlap similarity and Cosine keyword similarities.
                      Formula: 
                      <code className="bg-black/40 px-1 py-0.5 rounded text-indigo-300 font-mono mx-1">S_Genre = Intersection(A.genres, B.genres) / Union(A.genres, B.genres)</code>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Explicit User Sliders</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">15%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Evaluates matches against user-defined genres tuned directly via custom preference panel.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Preferred Actor Match</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">10%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Scans the actors array. Gives a full 100/100 sub-score boost if user preferred cast or regular high-scoring cast is listed.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Preferred Director Match</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">10%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Boosts titles where the director matches the user's high-preference cinephile director.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Contextual Filters</td>
                    <td className="p-3 font-bold text-indigo-400 font-mono">10%</td>
                    <td className="p-3 text-[11px] leading-relaxed text-gray-400">
                      Calculates time-of-day categories ("Late Night Binge" for thrillers, "Morning" for light content) and weekend statuses.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Code Highlight snippet of the Blend constraints */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Strict Regional Blending Law Implementation (Javascript code excerpt)</h4>
              <pre className="bg-[#090a0e] border border-gray-900 rounded-xl p-4 font-mono text-[10px] text-gray-300 overflow-x-auto">
{`// Blending Law: Incorporate sister regional languages to prevent localized cold-start
const sisterLanguages = {
  "telugu": ["Tamil", "Malayalam"],
  "tamil": ["Telugu", "Malayalam"],
  "malayalam": ["Tamil", "Telugu"],
  "hindi": ["Telugu", "Tamil"]
};

const preferredLanguage = "Telugu";
const eligibleSisterLanguages = sisterLanguages[preferredLanguage.toLowerCase()] || [];

const regionalCandidates = activeMedia.filter(movie => {
  const movLang = movie.language.toLowerCase();
  return movLang === preferredLanguage.toLowerCase() || 
         eligibleSisterLanguages.some(l => l.toLowerCase() === movLang);
});`}
              </pre>
            </div>

          </div>
        </div>
      )}

      {activeTab === "sandbox" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          
          {/* Swagger Endpoint Selector */}
          <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Code size={14} className="text-indigo-400" />
              API Route Selector
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Select Target REST Endpoint</label>
                <select 
                  value={selectedRoute}
                  onChange={e => handleRouteSelect(Number(e.target.value))}
                  className="w-full bg-[#181a24] border border-gray-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold"
                >
                  {apiRoutes.map((route, idx) => (
                    <option key={idx} value={idx}>
                      {route.method} {route.path} — {route.description.slice(0, 45)}...
                    </option>
                  ))}
                </select>
              </div>

              {/* Endpoint card description */}
              <div className="bg-[#181a24] p-3 rounded-xl border border-gray-800/80 text-xs">
                <div className="flex items-center gap-2 font-mono font-bold text-[11px] text-indigo-400 uppercase">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                    apiRoutes[selectedRoute].method === "GET" ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"
                  }`}>
                    {apiRoutes[selectedRoute].method}
                  </span>
                  <span>{apiRoutes[selectedRoute].path}</span>
                </div>
                <p className="text-gray-400 mt-2 leading-relaxed font-sans text-[11px]">
                  {apiRoutes[selectedRoute].description}
                </p>
              </div>

              {/* Payload form */}
              {apiRoutes[selectedRoute].method === "POST" && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5">Request Body (JSON)</label>
                  <textarea 
                    rows={4}
                    value={apiPayload}
                    onChange={e => setApiPayload(e.target.value)}
                    className="w-full bg-[#090a0e] border border-gray-800 rounded-lg p-3 font-mono text-[11px] text-gray-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              )}

              <button
                id="sandbox-test-btn"
                onClick={handleTestApi}
                disabled={isTesting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isTesting ? "Executing real fetch request..." : "Execute API Live Test"}
                <Play size={12} />
              </button>
            </div>
          </div>

          {/* Glowing Response Console Output */}
          <div className="bg-[#12131a] border border-gray-800 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2">
                <Terminal size={14} className="text-indigo-400" />
                Response Console Output
              </span>
              <span className="font-mono text-[9px] text-gray-600">STATUS: 200 OK</span>
            </h3>

            <div className="bg-[#090a0e] border border-gray-900 rounded-xl p-4 font-mono text-[11px] text-indigo-300/90 h-[360px] overflow-y-auto whitespace-pre-wrap scrollbar-thin shadow-inner shadow-indigo-500/5">
              {apiResponse ? apiResponse : "✨ Select an endpoint and click 'Execute API Live Test' to trace full-stack server response payloads..."}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
