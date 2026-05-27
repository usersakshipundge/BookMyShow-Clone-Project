// ============================================================
//  BookMyShow Clone — getData.js
//  All read / query operations against DB
// ============================================================

import DB from "./db.js";

// ─── Movies ────────────────────────────────────────────────

/** Return all movies */
export function getAllMovies() {
  return [...DB.movies];
}

/** Return a single movie by id */
export function getMovieById(id) {
  return DB.movies.find((m) => m.id === id) || null;
}

/**
 * Search & filter movies
 * @param {Object} filters  { query, genre, language, sortBy }
 */
export function searchMovies({ query = "", genre = "", language = "", sortBy = "rating" } = {}) {
  let results = [...DB.movies];

  if (query.trim()) {
    const q = query.toLowerCase();
    results = results.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.cast.some((c) => c.toLowerCase().includes(q)) ||
        m.director.toLowerCase().includes(q)
    );
  }

  if (genre) {
    results = results.filter((m) => m.genre.includes(genre));
  }

  if (language) {
    results = results.filter((m) => m.language.includes(language));
  }

  // Sorting
  if (sortBy === "rating") {
    results.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "release_date") {
    results.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  } else if (sortBy === "title") {
    results.sort((a, b) => a.title.localeCompare(b.title));
  }

  return results;
}

/** Get all distinct genres */
export function getGenres() {
  const set = new Set();
  DB.movies.forEach((m) => m.genre.forEach((g) => set.add(g)));
  return [...set].sort();
}

/** Get all distinct languages */
export function getLanguages() {
  const set = new Set();
  DB.movies.forEach((m) => m.language.forEach((l) => set.add(l)));
  return [...set].sort();
}

// ─── Shows ─────────────────────────────────────────────────

/** Get shows for a specific movie */
export function getShowsByMovie(movieId) {
  const movie = getMovieById(movieId);
  return movie ? [...movie.shows] : [];
}

/** Get seat data for a specific show (generate fresh each time for demo) */
export function getSeatLayout(showId) {
  return DB.generateSeats();
}

// ─── Users ─────────────────────────────────────────────────

/** Find user by email */
export function getUserByEmail(email) {
  return DB.users.find((u) => u.email === email) || null;
}

/** Authenticate user */
export function authenticateUser(email, password) {
  const user = getUserByEmail(email);
  if (!user) return { success: false, message: "User not found" };
  if (user.password !== password) return { success: false, message: "Incorrect password" };
  // Return user without password
  const { password: _, ...safe } = user;
  return { success: true, user: safe };
}

// ─── Bookings ──────────────────────────────────────────────

/** Get all bookings for a user */
export function getUserBookings(userId) {
  return DB.bookings.filter((b) => b.userId === userId);
}

/** Get single booking by id */
export function getBookingById(id) {
  return DB.bookings.find((b) => b.id === id) || null;
}
