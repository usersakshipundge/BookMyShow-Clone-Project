// ============================================================
//  BookMyShow Clone — Database (db.js)
//  In-memory store simulating a backend database
// ============================================================

const DB = {
  users: [
    {
      id: "u1",
      name: "Aarav Shah",
      email: "aarav@example.com",
      phone: "9876543210",
      password: "Test@123",
      bookings: [],
    },
    {
      id: "u2",
      name: "Priya Mehta",
      email: "priya@example.com",
      phone: "9123456789",
      password: "Test@456",
      bookings: [],
    },
  ],

  movies: [
    {
      id: "m1",
      title: "Kalki 2898 AD",
      genre: ["Action", "Sci-Fi", "Drama"],
      language: ["Hindi", "Telugu", "Tamil"],
      rating: 8.4,
      duration: "3h 1m",
      releaseDate: "2024-06-27",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/5/5e/Kalki_2898_AD_Official_Poster.jpg/220px-Kalki_2898_AD_Official_Poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/5/5e/Kalki_2898_AD_Official_Poster.jpg",
      description:
        "A mythological sci-fi epic set in the distant future, where Lord Kalki descends to vanquish evil. Starring Prabhas, Deepika Padukone, and Amitabh Bachchan.",
      cast: ["Prabhas", "Deepika Padukone", "Amitabh Bachchan", "Kamal Haasan"],
      director: "Nag Ashwin",
      price: { Gold: 350, Platinum: 500, Silver: 200 },
      shows: [
        { id: "s1", time: "10:00 AM", date: "2025-06-15", language: "Hindi", format: "IMAX", theater: "PVR IMAX Juhu, Mumbai" },
        { id: "s2", time: "01:30 PM", date: "2025-06-15", language: "Telugu", format: "4DX", theater: "INOX Nariman Point, Mumbai" },
        { id: "s3", time: "06:45 PM", date: "2025-06-15", language: "Tamil", format: "2D", theater: "Cinepolis Andheri, Mumbai" },
        { id: "s4", time: "09:30 PM", date: "2025-06-16", language: "Hindi", format: "IMAX", theater: "PVR IMAX Juhu, Mumbai" },
      ],
    },
    {
      id: "m2",
      title: "Stree 2",
      genre: ["Horror", "Comedy"],
      language: ["Hindi"],
      rating: 8.9,
      duration: "2h 22m",
      releaseDate: "2024-08-15",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/0/0d/Stree_2_film_poster.jpg/220px-Stree_2_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/0/0d/Stree_2_film_poster.jpg",
      description:
        "The horror-comedy sequel returns to Chanderi, where a new evil rises threatening the men of the town once again.",
      cast: ["Rajkummar Rao", "Shraddha Kapoor", "Pankaj Tripathi", "Aparshakti Khurana"],
      director: "Amar Kaushik",
      price: { Gold: 320, Platinum: 450, Silver: 180 },
      shows: [
        { id: "s5", time: "11:00 AM", date: "2025-06-15", language: "Hindi", format: "2D", theater: "Carnival Cinemas, Malad" },
        { id: "s6", time: "03:00 PM", date: "2025-06-15", language: "Hindi", format: "Dolby", theater: "PVR Phoenix Palladium" },
        { id: "s7", time: "07:30 PM", date: "2025-06-16", language: "Hindi", format: "2D", theater: "INOX R-City Mall" },
      ],
    },
    {
      id: "m3",
      title: "Pushpa 2: The Rule",
      genre: ["Action", "Drama", "Thriller"],
      language: ["Telugu", "Hindi", "Tamil"],
      rating: 8.7,
      duration: "3h 20m",
      releaseDate: "2024-12-05",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/3/30/Pushpa_2_The_Rule_poster.jpg/220px-Pushpa_2_The_Rule_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/3/30/Pushpa_2_The_Rule_poster.jpg",
      description:
        "Pushpa Raj expands his red sandalwood empire while facing a fierce rivalry with the police and a cunning antagonist.",
      cast: ["Allu Arjun", "Rashmika Mandanna", "Fahadh Faasil"],
      director: "Sukumar",
      price: { Gold: 380, Platinum: 550, Silver: 220 },
      shows: [
        { id: "s8", time: "10:30 AM", date: "2025-06-15", language: "Hindi", format: "IMAX", theater: "PVR IMAX Juhu, Mumbai" },
        { id: "s9", time: "02:00 PM", date: "2025-06-15", language: "Telugu", format: "2D", theater: "INOX Nariman Point, Mumbai" },
        { id: "s10", time: "08:00 PM", date: "2025-06-16", language: "Hindi", format: "4DX", theater: "Cinepolis Andheri, Mumbai" },
      ],
    },
    {
      id: "m4",
      title: "Animal",
      genre: ["Action", "Drama", "Crime"],
      language: ["Hindi"],
      rating: 7.8,
      duration: "3h 21m",
      releaseDate: "2023-12-01",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/1/16/Animal_2023_film_poster.jpg/220px-Animal_2023_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/1/16/Animal_2023_film_poster.jpg",
      description:
        "A son's obsessive love for his father drives him to unleash the animal within, in this visceral crime drama.",
      cast: ["Ranbir Kapoor", "Rashmika Mandanna", "Anil Kapoor", "Bobby Deol"],
      director: "Sandeep Reddy Vanga",
      price: { Gold: 310, Platinum: 430, Silver: 170 },
      shows: [
        { id: "s11", time: "12:00 PM", date: "2025-06-15", language: "Hindi", format: "Dolby", theater: "Carnival Cinemas, Malad" },
        { id: "s12", time: "05:15 PM", date: "2025-06-15", language: "Hindi", format: "2D", theater: "PVR Phoenix Palladium" },
        { id: "s13", time: "10:00 PM", date: "2025-06-16", language: "Hindi", format: "IMAX", theater: "PVR IMAX Juhu, Mumbai" },
      ],
    },
    {
      id: "m5",
      title: "Jawan",
      genre: ["Action", "Thriller", "Drama"],
      language: ["Hindi", "Tamil"],
      rating: 7.9,
      duration: "2h 49m",
      releaseDate: "2023-09-07",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/4/4f/Jawan_film_poster.jpg/220px-Jawan_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/4/4f/Jawan_film_poster.jpg",
      description:
        "A man is driven by a personal vendetta to rectify the wrongs in society while keeping a promise made years ago.",
      cast: ["Shah Rukh Khan", "Nayanthara", "Vijay Sethupathi", "Deepika Padukone"],
      director: "Atlee",
      price: { Gold: 300, Platinum: 420, Silver: 160 },
      shows: [
        { id: "s14", time: "11:30 AM", date: "2025-06-15", language: "Hindi", format: "2D", theater: "INOX R-City Mall" },
        { id: "s15", time: "04:30 PM", date: "2025-06-16", language: "Tamil", format: "Dolby", theater: "INOX Nariman Point, Mumbai" },
      ],
    },
    {
      id: "m6",
      title: "Dunki",
      genre: ["Comedy", "Drama"],
      language: ["Hindi", "Punjabi"],
      rating: 7.1,
      duration: "2h 37m",
      releaseDate: "2023-12-21",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/e/e0/Dunki_film_poster.jpg/220px-Dunki_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/e/e0/Dunki_film_poster.jpg",
      description:
        "A heartwarming tale of four friends who go to extraordinary lengths to fulfill their dream of moving abroad.",
      cast: ["Shah Rukh Khan", "Taapsee Pannu", "Boman Irani"],
      director: "Rajkumar Hirani",
      price: { Gold: 290, Platinum: 410, Silver: 150 },
      shows: [
        { id: "s16", time: "01:00 PM", date: "2025-06-15", language: "Hindi", format: "2D", theater: "Cinepolis Andheri, Mumbai" },
        { id: "s17", time: "06:00 PM", date: "2025-06-16", language: "Punjabi", format: "2D", theater: "Carnival Cinemas, Malad" },
      ],
    },
    {
      id: "m7",
      title: "Adipurush",
      genre: ["Mythology", "Action", "Drama"],
      language: ["Hindi", "Telugu", "Tamil"],
      rating: 4.2,
      duration: "2h 39m",
      releaseDate: "2023-06-16",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/c/c7/Adipurush_film_poster.jpg/220px-Adipurush_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/c/c7/Adipurush_film_poster.jpg",
      description:
        "A cinematic retelling of the Ramayana — the story of Lord Ram's victory over the demon king Ravana.",
      cast: ["Prabhas", "Kriti Sanon", "Saif Ali Khan"],
      director: "Om Raut",
      price: { Gold: 250, Platinum: 350, Silver: 130 },
      shows: [
        { id: "s18", time: "02:30 PM", date: "2025-06-15", language: "Hindi", format: "3D", theater: "PVR Phoenix Palladium" },
      ],
    },
    {
      id: "m8",
      title: "Rocky Aur Rani Kii Prem Kahaani",
      genre: ["Romance", "Drama", "Comedy"],
      language: ["Hindi"],
      rating: 7.3,
      duration: "2h 48m",
      releaseDate: "2023-07-28",
      poster:
        "https://upload.wikimedia.org/wikipedia/en/thumb/4/49/Rocky_Aur_Rani_Kii_Prem_Kahaani_film_poster.jpg/220px-Rocky_Aur_Rani_Kii_Prem_Kahaani_film_poster.jpg",
      banner:
        "https://upload.wikimedia.org/wikipedia/en/4/49/Rocky_Aur_Rani_Kii_Prem_Kahaani_film_poster.jpg",
      description:
        "A love story of two individuals from contrasting families who learn to embrace each other's worlds.",
      cast: ["Ranveer Singh", "Alia Bhatt", "Dharmendra", "Jaya Bachchan"],
      director: "Karan Johar",
      price: { Gold: 280, Platinum: 390, Silver: 140 },
      shows: [
        { id: "s19", time: "05:00 PM", date: "2025-06-15", language: "Hindi", format: "2D", theater: "INOX R-City Mall" },
        { id: "s20", time: "08:30 PM", date: "2025-06-16", language: "Hindi", format: "Dolby", theater: "Carnival Cinemas, Malad" },
      ],
    },
  ],

  bookings: [],

  // Seat layout template (10 rows × 12 cols)
  generateSeats() {
    const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
    const cols = 12;
    const bookedSeats = [];
    // Randomly pre-book ~25% seats
    rows.forEach((r) => {
      for (let c = 1; c <= cols; c++) {
        if (Math.random() < 0.25) bookedSeats.push(`${r}${c}`);
      }
    });
    return { rows, cols, bookedSeats };
  },
};

export default DB;
