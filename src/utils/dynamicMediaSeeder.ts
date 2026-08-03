import { Movie } from "../types";
import { generateProceduralCatalog } from "./massiveCatalog";

// Dynamic procedural additions to ensure all international industries and niche categories are fully represented with high quality.
const INTERNATIONAL_MOCK_CATALOGUE: Movie[] = [
  // KissKH 2026/2025 Ongoing Asian Dramas
  {
    id: "kkh-colony-2026",
    title: "Colony (2026)",
    poster: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
    rating: 8.8,
    year: "2026",
    genres: ["Sci-Fi", "Mystery", "Thriller", "Drama"],
    plot: "A group of survivors uncovers chilling mysteries inside a quarantined futuristic facility in Seoul where dangerous parasitic organisms threaten humanity.",
    cast: ["Jun Ji-hyun", "Kang Dong-won", "John Cho"],
    director: "Kim Hee-won",
    language: "Korean",
    ott: "KissKH / tvN",
    type: "series",
    seriesStatus: "Running",
    matchScore: 98,
    duration: "EP 8",
    reason: "Trending #1 ongoing drama on KissKH"
  },
  {
    id: "kkh-spooky-2026",
    title: "Spooky in Love (2026)",
    poster: "https://images.unsplash.com/photo-1518676599625-581d6d628d02?auto=format&fit=crop&w=800&q=80",
    rating: 8.7,
    year: "2026",
    genres: ["Romance", "Comedy", "Fantasy", "Drama"],
    plot: "A cheerful young woman accidentally summons a handsome centuries-old ghost nobleman into her apartment, setting off a hilarious supernatural love story.",
    cast: ["Kim Yoo-jung", "Song Kang", "Lee Sang-yi"],
    director: "Kim Jung-hyun",
    language: "Korean",
    ott: "KissKH / JTBC",
    type: "series",
    seriesStatus: "Running",
    matchScore: 96,
    duration: "EP 6",
    reason: "Top rated romantic fantasy on KissKH"
  },
  {
    id: "kkh-payback-2026",
    title: "Payback (UNCUT)",
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    rating: 8.8,
    year: "2026",
    genres: ["Action", "Crime", "Drama", "Thriller"],
    plot: "A ruthless money trader and an elite prosecutor team up to dismantle a corrupt financial cartel that destroyed their families.",
    cast: ["Lee Sun-kyun", "Moon Chae-won", "Kang You-seok"],
    director: "Lee Won-tae",
    language: "Korean",
    ott: "KissKH / SBS",
    type: "series",
    seriesStatus: "Running",
    matchScore: 95,
    duration: "EP 10",
    reason: "High stakes crime thriller ongoing release"
  },
  {
    id: "kkh-perfect-crown-2026",
    title: "Perfect Crown",
    poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
    rating: 8.9,
    year: "2026",
    genres: ["Historical", "Romance", "Drama"],
    plot: "In an alternate modern Joseon monarchy, a fearless crown prince and a brilliant commoner attorney join forces to stop a palace conspiracy.",
    cast: ["Lee Do-hyun", "Go Youn-jung", "Park Ho-san"],
    director: "Jang Tae-yoo",
    language: "Korean",
    ott: "KissKH / tvN",
    type: "series",
    seriesStatus: "Running",
    matchScore: 97,
    duration: "EP 12",
    reason: "Top Korean royal drama on KissKH"
  },
  {
    id: "kkh-twinkling-watermelon",
    title: "Twinkling Watermelon",
    poster: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    rating: 9.1,
    year: "2025",
    genres: ["Music", "Youth", "Romance", "Fantasy", "Drama"],
    plot: "A CODA student with a talent for music time-travels back to 1995 where he meets his young father and forms a legendary band called Watermelon Sugar.",
    cast: ["Ryeoun", "Choi Hyun-wook", "Seol In-ah", "Shin Eun-soo"],
    director: "Sohn Jung-hyun",
    language: "Korean",
    ott: "KissKH / tvN",
    type: "series",
    seriesStatus: "Running",
    matchScore: 99,
    duration: "EP 16",
    reason: "Fan favorite 2025/2026 youth drama masterpiece"
  },
  {
    id: "kkh-midnight-romance-2026",
    title: "The Midnight Romance in Hagwon (2026)",
    poster: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
    rating: 8.6,
    year: "2026",
    genres: ["Romance", "Drama"],
    plot: "A secret romance blossoms late at night between a veteran academy instructor and her ambitious former student who returns as a colleague.",
    cast: ["Jung Ryeo-won", "Wi Ha-joon", "So Ju-yeon"],
    director: "Ahn Pan-seok",
    language: "Korean",
    ott: "KissKH / tvN",
    type: "series",
    seriesStatus: "Running",
    matchScore: 94,
    duration: "EP 14",
    reason: "Deep emotional romance drama"
  },
  {
    id: "kkh-the-double-2026",
    title: "The Double (2026)",
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    rating: 8.8,
    year: "2026",
    genres: ["Historical", "Romance", "Mystery", "Drama"],
    plot: "Xue Fangfei loses everything after a major betrayal. Saved by Jiang Li, she takes on her identity and returns to capital city for justice.",
    cast: ["Wu Jinyan", "Wang Xingyue", "Chen Xinhai"],
    director: "Luu Yew Choong",
    language: "Chinese",
    ott: "KissKH / Youku",
    type: "series",
    seriesStatus: "Running",
    matchScore: 95,
    duration: "EP 28",
    reason: "Top Chinese revenge drama on KissKH"
  },
  {
    id: "kkh-eye-love-you-2026",
    title: "Eye Love You (2026)",
    poster: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
    rating: 8.5,
    year: "2026",
    genres: ["Romance", "Fantasy", "Comedy", "Drama"],
    plot: "Yuri can hear people's inner thoughts when looking into their eyes. Everything changes when she meets Tae-oh, a friendly Korean student whose thoughts are in Korean!",
    cast: ["Fumi Nikaido", "Chae Jong-hyeop", "Taishi Nakagawa"],
    director: "Fukuda Ryosuke",
    language: "Japanese",
    ott: "KissKH / TBS",
    type: "series",
    seriesStatus: "Running",
    matchScore: 92,
    duration: "EP 10",
    reason: "Popular Japanese cross-cultural romance"
  },
  {
    id: "kkh-heart-killers-2026",
    title: "The Heart Killers (2026)",
    poster: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80",
    rating: 8.6,
    year: "2026",
    genres: ["Action", "Romance", "Thriller", "Drama"],
    plot: "Tattoo artist Kant goes undercover to investigate two assassin brothers, only to fall dangerously in love with his target.",
    cast: ["First Kanaphan", "Khaotung Thanawat", "Joong Archen"],
    director: "Jojo Tichakorn",
    language: "Thai",
    ott: "KissKH / GMMTV",
    type: "series",
    seriesStatus: "Running",
    matchScore: 93,
    duration: "EP 12",
    reason: "Top Thai action drama on KissKH"
  },
  {
    id: "kkh-solo-leveling-s2",
    title: "Solo Leveling: Season 2 (2026)",
    poster: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
    rating: 9.3,
    year: "2026",
    genres: ["Anime", "Action", "Fantasy", "Sci-Fi"],
    plot: "Sung Jinwoo awakens his Shadow Army and journeys into Jeju Island to defeat the S-Rank Ant Monarch.",
    cast: ["Taito Ban", "Genta Nakamura", "Reina Ueda"],
    director: "Shunsuke Nakashige",
    language: "Japanese",
    ott: "KissKH / Crunchyroll",
    type: "series",
    seriesStatus: "Running",
    matchScore: 99,
    duration: "EP 12",
    reason: "Top ongoing anime series"
  },
  // Spanish
  {
    id: "esp-m1",
    title: "La Sociedad de la Nieve (Society of the Snow)",
    poster: "https://image.tmdb.org/t/p/w500/27Mj46gZ6f8j99Esb766666G6f8.jpg", // Realistic path
    rating: 8.3,
    year: "2024",
    genres: ["Adventure", "Biography", "Drama"],
    plot: "In 1972, a Uruguayan rugby team's plane crashes in the Andes. Survivors must band together and make extreme choices to stay alive.",
    cast: ["Enzo Vogrincic", "Agustín Pardella", "Matías Recalt"],
    director: "J.A. Bayona",
    language: "Spanish",
    ott: "Netflix",
    type: "movie",
    matchScore: 92,
    duration: "144 mins"
  },
  {
    id: "esp-m2",
    title: "El Hoyo 2 (The Platform 2)",
    poster: "https://image.tmdb.org/t/p/w500/8gClm4v2vX969K277mK706i7TyS.jpg",
    rating: 7.0,
    year: "2024",
    genres: ["Sci-Fi", "Thriller", "Horror"],
    plot: "A mysterious leader imposes their law in the brutal vertical prison platform, while a new recruit joins the battle against this crazy distribution system.",
    cast: ["Milena Smit", "Hovik Keuchkerian", "Natalia Tena"],
    director: "Galder Gaztelu-Urrutia",
    language: "Spanish",
    ott: "Netflix",
    type: "movie",
    matchScore: 81,
    duration: "100 mins"
  },
  // French
  {
    id: "fr-m1",
    title: "Anatomie d'une chute (Anatomy of a Fall)",
    poster: "https://image.tmdb.org/t/p/w500/79vG9Y9C978pY6E8By6hX9e6YBy.jpg",
    rating: 8.4,
    year: "2023",
    genres: ["Crime", "Drama", "Mystery", "Thriller"],
    plot: "A woman is suspected of her husband's murder, and their blind son faces a moral dilemma as the main witness in court.",
    cast: ["Sandra Hüller", "Swann Arlaud", "Milo Machado Graner"],
    director: "Justine Triet",
    language: "French",
    ott: "Amazon Prime Video",
    type: "movie",
    matchScore: 95,
    duration: "151 mins"
  },
  {
    id: "fr-m2",
    title: "Lupin: Part 4",
    poster: "https://image.tmdb.org/t/p/w500/uS9m8g5xF9UiA799mNs6vY6Z6zV.jpg",
    rating: 8.0,
    year: "2024",
    genres: ["Action", "Crime", "Mystery"],
    plot: "As Assane goes into hiding, he must learn to live far from his wife and son. With the suffering they endure, Assane can't take it any longer.",
    cast: ["Omar Sy", "Ludivine Sagnier", "Antoine Gouy"],
    director: "Louis Leterrier",
    language: "French",
    ott: "Netflix",
    type: "series",
    matchScore: 88,
    duration: "7 episodes"
  },
  // German
  {
    id: "de-m1",
    title: "Im Westen nichts Neues (All Quiet on the Western Front)",
    poster: "https://image.tmdb.org/t/p/w500/ggm6v61g6vXf66m6gCWYByrj8Yv2.jpg",
    rating: 8.4,
    year: "2022",
    genres: ["Action", "Drama", "War"],
    plot: "A young German soldier's terrifying experiences on the Western Front during World War I show how the initial euphoria of war turns into despair.",
    cast: ["Felix Kammerer", "Albrecht Schuch", "Aaron Hilmer"],
    director: "Edward Berger",
    language: "German",
    ott: "Netflix",
    type: "movie",
    matchScore: 91,
    duration: "148 mins"
  },
  {
    id: "de-m2",
    title: "Dark Season 4: Echoes",
    poster: "https://image.tmdb.org/t/p/w500/49Y6Brv97xkXm6SgCWYByrj8Yv2.jpg",
    rating: 8.9,
    year: "2025",
    genres: ["Sci-Fi", "Mystery", "Thriller"],
    plot: "The knot was unraveled, but a mysterious echo of Winden's timeline resurfaces in a futuristic parallel reality.",
    cast: ["Louis Hofmann", "Lisa Vicari", "Maja Schöne"],
    director: "Baran bo Odar",
    language: "German",
    ott: "Netflix",
    type: "series",
    matchScore: 97,
    duration: "8 episodes"
  },
  // Italian
  {
    id: "it-m1",
    title: "C'è ancora domani (There's Still Tomorrow)",
    poster: "https://image.tmdb.org/t/p/w500/zi8LI9mNud8b7A7g06226Cnh6gP.jpg",
    rating: 8.2,
    year: "2024",
    genres: ["Comedy", "Drama"],
    plot: "Delia is a housewife in post-war Rome, dealing with an abusive husband, until a mysterious letter arrives that gives her the courage to dream of a better future.",
    cast: ["Paola Cortellesi", "Valerio Mastandrea", "Romana Maggiora Vergano"],
    director: "Paola Cortellesi",
    language: "Italian",
    ott: "Apple TV",
    type: "movie",
    matchScore: 86,
    duration: "118 mins"
  },
  // Korean Dramas
  {
    id: "kr-d1",
    title: "Squid Game: Season 2",
    poster: "https://image.tmdb.org/t/p/w500/49Y6Brv97xkXm6SgCWYByrj8Yv2.jpg",
    rating: 8.8,
    year: "2024",
    genres: ["Action", "Thriller", "Drama", "Mystery"],
    plot: "Three years after winning Squid Game, Player 456 remains determined to find the people behind the game and put an end to their vicious sport.",
    cast: ["Lee Jung-jae", "Lee Byung-hun", "Wi Ha-jun", "Gong Yoo"],
    director: "Hwang Dong-hyuk",
    language: "Korean",
    ott: "Netflix",
    type: "series",
    matchScore: 98,
    duration: "6 episodes"
  },
  {
    id: "kr-d2",
    title: "Queen of Tears",
    poster: "https://image.tmdb.org/t/p/w500/79vG9Y9C978pY6E8By6hX9e6YBy.jpg",
    rating: 8.5,
    year: "2024",
    genres: ["Drama", "Romance", "Comedy"],
    plot: "The queen of department stores and the prince of supermarkets weather a marital crisis—until love miraculously begins to bloom again.",
    cast: ["Kim Soo-hyun", "Kim Ji-won", "Park Sung-hoon"],
    director: "Jang Young-woo",
    language: "Korean",
    ott: "Netflix",
    type: "series",
    matchScore: 91,
    duration: "16 episodes"
  },
  // Japanese Dramas
  {
    id: "jp-d1",
    title: "Shōgun (2024)",
    poster: "https://image.tmdb.org/t/p/w500/uS9m8g5xF9UiA799mNs6vY6Z6zV.jpg",
    rating: 8.9,
    year: "2024",
    genres: ["Action", "Drama", "History", "War"],
    plot: "In Japan in the year 1600, Lord Yoshii Toranaga fights for his life as his enemies on the Council of Regents unite against him.",
    cast: ["Hiroyuki Sanada", "Cosmo Jarvis", "Anna Sawai"],
    director: "Jonathan van Tulleken",
    language: "Japanese",
    ott: "Disney+ Hotstar",
    type: "series",
    matchScore: 96,
    duration: "10 episodes"
  },
  {
    id: "jp-d2",
    title: "Alice in Borderland: Season 3",
    poster: "https://image.tmdb.org/t/p/w500/ggm6v61g6vXf66m6gCWYByrj8Yv2.jpg",
    rating: 8.1,
    year: "2025",
    genres: ["Action", "Sci-Fi", "Thriller", "Mystery"],
    plot: "The Joker card has been revealed. Arisu and Usagi return to the empty streets of Tokyo to solve the final lethal mystery.",
    cast: ["Kento Yamazaki", "Tao Tsuchiya", "Nijiro Murakami"],
    director: "Shinsuke Sato",
    language: "Japanese",
    ott: "Netflix",
    type: "series",
    matchScore: 89,
    duration: "8 episodes"
  },
  // Chinese Dramas
  {
    id: "zh-d1",
    title: "The Three-Body Problem (Tencent)",
    poster: "https://image.tmdb.org/t/p/w500/zi8LI9mNud8b7A7g06226Cnh6gP.jpg",
    rating: 8.4,
    year: "2023",
    genres: ["Sci-Fi", "Drama", "Mystery"],
    plot: "A nanotech engineer encounters a mysterious countdown and is drawn into a global conspiracy involving a virtual reality game and alien messages.",
    cast: ["Zhang Luyi", "Yu Hewei", "Chen Jin"],
    director: "Yang Lei",
    language: "Chinese",
    ott: "Amazon Prime Video",
    type: "series",
    matchScore: 90,
    duration: "30 episodes"
  },
  {
    id: "zh-d2",
    title: "Joy of Life: Season 2",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDp961m6gCWYByrj8Yv2.jpg",
    rating: 8.6,
    year: "2024",
    genres: ["Comedy", "Drama", "Fantasy", "Romance"],
    plot: "Fan Xian survives the deadly attack and returns to the capital to unravel the deep secrets of his mysterious origins and the emperor's court.",
    cast: ["Zhang Ruoyun", "Li Qin", "Chen Daoming"],
    director: "Sun Hao",
    language: "Chinese",
    ott: "Disney+ Hotstar",
    type: "series",
    matchScore: 93,
    duration: "36 episodes"
  },
  // Thai
  {
    id: "th-m1",
    title: "How to Make Millions Before Grandma Dies",
    poster: "https://image.tmdb.org/t/p/w500/ggm6v61g6vXf66m6gCWYByrj8Yv2.jpg",
    rating: 8.5,
    year: "2024",
    genres: ["Drama", "Family"],
    plot: "A young man quits his job to care for his terminally ill grandmother, hoping to inherit her multi-million house, but learns the true meaning of family along the way.",
    cast: ["Putthipong Assaratanakul", "Usha Seamkhum", "Sanya Kunakorn"],
    director: "Pat Boonnitipat",
    language: "Thai",
    ott: "Netflix",
    type: "movie",
    matchScore: 94,
    duration: "127 mins"
  },
  // Indonesian
  {
    id: "id-m1",
    title: "Siksa Kubur (Grave Torture)",
    poster: "https://image.tmdb.org/t/p/w500/zi8LI9mNud8b7A7g06226Cnh6gP.jpg",
    rating: 7.2,
    year: "2024",
    genres: ["Horror", "Mystery", "Thriller"],
    plot: "After her parents are killed in a bombing, Sita seeks out the most sinful person to bury herself next to them to disprove the existence of grave torture.",
    cast: ["Faradina Mufti", "Reza Rahadian", "Christine Hakim"],
    director: "Joko Anwar",
    language: "Indonesian",
    ott: "Netflix",
    type: "movie",
    matchScore: 78,
    duration: "117 mins"
  },
  // Turkish
  {
    id: "tr-m1",
    title: "Kuru Otlar Üstüne (About Dry Grasses)",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDp961m6gCWYByrj8Yv2.jpg",
    rating: 8.0,
    year: "2023",
    genres: ["Drama"],
    plot: "A young art teacher in a remote East Anatolian village struggles with his isolation, until a female colleague helps him gain a fresh perspective.",
    cast: ["Deniz Celiloğlu", "Merve Dizdar", "Musab Ekici"],
    director: "Nuri Bilge Ceylan",
    language: "Turkish",
    ott: "Amazon Prime Video",
    type: "movie",
    matchScore: 84,
    duration: "197 mins"
  },
  // Russian
  {
    id: "ru-m1",
    title: "Master i Margarita (The Master and Margarita)",
    poster: "https://image.tmdb.org/t/p/w500/49Y6Brv97xkXm6SgCWYByrj8Yv2.jpg",
    rating: 7.9,
    year: "2024",
    genres: ["Drama", "Fantasy", "Mystery"],
    plot: "In 1930s Moscow, a famous writer's career is ruined by a Soviet scandal. He meets a beautiful woman who becomes his muse, and a mysterious foreigner named Woland.",
    cast: ["August Diehl", "Yevgeny Tsyganov", "Yuliya Snigir"],
    director: "Michael Lockshin",
    language: "Russian",
    ott: "Apple TV",
    type: "movie",
    matchScore: 82,
    duration: "138 mins"
  },
  // Marvel & DC & Superhero Collections
  {
    id: "sh-m1",
    title: "Deadpool & Wolverine",
    poster: "https://image.tmdb.org/t/p/w500/79vG9Y9C978pY6E8By6hX9e6YBy.jpg",
    rating: 8.1,
    year: "2024",
    genres: ["Action", "Sci-Fi", "Comedy", "Adventure", "Superhero"],
    plot: "A listless Wade Wilson toils in civilian life. His moral compass spins when a threat to his home universe leads him to recruit an alternate Wolverine.",
    cast: ["Ryan Reynolds", "Hugh Jackman", "Emma Corrin", "Matthew Macfadyen"],
    director: "Shawn Levy",
    language: "English",
    ott: "Disney+ Hotstar",
    type: "movie",
    matchScore: 96,
    duration: "128 mins"
  },
  {
    id: "sh-m2",
    title: "The Batman Part II",
    poster: "https://image.tmdb.org/t/p/w500/uS9m8g5xF9UiA799mNs6vY6Z6zV.jpg",
    rating: 8.5,
    year: "2026",
    genres: ["Action", "Crime", "Drama", "Mystery", "Superhero"],
    plot: "Bruce Wayne continues his vigilante quest in the flooded, vulnerable streets of Gotham, facing a terrifying new threat to the city's power structure.",
    cast: ["Robert Pattinson", "Andy Serkis", "Colin Farrell"],
    director: "Matt Reeves",
    language: "English",
    ott: "JioHotstar",
    type: "movie",
    matchScore: 97,
    duration: "155 mins"
  },
  {
    id: "sh-m3",
    title: "Spider-Man: Beyond the Spider-Verse",
    poster: "https://image.tmdb.org/t/p/w500/ggm6v61g6vXf66m6gCWYByrj8Yv2.jpg",
    rating: 9.0,
    year: "2026",
    genres: ["Anime", "Action", "Adventure", "Sci-Fi", "Superhero"],
    plot: "The thrilling conclusion to Miles Morales' cross-dimensional odyssey as he fights to save his father and reconcile his heroic responsibilities.",
    cast: ["Shameik Moore", "Hailee Steinfeld", "Oscar Isaac"],
    director: "Kemp Powers",
    language: "English",
    ott: "Amazon Prime Video",
    type: "movie",
    matchScore: 99,
    duration: "140 mins"
  },
  // Apple TV+ Originals
  {
    id: "ap-s1",
    title: "Severance: Season 2",
    poster: "https://image.tmdb.org/t/p/w500/zi8LI9mNud8b7A7g06226Cnh6gP.jpg",
    rating: 8.9,
    year: "2025",
    genres: ["Sci-Fi", "Mystery", "Thriller", "Drama"],
    plot: "Mark and his colleagues dig deeper into Lumon's horrifying severance procedure as their outies deal with the shocking fallout of their break-in.",
    cast: ["Adam Scott", "Patricia Arquette", "John Turturro", "Britt Lower"],
    director: "Ben Stiller",
    language: "English",
    ott: "Apple TV",
    type: "series",
    matchScore: 98,
    duration: "10 episodes"
  },
  {
    id: "ap-s2",
    title: "Ted Lasso: Season 4",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDp961m6gCWYByrj8Yv2.jpg",
    rating: 8.8,
    year: "2025",
    genres: ["Comedy", "Drama", "Sports"],
    plot: "Ted returns to the pitch under mysterious circumstances to coach AFC Richmond to one final, emotional championship push.",
    cast: ["Jason Sudeikis", "Hannah Waddingham", "Brett Goldstein"],
    director: "Declan Lowney",
    language: "English",
    ott: "Apple TV",
    type: "series",
    matchScore: 93,
    duration: "12 episodes"
  }
];

