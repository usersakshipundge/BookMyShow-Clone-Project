// ============================================================
//  BookMyShow Clone — postData.js
//  All write / mutation operations against DB
// ============================================================

import DB from "./db.js";
import { getUserByEmail } from "./getData.js";

// ─── User Management ───────────────────────────────────────

/**
 * Register a new user
 * Returns { success, user | message }
 */
export function registerUser({ name, email, phone, password }) {
  // Check duplicate
  if (getUserByEmail(email)) {
    return { success: false, message: "Email already registered." };
  }

  const id = "u" + (DB.users.length + 1 + Date.now()).toString().slice(-6);
  const newUser = { id, name, email, phone, password, bookings: [] };
  DB.users.push(newUser);

  const { password: _, ...safe } = newUser;
  return { success: true, user: safe };
}

/**
 * Update user profile
 */
export function updateUser(userId, updates) {
  const idx = DB.users.findIndex((u) => u.id === userId);
  if (idx === -1) return { success: false, message: "User not found." };
  DB.users[idx] = { ...DB.users[idx], ...updates };
  const { password: _, ...safe } = DB.users[idx];
  return { success: true, user: safe };
}

// ─── Bookings ──────────────────────────────────────────────

/**
 * Create a booking
 * @param {Object} payload { userId, movieId, showId, seats, category, totalAmount, contact }
 */
export function createBooking({ userId, movieId, showId, seats, category, totalAmount, contact }) {
  const id = "BMS" + Date.now().toString().slice(-8).toUpperCase();

  const movie = DB.movies.find((m) => m.id === movieId);
  const show = movie?.shows.find((s) => s.id === showId);

  if (!movie || !show) return { success: false, message: "Movie or show not found." };

  const booking = {
    id,
    userId,
    movieId,
    movieTitle: movie.title,
    poster: movie.poster,
    showId,
    showTime: show.time,
    showDate: show.date,
    language: show.language,
    format: show.format,
    theater: show.theater,
    seats,
    category,
    totalAmount,
    contact,
    bookedAt: new Date().toISOString(),
    status: "CONFIRMED",
  };

  DB.bookings.push(booking);

  // Link to user
  const userIdx = DB.users.findIndex((u) => u.id === userId);
  if (userIdx !== -1) DB.users[userIdx].bookings.push(id);

  return { success: true, booking };
}

/**
 * Cancel a booking
 */
export function cancelBooking(bookingId, userId) {
  const idx = DB.bookings.findIndex((b) => b.id === bookingId && b.userId === userId);
  if (idx === -1) return { success: false, message: "Booking not found." };
  DB.bookings[idx].status = "CANCELLED";
  return { success: true, booking: DB.bookings[idx] };
}
