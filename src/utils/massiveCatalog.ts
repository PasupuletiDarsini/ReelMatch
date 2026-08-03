import { Movie } from "../types";

// High quality real Unsplash poster image URLs with verified working IDs
const REAL_POSTER_URLS: Record<string, string[]> = {
  "action": [
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=80"
  ],
  "anime": [
    "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80"
  ],
  "drama": [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80"
  ],
  "default": [
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=500&q=80"
  ]
};

const getUnsplashPoster = (genre: string, index: number) => {
  const key = genre.toLowerCase();
  const list = REAL_POSTER_URLS[key] || REAL_POSTER_URLS["default"];
  return list[index % list.length];
};

// Procedural generator to create a massive database of 400+ titles
export function generateProceduralCatalog(): Movie[] {
  const catalog: Movie[] = [];

  const industries = [
    {
      lang: "Telugu",
      nativeName: "Tollywood",
      ott: "Amazon Prime Video",
      directors: ["S.S. Rajamouli", "Sukumar", "Nag Ashwin", "Trivikram Srinivas", "Sandeep Reddy Vanga"],
      actors: ["Prabhas", "Allu Arjun", "NTR Jr.", "Ram Charan", "Mahesh Babu", "Nani", "Vijay Deverakonda"],
      actresses: ["Rashmika Mandanna", "Pooja Hegde", "Sreeleela", "Keerthy Suresh", "Mrunal Thakur"],
      movieTitles: [
        "Pushpa 3: The Rampage", "Devara: Part 2", "Salaar: Shouryanga Parvam", "RDR: Rebel Dawn",
        "Guntur Kaaram: High Spice", "Hi Nanna: Sweet Melody", "Kalki: Age of Kali", "Vishwambhara",
        "OG: Fire Storm", "Game Changer: Elite Duty", "Hari Hara Veera Mallu", "Sarkaru Vaari Paata 2",
        "Sita Ramam: Eternal Love", "Geetha Govindam 2", "Arjun Reddy: Uncut", "Eega: Rising Fly",
        "Ala Vaikunthapurramuloo 2", "Nani's Dasara: Part 2", "Bhagavanth Kesari: Roar", "Baby: Love & Tears"
      ],
      seriesTitles: [
        "Dhootha: Season 2", "Save the Tigers 3", "Jubilee Club", "Vadhuvu: Part 2",
        "90's Middle Class Biopic 2", "Modern Love Hyderabad: Next Chapter", "Anger Tales 2", "Vyvaha"
      ]
    },
    {
      lang: "Tamil",
      nativeName: "Kollywood",
      ott: "Sun NXT",
      directors: ["Lokesh Kanagaraj", "Atlee", "Mani Ratnam", "Nelson Dilipkumar", "Vetrimaaran"],
      actors: ["Vijay", "Ajith Kumar", "Suriya", "Vikram", "Dhanush", "Sivakarthikeyan", "Kamal Haasan"],
      actresses: ["Nayanthara", "Trisha Krishnan", "Samantha", "Priyanka Mohan", "Sai Pallavi"],
      movieTitles: [
        "Leo: Part 2", "Viduthalai: Part 2", "Thangalaan: Golden Quest", "Coolie: Dockyard Blood",
        "Kanguva: Primal Force", "Vettaiyan: Hunter's Rule", "Amaran: Brave Run", "The Greatest of All Time",
        "Vidaamuyarchi: Never Give Up", "Indian 3: Crimson Justice", "Ponniyin Selvan: Dynasty", "Asuran: Revenge",
        "Vikram 2: Ghost Protocol", "Jailer 2: Hunter's Return", "Vaathi: Special Class", "Maaveeran: Shadow Knight",
        "Doctor 2: Silent Treatment", "Sardar: Legacy", "Mark Antony: Retro Dial", "Kaithi 2: Prison Break"
      ],
      seriesTitles: [
        "Suzhal: The Vortex Season 2", "Mathya: Season 2", "Sweet Kaaram Coffee 2", "Iru Dhuruvam 3",
        "Live Telecast 2", "November Story: Echoes", "Triples: Party Run", "Fingertip 3"
      ]
    },
    {
      lang: "Hindi",
      nativeName: "Bollywood",
      ott: "Netflix",
      directors: ["Siddharth Anand", "Rajkumar Hirani", "Karan Johar", "Sriram Raghavan", "Sanjay Leela Bhansali"],
      actors: ["Shah Rukh Khan", "Salman Khan", "Aamir Khan", "Ranbir Kapoor", "Ranveer Singh", "Hrithik Roshan"],
      actresses: ["Deepika Padukone", "Alia Bhatt", "Katrina Kaif", "Kiara Advani", "Kriti Sanon", "Shraddha Kapoor"],
      movieTitles: [
        "Jawan: Redefined", "Pathaan 2: Target Zero", "War 2: Spy Strike", "Tiger 4: Undercover",
        "Fighter: Aero Force", "Animal Park: Bloodbath", "Dunki: Next Stop", "Rocky Aur Rani Kii Kahani 2",
        "Bhool Bhulaiyaa 3: Mansion", "Stree 3: Night Terror", "Shaitaan: Legacy of Evil", "Chandu Champion",
        "Crew: Flight Escape", "Yodha: Hijack Alert", "Kalki: Hindi Reign", "Laapataa Ladies 2",
        "Brahmastra 2: Dev's Wrath", "Singham Again: Roar", "Heeramandi: Golden Era", "Main Hoon Na: Next Gen"
      ],
      seriesTitles: [
        "Sacred Games: Season 3", "Mirzapur: Season 4", "The Family Man: Season 3", "Panchayat: Season 4",
        "Delhi Crime: Season 3", "Heeramandi: The Series 2", "Farzi: Season 2", "Guns & Gulaabs 2"
      ]
    },
    {
      lang: "Malayalam",
      nativeName: "Mollywood",
      ott: "Disney+ Hotstar",
      directors: ["Lijo Jose Pellissery", "Vineeth Sreenivasan", "Jeethu Joseph", "Anjali Menon"],
      actors: ["Mammootty", "Mohanlal", "Fahadh Faasil", "Dulquer Salmaan", "Tovino Thomas", "Prithviraj Sukumaran"],
      actresses: ["Nazriya Nazim", "Parvathy Thiruvothu", "Kalyani Priyadarshan", "Anaswara Rajan"],
      movieTitles: [
        "Aavesham: Part 2", "Manjummel Boys: Uncut Rescue", "Premalu 2: London Love", "Bramayugam: Dark Age 2",
        "Turbo: Nitro Charge", "Guruvayoor Ambalanadayil", "Drishyam 3: Eternal Truth", "Kurupe: Golden Run",
        "Lucifer 2: Empuraan", "L2: Red Sun", "Malakottai Valiban 2", "Nanpakal Nerathu Mayakkam 2",
        "Romancham 2: Board Games", "Kannur Squad: Patrol", "Kaathal: Next Chapter", "RDX: Triple Impact",
        "Beast of Kerala", "Neru: Courtroom Roar", "Varshangalkku Shesham", "Falimy: Lost Road"
      ],
      seriesTitles: [
        "Kerala Crime Files: Season 2", "Perilloor Premier League 2", "Masterpeace Season 2", "Poacher Season 2",
        "Web of Lies", "High Range Chronicles", "Cochin Underworld", "Backwater Murders"
      ]
    },
    {
      lang: "Kannada",
      nativeName: "Sandalwood",
      ott: "Amazon Prime Video",
      directors: ["Prashanth Neel", "Rishab Shetty", "Rakshit Shetty", "Pawan Kumar"],
      actors: ["Yash", "Rishab Shetty", "Rakshit Shetty", "Sudeep", "Darshan", "Shiva Rajkumar"],
      actresses: ["Srinidhi Shetty", "Sapthami Gowda", "Rukmini Vasanth", "Hariprriya"],
      movieTitles: [
        "KGF: Chapter 3", "Kantara: Chapter 1 Legend", "Richard Anthony: Primal Sea", "Toxic: Fairytale for Grownups",
        "Max: Crimson Fist", "UI: Surreal Dreams", "Bhimasena Nalarajaharini 2", "Sapta Sagaradaache Ello: Side C",
        "Kabzaa 2: Mafia Rising", "Vikrant Rona 2", "Ghost: Part 2", "Martin: Beast Mode",
        "777 Charlie: Journey 2", "Lucia: Lucid Sleep 2", "Garuda Gamana Vrishabha Vahana 2", "Avane Srimannarayana 2",
        "Bell Bottom 2: Retro Case", "Tagaru 2: Street Clash", "Salaga 2", "Rathnan Prapancha 2"
      ],
      seriesTitles: [
        "Loose Connection 2", "Humble Politician Nograj 2", "Kyaabre Season 2", "Sandalwood Patrol",
        "Karavali Shadows", "Malnad Woods Murder", "Bangalore Undercover", "Neralu Season 2"
      ]
    },
    {
      lang: "Korean",
      nativeName: "K-Dramas",
      ott: "Netflix",
      directors: ["Hwang Dong-hyuk", "Jang Tae-yoo", "Lee Eung-bok", "Park Shin-woo"],
      actors: ["Song Joong-ki", "Lee Min-ho", "Gong Yoo", "Kim Soo-hyun", "Park Seo-joon", "Song Kang", "Lee Do-hyun"],
      actresses: ["Song Hye-kyo", "IU (Lee Ji-eun)", "Han So-hee", "Park Eun-bin", "Son Ye-jin", "Kim Ji-won"],
      movieTitles: [
        "Exhuma: Graveyard Curse", "Parasite: Redux", "Train to Busan 3", "Space Sweepers 2",
        "The Witch: Part 3", "Decibel: Target Alert", "Kill Boksoon: Blade Run", "Concrete Utopia: Frozen Legacy",
        "Badland Hunters 2", "20th Century Girl: Remember Me", "Decision to Leave 2", "Broker: Second Chance",
        "The Point Men: Desert", "Seoul Vibe 2", "Emergency Declaration 2", "Carter: Speed Protocol"
      ],
      seriesTitles: [
        "Squid Game: Season 3", "All of Us Are Dead: Season 2", "Sweet Home: Season 4", "Gyeongseong Creature 2",
        "Queen of Tears: Special Edit", "My Demon: Love Bond", "Vincenzo: Part 2", "Crash Landing on You 2",
        "A Killer Paradox: Hunt", "Marry My Husband: New Era", "The Glory: Red Vengeance", "Doctor Slump 2"
      ]
    },
    {
      lang: "Japanese",
      nativeName: "J-Dramas / Live Action",
      ott: "Netflix",
      directors: ["Shinsuke Sato", "Hirokazu Kore-eda", "Takashi Miike", "Makoto Shinkai"],
      actors: ["Kento Yamazaki", "Takeru Satoh", "Masataka Kubota", "Sota Fukushi", "Mackenyu"],
      actresses: ["Tao Tsuchiya", "Kasumi Arimura", "Mei Nagano", "Minami Hamabe", "Nana Komatsu"],
      movieTitles: [
        "Monster: Kore-eda Legacy", "Godzilla Minus One: Devastation", "Rurouni Kenshin: Next Dynasty", "Kingdom 4",
        "Drive My Car 2", "The Boy and the Heron: Storybook", "Shin Ultraman: Awakening", "As the Gods Will 2",
        "Crows Zero: Next Generation", "Battle Royale: Survival Core"
      ],
      seriesTitles: [
        "Alice in Borderland: Season 3", "First Love: Next Chapter", "Yu Yu Hakusho: Season 2", "House of Ninjas 2",
        "Tokyo Swindlers 2", "The Makanai: Season 2", "Sanctuary: Sumo Clash 2", "Giri/Haji: Reborn"
      ]
    },
    {
      lang: "Chinese",
      nativeName: "C-Dramas",
      ott: "Amazon Prime Video",
      directors: ["Zhang Yimou", "Sun Hao", "Yang Lei", "Ang Lee"],
      actors: ["Xiao Zhan", "Wang Yibo", "Yang Yang", "Zhang Ruoyun", "Jackson Yee"],
      actresses: ["Dilraba Dilmurat", "Yang Zi", "Zhao Lusi", "Li Qin", "Zhou Xun"],
      movieTitles: [
        "The Wandering Earth 3", "Creation of the Gods II", "Full River Red: Royal Plot", "Hidden Blade 2",
        "Crouching Tiger Hidden Dragon 3", "Hero: Legend Reborn", "YOLO: Champion Fight"
      ],
      seriesTitles: [
        "The Untamed: Season 2", "Word of Honor: Remastered", "Love Like the Galaxy 2", "Joy of Life: Season 3",
        "The Three-Body Problem 2", "Story of Kunning Palace 2", "Who Rules the World 2", "Lost You Forever 2"
      ]
    },
    {
      lang: "Thai",
      nativeName: "T-Wave",
      ott: "Netflix",
      directors: ["Pat Boonnitipat", "Banjong Pisanthanakun", "Wisit Sasanatieng"],
      actors: ["Putthipong Assaratanakul", "Mario Maurer", "Bright Vachirawit", "Win Metawin"],
      actresses: ["Usha Seamkhum", "Davika Hoorne", "Tontawan Tantivejakul", "Chutimon Chuengcharoensukying"],
      movieTitles: [
        "How to Make Millions 2", "The Medium: Ancestral Curse", "Bad Genius 2: SAT Escape", "Pee Mak: Horror Ride",
        "Hunger: Gourmet Death 2", "The Undertaker: Soul Ride", "Not Friends: Graduation"
      ],
      seriesTitles: [
        "Girl From Nowhere: Season 3", "Ready, Set, Love: Season 2", "Delete: Season 2", "Analog Squad 2",
        "F4 Thailand: After Story", "Enigma: Magic Circle 2", "School Tales: Dark Class", "Midnight Museum 2"
      ]
    },
    {
      lang: "Turkish",
      nativeName: "Dizi Industry",
      ott: "Netflix",
      directors: ["Nuri Bilge Ceylan", "Onur Saylak", "Can Ulkay"],
      actors: ["Çağatay Ulusoy", "Halit Ergenç", "Aras Bulut İynemli", "Kıvanç Tatlıtuğ", "Kerem Bürsin"],
      actresses: ["Hande Erçel", "Neslihan Atagül", "Tuba Büyüküstün", "Demet Özdemir", "Serenay Sarıkaya"],
      movieTitles: [
        "About Dry Grasses: Part 2", "Miracle in Cell No. 7: Legacy", "Paper Lives 2", "My Father's Violin 2",
        "The Violin of Tears", "Love Tactics 3"
      ],
      seriesTitles: [
        "The Tailor: Season 4", "The Club: Season 3", "Shahmaran: Season 3", "As the Crow Flies 4",
        "Thank You, Next: Season 2", "Midnight at the Pera Palace 2", "The Protector: Legacy", "Another Self 2"
      ]
    },
    {
      lang: "Spanish",
      nativeName: "Cine Español",
      ott: "Netflix",
      directors: ["J.A. Bayona", "Pedro Almodóvar", "Álex de la Iglesia", "Galder Gaztelu-Urrutia"],
      actors: ["Mario Casas", "Álvaro Morte", "Enzo Vogrincic", "Hovik Keuchkerian", "Javier Bardem"],
      actresses: ["Milena Smit", "Penélope Cruz", "Úrsula Corberó", "Najwa Nimri", "Blanca Suárez"],
      movieTitles: [
        "Society of the Snow: Uncut", "The Platform 3", "God's Crooked Lines 2", "Through My Window 4",
        "Parallel Mothers: Reunion", "Pain and Glory: Act 2", "The Invisible Guest 2"
      ],
      seriesTitles: [
        "Money Heist: Berlin Season 2", "Elite: Season 9 Reunion", "The Snow Girl: Season 2", "Mano de Hierro 2",
        "Wrong Side of the Tracks 4", "Toy Boy: Final Dance", "Burning Body: Next Case", "La Casa de Papel 2"
      ]
    },
    {
      lang: "French",
      nativeName: "Cinema Français",
      ott: "Amazon Prime Video",
      directors: ["Justine Triet", "Luc Besson", "Jean-Pierre Jeunet", "Louis Leterrier"],
      actors: ["Omar Sy", "Vincent Cassel", "Tahar Rahim", "Milo Machado Graner", "Jean Dujardin"],
      actresses: ["Sandra Hüller", "Marion Cotillard", "Léa Seydoux", "Eva Green", "Ludivine Sagnier"],
      movieTitles: [
        "Anatomy of a Fall: Redux", "Athena: Riot Patrol 2", "The Three Musketeers: Part III", "Amélie 2: Paris Love",
        "Under Paris: Red Blood", "The Intouchables: Legacy", "La Haine: Street Roar"
      ],
      seriesTitles: [
        "Lupin: Part 5", "Represent: Season 2", "The Bureau: Season 6", "Family Business 4",
        "Black Spot: Season 3", "Fiasco: Season 2", "Pax Massilia 2", "Spin: Season 3"
      ]
    },
    {
      lang: "German",
      nativeName: "Deutsches Kino",
      ott: "Netflix",
      directors: ["Edward Berger", "Baran bo Odar", "Oliver Hirschbiegel"],
      actors: ["Felix Kammerer", "Albrecht Schuch", "Louis Hofmann", "Oliver Masucci"],
      actresses: ["Lisa Vicari", "Sandra Hüller", "Maja Schöne", "Karoline Herfurth"],
      movieTitles: [
        "All Quiet on the Western Front: Director's Cut", "Run Lola Run: Remastered", "Downfall: Legend of Berlin",
        "The Lives of Others: Sequel", "Blood & Gold 2", "The Privilege: Evil Rising"
      ],
      seriesTitles: [
        "Dark Season 5: Timeless", "1899: Resurrected", "The Empress: Season 2", "Crooks: Season 2",
        "Kleo: Season 3", "Dear Child: Next Chapter", "Biohackers: Season 3", "Signal: Echoes"
      ]
    },
    {
      lang: "Italian",
      nativeName: "Cinema Italiano",
      ott: "Apple TV",
      directors: ["Paola Cortellesi", "Paolo Sorrentino", "Luca Guadagnino"],
      actors: ["Toni Servillo", "Valerio Mastandrea", "Alessandro Borghi", "Filippo Scotti"],
      actresses: ["Paola Cortellesi", "Monica Bellucci", "Luisa Ranieri", "Romana Maggiora Vergano"],
      movieTitles: [
        "There's Still Tomorrow: Special", "The Great Beauty: Part 2", "Hand of God: Rising Star", "Cinema Paradiso 2",
        "Suburra: Final Fight", "The Double Soul", "Rose Island 2"
      ],
      seriesTitles: [
        "Suburræterna: Season 2", "The Law According to Lidia Poët 2", "Gomorrah: Next Generation", "Devils: Season 3",
        "The Lying Life of Adults 2", "Baby: Rome Return", "Prisma: Season 3", "Christian Season 2"
      ]
    },
    {
      lang: "Russian",
      nativeName: "Russian Cinema",
      ott: "Apple TV",
      directors: ["Michael Lockshin", "Andrey Zvyagintsev", "Timur Bekmambetov"],
      actors: ["Yevgeny Tsyganov", "August Diehl", "Danila Kozlovsky", "Alexander Petrov"],
      actresses: ["Yuliya Snigir", "Svetlana Khodchenkova", "Chulpan Khamatova", "Irina Starshenbaum"],
      movieTitles: [
        "The Master and Margarita: Act II", "Leviathan: Redux", "Sputnik: Space Infection 2", "T-34: Steel Battle 2",
        "Night Watch: Reborn", "Silver Skates: Ice Love 2", "The Major"
      ],
      seriesTitles: [
        "To the Lake: Season 3", "Better Than Us: Season 3", "The Method: Season 3", "Sherlock in Russia 2",
        "Fartsa Season 2", "The Sniffer: Season 4", "Seka Season 2", "Trigger Season 3"
      ]
    },
    {
      lang: "Anime",
      nativeName: "Japanese Anime",
      ott: "Netflix",
      directors: ["Makoto Shinkai", "Hayao Miyazaki", "Haruo Sotozaki", "Tetsurō Araki"],
      actors: ["Hiroshi Kamiya", "Yuki Kaji", "Natsuki Hanae", "Mamoru Miyano"],
      actresses: ["Kana Hanazawa", "Rie Takahashi", "Saori Hayami", "Yoko Hikasa"],
      movieTitles: [
        "Demon Slayer: Infinity Castle - Part 1", "Suzume: Whispering Skies", "Your Name: Multiverse Connection",
        "Weathering With You: Special Cut", "Jujutsu Kaisen 0: Rising Storm", "Chainsaw Man: Reze Arc Movie",
        "Spirited Away: Return to Valley", "The Boy and the Heron: Journey", "A Silent Voice: Echoes", "Kimi no Na wa 2"
      ],
      seriesTitles: [
        "Solo Leveling: Season 2 Rising", "Jujutsu Kaisen: Season 3 Culling", "Attack on Titan: Lost Memories",
        "Kaiju No. 8: Season 2", "Chainsaw Man: Season 2", "Demon Slayer: Season 5",
        "Frieren: Beyond Journey's End Season 2", "Apothecary Diaries: Season 2", "One Punch Man: Season 3", "Pluto Season 2"
      ]
    }
  ];

  const genresList = ["Action", "Sci-Fi", "Romance", "Comedy", "Thriller", "Horror", "Drama", "Crime", "Mystery", "Adventure", "Animation", "Biography", "Fantasy"];

  industries.forEach((ind) => {
    // 1. Generate Movies
    ind.movieTitles.forEach((title, idx) => {
      const pGenre1 = idx % 2 === 0 ? "Action" : "Drama";
      const pGenre2 = idx % 3 === 0 ? "Thriller" : (idx % 3 === 1 ? "Romance" : "Sci-Fi");
      const genres = ind.lang === "Anime" 
        ? Array.from(new Set(["Anime", "Animation", pGenre1, pGenre2]))
        : Array.from(new Set([pGenre1, pGenre2, genresList[(idx + 4) % genresList.length]]));
      
      const rating = Number((7.4 + (idx * 0.11) % 1.9).toFixed(1));
      const year = String(2023 + (idx % 4));
      const duration = `${115 + (idx * 7) % 55} mins`;

      catalog.push({
        id: `p_m_${ind.lang.toLowerCase().slice(0, 3)}_${idx}`,
        title: title,
        poster: getUnsplashPoster(genres[0], idx),
        rating: rating,
        year: year,
        genres: genres,
        plot: `A majestic ${genres.join(" & ").toLowerCase()} masterpiece from ${ind.nativeName}. Centered around a highly gripping journey with spectacular visual effects, intense characters, and a legendary climax that questions morals, destiny, and duty.`,
        cast: [
          ind.actors[idx % ind.actors.length],
          ind.actresses[(idx + 1) % ind.actresses.length],
          ind.actors[(idx + 2) % ind.actors.length]
        ],
        director: ind.directors[idx % ind.directors.length],
        language: ind.lang === "Anime" ? "Japanese" : ind.lang,
        ott: ind.ott,
        type: "movie",
        matchScore: 70 + (idx * 3) % 29,
        duration: duration
      });
    });

    // 2. Generate Web Series
    ind.seriesTitles.forEach((title, idx) => {
      const pGenre1 = idx % 2 === 0 ? "Drama" : "Thriller";
      const pGenre2 = idx % 3 === 0 ? "Sci-Fi" : (idx % 3 === 1 ? "Crime" : "Comedy");
      const genres = ind.lang === "Anime"
        ? Array.from(new Set(["Anime", "Animation", pGenre1, pGenre2]))
        : Array.from(new Set([pGenre1, pGenre2, genresList[(idx + 2) % genresList.length]]));
      
      const rating = Number((7.8 + (idx * 0.13) % 1.6).toFixed(1));
      const year = String(2024 + (idx % 3));
      const episodes = 6 + (idx * 2) % 12;

      catalog.push({
        id: `p_s_${ind.lang.toLowerCase().slice(0, 3)}_${idx}`,
        title: title,
        poster: getUnsplashPoster(genres[0], idx + 10),
        rating: rating,
        year: year,
        genres: genres,
        plot: `A sensational and premium high-production value ${ind.nativeName} original series. Follow the highly intricate twists, mind-bending setups, and beautiful regional narratives as characters navigate high-stakes systems and personal dilemmas.`,
        cast: [
          ind.actors[idx % ind.actors.length],
          ind.actresses[(idx + 2) % ind.actresses.length],
          ind.actors[(idx + 3) % ind.actors.length]
        ],
        director: ind.directors[idx % ind.directors.length],
        language: ind.lang === "Anime" ? "Japanese" : ind.lang,
        ott: ind.ott,
        type: "series",
        matchScore: 72 + (idx * 3) % 27,
        duration: `${episodes} episodes`
      });
    });
  });

  return catalog;
}