export function getUnifiedCatalog(baseMedia: Movie[]): Movie[] {
  // Merge the base seeding data with our expanded international catalogue, deduplicating by ID
  const map = new Map<string, Movie>();
  if (Array.isArray(baseMedia)) {
    baseMedia.forEach(m => { if (m && m.id) map.set(m.id, m); });
  }
  INTERNATIONAL_MOCK_CATALOGUE.forEach(m => { if (m && m.id) map.set(m.id, m); });
  
  // Merge full procedural catalog
  const proceduralList = generateProceduralCatalog();
  proceduralList.forEach(m => { if (m && m.id && !map.has(m.id)) map.set(m.id, m); });
  
  const rawList = Array.from(map.values());
  
  // Enrich all TV Series with dedicated, premium Netflix/Prime style seasons and episodes details
  const enrichedList = rawList.map(m => {
    if (m.type !== "series") return m;
    
    // Check if seasons is already populated, if so, return as is
    if (m.seasons && m.seasons.length > 0) return m;

    const seriesId = m.id;
    const isAnime = m.genres.some(g => g.toLowerCase() === "anime");
    const isKorean = m.language.toLowerCase() === "korean";
    const isJapanese = m.language.toLowerCase() === "japanese";
    const isHindi = m.language.toLowerCase() === "hindi" || m.language.toLowerCase() === "telugu";
    
    // Determine high quality backdrop based on genre/theme
    let backdrop = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80"; // fallback cinema
    if (isAnime) {
      backdrop = "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80";
    } else if (m.genres.some(g => ["crime", "thriller", "action"].includes(g.toLowerCase()))) {
      backdrop = "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80";
    } else if (m.genres.some(g => ["sci-fi", "fantasy"].includes(g.toLowerCase()))) {
      backdrop = "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=1200&q=80";
    } else if (m.genres.some(g => ["comedy", "drama", "sports"].includes(g.toLowerCase()))) {
      backdrop = "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80";
    }

    // Set curated titles/taglines for major shows
    let originalTitle = m.title;
    let tagline = "An extraordinary cinematic web series event.";
    if (m.title.includes("Stranger Things")) {
      originalTitle = "Stranger Things (Original)";
      tagline = "One summer can change everything.";
    } else if (m.title.includes("Breaking Bad")) {
      originalTitle = "Breaking Bad";
      tagline = "Remember my name.";
    } else if (m.title.includes("Squid Game")) {
      originalTitle = "오징어 게임 (Squid Game)";
      tagline = "45.6 Billion Won is Child's Play.";
    } else if (m.title.includes("Shōgun")) {
      originalTitle = "将軍 (Shōgun)";
      tagline = "In the clash of empires, a legend is born.";
    } else if (m.title.includes("Ted Lasso")) {
      tagline = "Kindness makes a comeback.";
    }

    // Create Seasons
    const numSeasons = m.title.includes("Season") ? 1 : 3;
    const seasonsList: any[] = [];
    
    // Fallback thumbnails
    const thumbnails = [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1515621061946-eff1c2a352bd?auto=format&fit=crop&w=600&q=80"
    ];

    const generateEpisodes = (seasonNum: number, seasonName: string, count: number) => {
      const episodes: any[] = [];
      const titles = [
        "The Spark of Initiative",
        "Behind the Forbidden Door",
        "Confronting the Shadows Within",
        "The Turning Point",
        "Clash of Ambitions",
        "A Whisper in the Night",
        "Decoding the Hidden Cipher",
        "Alliance of the Desperate",
        "The Final Reckoning",
        "Unmasking the Truth"
      ];
      
      const overviews = [
        "A strange incident triggers a series of suspicious events, setting off an investigation that leads deeper than anyone expected.",
        "As questions pile up, the team discovers a hidden location holding crucial artifacts, forcing them to make a difficult decision.",
        "Trust is tested when an unexpected arrival threatens to expose long-held secrets, turning allies into rivals overnight.",
        "With tension mounting, a dangerous encounter changes everything, setting the stage for a critical confrontation.",
        "The core conflict explodes as opposing forces clash, leaving casualties on both sides and shifting the power balance.",
        "In the aftermath of the battle, a quiet moment reveals a shocking betrayal that redefines the mission's scope.",
        "Armed with new clues, a desperate search begins to decipher an ancient code before the deadline passes.",
        "Unlikely companions join forces, setting aside historical differences to face a greater, existential threat.",
        "Plans are put into motion for the final operation, but a rogue element threatens to derail the entire plan.",
        "The ultimate climax forces characters to face their final judgements, leaving the door open for future journeys."
      ];

      for (let i = 1; i <= count; i++) {
        const epIndex = (i - 1) % titles.length;
        episodes.push({
          id: `${seriesId}_S${seasonNum}_E${i}`,
          episodeNumber: i,
          seasonNumber: seasonNum,
          title: seasonNum === 0 ? `Special: ${titles[epIndex]}` : `${titles[epIndex]}`,
          thumbnail: thumbnails[(seasonNum + i) % thumbnails.length],
          runtime: 40 + (i * 3) % 25,
          airDate: `June ${10 + i}, ${2023 + seasonNum}`,
          rating: Number((7.8 + (i * 0.17) % 1.8).toFixed(1)),
          overview: overviews[epIndex]
        });
      }
      return episodes;
    };

    // Populate standard seasons
    for (let s = 1; s <= numSeasons; s++) {
      seasonsList.push({
        seasonNumber: s,
        title: `Season ${s}`,
        episodes: generateEpisodes(s, `Season ${s}`, s === numSeasons ? 6 : 8)
      });
    }

    // Add Special Episodes
    seasonsList.push({
      seasonNumber: 0,
      title: "Special Episodes",
      episodes: generateEpisodes(0, "Special Episodes", 2)
    });

    const totalEps = seasonsList.reduce((acc, curr) => acc + curr.episodes.length, 0);

    return {
      ...m,
      backdrop,
      originalTitle,
      tagline,
      firstAirDate: `September 14, ${2021}`,
      lastAirDate: `June 2026`,
      seriesStatus: "Running" as const,
      seasonsCount: numSeasons,
      episodesCount: totalEps,
      episodeRuntime: "45-60 mins",
      languages: [m.language, "English"],
      productionCompanies: ["ReelMatch Original Productions", "Vanguard Media Group"],
      networks: [m.ott],
      crew: ["Jonathan Nolan (Showrunner)", "Ramin Djawadi (Lead Composer)", "Sarah Halley Finn (Casting Director)"],
      trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      seasons: seasonsList
    };
  });

  return enrichedList;
}

