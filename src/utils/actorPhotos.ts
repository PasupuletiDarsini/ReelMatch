// Real high quality actor photo lookup table with fallback avatar handling

const ACTOR_PHOTO_MAP: Record<string, string> = {
  // Spirit / Kalki / Telugu stars
  "Prabhas": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Prabhas_at_Saaho_press_meet.jpg/440px-Prabhas_at_Saaho_press_meet.jpg",
  "Trisha Krishnan": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Trisha_at_Kodi_Audio_Launch.jpg/440px-Trisha_at_Kodi_Audio_Launch.jpg",
  "Saif Ali Khan": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Saif_Ali_Khan_in_2020.jpg/440px-Saif_Ali_Khan_in_2020.jpg",
  "Deepika Padukone": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Deepika_Padukone_Cannes_2018.jpg/440px-Deepika_Padukone_Cannes_2018.jpg",
  "Kamal Haasan": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Kamal_Haasan_at_Vikram_press_meet.jpg/440px-Kamal_Haasan_at_Vikram_press_meet.jpg",
  "Amitabh Bachchan": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Amitabh_Bachchan_photoshoot.jpg/440px-Amitabh_Bachchan_photoshoot.jpg",
  "Nidhhi Agerwal": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Nidhhi_Agerwal_2019.jpg/440px-Nidhhi_Agerwal_2019.jpg",
  "Malavika Mohanan": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Malavika_Mohanan_in_2021.jpg/440px-Malavika_Mohanan_in_2021.jpg",
  "Sanjay Dutt": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Sanjay_Dutt_2019.jpg/440px-Sanjay_Dutt_2019.jpg",

  // Tamil stars
  "Rajinikanth": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Rajinikanth_in_2023.jpg/440px-Rajinikanth_in_2023.jpg",
  "Shruti Haasan": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Shruti_Haasan_2018.jpg/440px-Shruti_Haasan_2018.jpg",
  "Nagarjuna": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Nagarjuna_Akkineni.jpg/440px-Nagarjuna_Akkineni.jpg",

  // War 2 & Hindi stars
  "Hrithik Roshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Hrithik_Roshan_2019.jpg/440px-Hrithik_Roshan_2019.jpg",
  "Kiara Advani": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Kiara_Advani_2022.jpg/440px-Kiara_Advani_2022.jpg",
  "N. T. Rama Rao Jr.": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/NTR_Jr_in_2021.jpg/440px-NTR_Jr_in_2021.jpg",

  // The Batman Part II
  "Robert Pattinson": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Robert_Pattinson_Dior_2023.jpg/440px-Robert_Pattinson_Dior_2023.jpg",
  "Zoë Kravitz": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Zoe_Kravitz_2019_by_Glenn_Francis.jpg/440px-Zoe_Kravitz_2019_by_Glenn_Francis.jpg",
  "Colin Farrell": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Colin_Farrell_2019_by_Glenn_Francis.jpg/440px-Colin_Farrell_2019_by_Glenn_Francis.jpg",

  // Avengers Doomsday
  "Pedro Pascal": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Pedro_Pascal_by_Gage_Skidmore.jpg/440px-Pedro_Pascal_by_Gage_Skidmore.jpg",
  "Vanessa Kirby": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Vanessa_Kirby_2019.jpg/440px-Vanessa_Kirby_2019.jpg",
  "Robert Downey Jr.": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Robert_Downey_Jr_2014_Comic_Con_%28cropped%29.jpg/440px-Robert_Downey_Jr_2014_Comic_Con_%28cropped%29.jpg",
  "Tom Holland": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Tom_Holland_by_Gage_Skidmore.jpg/440px-Tom_Holland_by_Gage_Skidmore.jpg",

  // Animation / Toy Story / Spider-Man
  "Tom Hanks": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Tom_Hanks_2019.jpg/440px-Tom_Hanks_2019.jpg",
  "Joan Cusack": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Joan_Cusack_2011.jpg/440px-Joan_Cusack_2011.jpg",
  "Tim Allen": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Tim_Allen_2012.jpg/440px-Tim_Allen_2012.jpg",
  "Shameik Moore": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Shameik_Moore_2018.jpg/440px-Shameik_Moore_2018.jpg",
  "Hailee Steinfeld": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Hailee_Steinfeld_2019.jpg/440px-Hailee_Steinfeld_2019.jpg",
  "Jason Schwartzman": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Jason_Schwartzman_2014.jpg/440px-Jason_Schwartzman_2014.jpg"
};

export function getActorPhoto(actorName: string, customPhoto?: string): string {
  if (customPhoto && customPhoto.startsWith("http")) {
    return customPhoto;
  }
  
  const cleanName = actorName.trim();
  if (ACTOR_PHOTO_MAP[cleanName]) {
    return ACTOR_PHOTO_MAP[cleanName];
  }

  // Fallback to stylized high resolution headshot placeholder with initial badges
  const encodedName = encodeURIComponent(cleanName);
  return `https://ui-avatars.com/api/?name=${encodedName}&background=1e293b&color=38bdf8&bold=true&size=200`;
}