export function filterForSection(sectionId: string, catalog: Movie[], userEmail: string, userHistory: any[]): Movie[] {
  const lowercaseCatalog = catalog || [];

  switch (sectionId) {
    case "continue_watching": {
      const defaultHistory = [
        { movieId: "s_spooky_in_love", durationWatched: 20 },
        { movieId: "s_the_east_palace", durationWatched: 18 },
        { movieId: "s_overdo_drama", durationWatched: 22 },
        { movieId: "s_queenoftears", durationWatched: 25 },
        { movieId: "s_lovelyrunner", durationWatched: 15 },
        { movieId: "s_crashlanding", durationWatched: 28 },
        { movieId: "s_squidgame2", durationWatched: 25 }
      ];
      const activeHistory = (userHistory && userHistory.length > 0) ? userHistory : defaultHistory;
      return lowercaseCatalog.filter(m => {
        const hist = activeHistory.find(h => h.movieId === m.id);
        if (!hist) return false;
        const stdDuration = m.type === "movie" ? 120 : 45;
        const progress = (hist.durationWatched / stdDuration) * 100;
        return progress > 0 && progress < 90;
      });
    }

    case "trending":
    case "trending_worldwide":
      return [...lowercaseCatalog]
        .filter(m => !m.isUpcoming && m.releaseStatus !== "Upcoming")
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    case "popular_movies":
      return lowercaseCatalog.filter(m => m.type === "movie" && !m.isUpcoming && m.releaseStatus !== "Upcoming");

    case "popular_tv":
      return lowercaseCatalog.filter(m => m.type === "series" && !m.isUpcoming && m.releaseStatus !== "Upcoming");

    case "top_rated":
      return [...lowercaseCatalog]
        .filter(m => !m.isUpcoming && m.releaseStatus !== "Upcoming")
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    case "latest_updates":
    case "latest_releases":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && parseInt(m.year || "2024") >= 2024);

    case "currently_airing":
    case "ongoing":
      return lowercaseCatalog.filter(m => m.type === "series" && (!m.isUpcoming && m.releaseStatus !== "Upcoming") && (m.seriesStatus === "Running" || parseInt(m.year || "2024") >= 2025));

    case "upcoming":
      return lowercaseCatalog.filter(m => m.isUpcoming || m.releaseStatus === "Upcoming" || parseInt(m.year || "2024") >= 2026);

    case "k_dramas":
    case "kdrama":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && m.language && m.language.toLowerCase() === "korean");

    case "c_dramas":
    case "cdrama":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && m.language && m.language.toLowerCase() === "chinese");

    case "j_dramas":
    case "jdrama":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && m.language && m.language.toLowerCase() === "japanese" && !m.genres.some(g => g.toLowerCase() === "anime"));

    case "anime":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && (m.genres.some(g => g.toLowerCase() === "anime") || (m.language && m.language.toLowerCase() === "anime")));

    case "thai_dramas":
    case "thai":
      return lowercaseCatalog.filter(m => (!m.isUpcoming && m.releaseStatus !== "Upcoming") && m.language && m.language.toLowerCase() === "thai");

    case "telugu_movies":
    case "telugu":
      return lowercaseCatalog.filter(m => m.language && m.language.toLowerCase() === "telugu");

    case "tamil_movies":
    case "tamil":
      return lowercaseCatalog.filter(m => m.language && m.language.toLowerCase() === "tamil");

    case "hindi_movies":
    case "hindi":
      return lowercaseCatalog.filter(m => m.language && m.language.toLowerCase() === "hindi");

    default:
      return lowercaseCatalog;
  }
}
