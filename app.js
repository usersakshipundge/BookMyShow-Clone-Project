// ============================================================
//  BookMyShow Clone — app.js
//  Main application controller
// ============================================================

import DB from "./db.js";
import Context from "./context.js";
import {
  getAllMovies,
  getMovieById,
  searchMovies,
  getGenres,
  getLanguages,
  getSeatLayout,
  getUserBookings,
} from "./getData.js";
import { createBooking } from "./postData.js";
import {
  validateRegistration,
  validateLogin,
  validateBookingContact,
  showFieldError,
  clearFormErrors,
  attachLiveValidation,
  Validators,
} from "./validation.js";

// ─── State ─────────────────────────────────────────────────
let currentMovieId = null;
let currentShowId = null;
let selectedSeats = [];
let seatLayout = null;
let currentCategory = "Platinum";
let promoApplied = false;
let heroInterval = null;
let heroIdx = 0;
const HERO_MOVIES = ["m1", "m2", "m3"];

// ─── Init ──────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  Context.restoreSession();
  syncAuthUI();
  populateFilters();
  renderMovies(getAllMovies());
  startHeroSlider();
  bindEvents();
  Context.subscribe(syncAuthUI);
});

// ─── DOM Helpers ───────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const show = (id) => $(id)?.classList.remove("hidden");
const hide = (id) => $(id)?.classList.add("hidden");
const toggle = (id) => $(id)?.classList.toggle("hidden");

function toast(msg, type = "error") {
  const container = $("toastContainer");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("toast-out");
    el.addEventListener("animationend", () => el.remove());
  }, 3500);
}

// ─── Auth UI Sync ──────────────────────────────────────────
function syncAuthUI() {
  const state = Context.getState();
  if (state.isAuthenticated && state.currentUser) {
    hide("authToggleBtn");
    show("userAvatarWrap");
    const initials = state.currentUser.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    $("userInitials").textContent = initials;
    $("dropdownName").textContent = state.currentUser.name;
  } else {
    show("authToggleBtn");
    hide("userAvatarWrap");
    hide("avatarDropdown");
  }
}

// ─── Filters ───────────────────────────────────────────────
function populateFilters() {
  const genreEl = $("filterGenre");
  const langEl = $("filterLang");

  getGenres().forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    genreEl.appendChild(opt);
  });

  getLanguages().forEach((l) => {
    const opt = document.createElement("option");
    opt.value = l;
    opt.textContent = l;
    langEl.appendChild(opt);
  });
}

function getFilterValues() {
  return {
    query: $("globalSearch").value,
    genre: $("filterGenre").value,
    language: $("filterLang").value,
    sortBy: $("filterSort").value,
  };
}

function applyFilters() {
  const movies = searchMovies(getFilterValues());
  renderMovies(movies);
}

// ─── Movies Grid ───────────────────────────────────────────
function renderMovies(movies) {
  const grid = $("moviesGrid");
  const count = $("movieCount");
  grid.innerHTML = "";
  count.textContent = `${movies.length} movie${movies.length !== 1 ? "s" : ""}`;

  if (movies.length === 0) {
    grid.innerHTML = `<div class="no-results"><h3>No movies found</h3><p>Try adjusting your filters or search term.</p></div>`;
    return;
  }

  movies.forEach((movie, i) => {
    const card = document.createElement("div");
    card.className = "movie-card";
    card.style.animationDelay = `${i * 0.05}s`;
    card.innerHTML = `
      <div class="card-poster">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy"
             onerror="this.src='https://via.placeholder.com/200x300/18181f/E42B4C?text=${encodeURIComponent(movie.title)}'" />
        <div class="card-rating">⭐ ${movie.rating}</div>
        <div class="card-lang-badge">${movie.language[0]}</div>
        <div class="card-overlay">
          <button class="card-overlay-btn">Book Tickets</button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-title">${movie.title}</div>
        <div class="card-genres">${movie.genre.join(" • ")}</div>
      </div>
    `;
    card.addEventListener("click", () => openMovieDetail(movie.id));
    grid.appendChild(card);
  });
}

// ─── Hero Slider ───────────────────────────────────────────
function startHeroSlider() {
  updateHero(HERO_MOVIES[heroIdx]);
  heroInterval = setInterval(() => {
    heroIdx = (heroIdx + 1) % HERO_MOVIES.length;
    updateHero(HERO_MOVIES[heroIdx]);
    document.querySelectorAll(".dot").forEach((d, i) => {
      d.classList.toggle("active", i === heroIdx);
    });
  }, 5000);
}

function updateHero(movieId) {
  const m = getMovieById(movieId);
  if (!m) return;
  $("heroTitle").textContent = m.title;
  $("heroMeta").textContent = `${m.genre.join(" • ")} • ${m.duration} • ⭐ ${m.rating}`;
  $("heroDesc").textContent = m.description;
  $("heroBtnBook").dataset.id = m.id;
  const bg = document.querySelector(".hero-bg");
  bg.style.backgroundImage = `linear-gradient(135deg, #1a0a1e 0%, #0a0814 50%, #0f1520 100%)`;
}

// ─── Movie Detail Modal ────────────────────────────────────
function openMovieDetail(movieId) {
  currentMovieId = movieId;
  currentShowId = null;
  const movie = getMovieById(movieId);
  if (!movie) return;

  $("detailBanner").src = movie.banner || movie.poster;
  $("detailBanner").onerror = function () { this.src = movie.poster; };
  $("detailTitle").textContent = movie.title;
  $("detailRating").textContent = `⭐ ${movie.rating}`;
  $("detailDuration").textContent = movie.duration;
  $("detailRelease").textContent = new Date(movie.releaseDate).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  $("detailDesc").textContent = movie.description;
  $("detailCast").textContent = movie.cast.join(", ");
  $("detailDirector").textContent = movie.director;
  $("detailLanguages").textContent = movie.language.join(", ");

  // Genres
  $("detailGenres").innerHTML = movie.genre
    .map((g) => `<span class="genre-pill">${g}</span>`)
    .join("");

  // Shows
  renderShows(movie);

  show("movieDetailOverlay");
  document.body.style.overflow = "hidden";
}

function renderShows(movie) {
  const list = $("showsList");
  list.innerHTML = "";
  movie.shows.forEach((show) => {
    const el = document.createElement("div");
    el.className = "show-item";
    el.dataset.showId = show.id;
    el.innerHTML = `
      <div>
        <div class="show-time">${show.time}</div>
        <div class="show-date">${formatDate(show.date)}</div>
      </div>
      <div class="show-theater">${show.theater}</div>
      <div class="show-badges">
        <span class="badge badge-format">${show.format}</span>
        <span class="badge badge-lang">${show.language}</span>
      </div>
    `;
    el.addEventListener("click", () => {
      document.querySelectorAll(".show-item").forEach((s) => s.classList.remove("selected"));
      el.classList.add("selected");
      currentShowId = show.id;
    });
    list.appendChild(el);
  });
}

function closeMovieDetail() {
  hide("movieDetailOverlay");
  document.body.style.overflow = "";
  currentShowId = null;
}

// ─── Seat Selection ────────────────────────────────────────
function openSeatSelection() {
  if (!currentMovieId) return;

  const movie = getMovieById(currentMovieId);
  const show = currentShowId ? movie.shows.find((s) => s.id === currentShowId) : movie.shows[0];
  if (!show) { toast("Please select a show first."); return; }
  currentShowId = show.id;

  $("seatMovieTitle").textContent = movie.title;
  $("seatShowInfo").textContent = `${formatDate(show.date)} • ${show.time} • ${show.theater} • ${show.format}`;

  seatLayout = getSeatLayout(show.id);
  selectedSeats = [];
  currentCategory = "Platinum";

  updateCategoryUI(movie);
  renderSeatGrid(seatLayout);

  show("seatOverlay");
  hide("movieDetailOverlay");
}

function updateCategoryUI(movie) {
  const price = movie?.price[currentCategory] || 0;
  $("seatPriceLabel").textContent = `₹${price} per seat`;
  document.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === currentCategory);
  });
}

function renderSeatGrid(layout) {
  const grid = $("seatGrid");
  const labels = $("seatRowLabels");
  grid.innerHTML = "";
  labels.innerHTML = "";

  layout.rows.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "seat-row";

    const label = document.createElement("div");
    label.className = "row-label";
    label.textContent = row;
    labels.appendChild(label);

    for (let col = 1; col <= layout.cols; col++) {
      const seatId = `${row}${col}`;
      const seat = document.createElement("button");
      seat.className = "seat";
      seat.textContent = col;
      seat.dataset.seat = seatId;

      if (layout.bookedSeats.includes(seatId)) {
        seat.classList.add("booked");
        seat.disabled = true;
      }

      // Aisle after col 6
      if (col === 6) seat.classList.add("aisle");

      seat.addEventListener("click", () => toggleSeat(seat, seatId));
      rowEl.appendChild(seat);
    }

    grid.appendChild(rowEl);
  });

  updateSeatSummary();
}

function toggleSeat(el, seatId) {
  if (el.classList.contains("booked")) return;

  if (el.classList.contains("selected")) {
    el.classList.remove("selected");
    selectedSeats = selectedSeats.filter((s) => s !== seatId);
  } else {
    if (selectedSeats.length >= 10) {
      toast("Maximum 10 seats allowed per booking.");
      return;
    }
    el.classList.add("selected");
    selectedSeats.push(seatId);
  }

  updateSeatSummary();
}

function updateSeatSummary() {
  const movie = getMovieById(currentMovieId);
  const price = movie?.price[currentCategory] || 0;
  const total = selectedSeats.length * price;

  $("selectedSeatsDisplay").textContent = selectedSeats.length ? selectedSeats.join(", ") : "None";
  $("totalPriceDisplay").textContent = `₹${total}`;
  $("proceedToPayBtn").disabled = selectedSeats.length === 0;
}

function closeSeatModal() {
  hide("seatOverlay");
  document.body.style.overflow = "";
}

// ─── Booking Form ──────────────────────────────────────────
function openBookingForm() {
  if (selectedSeats.length === 0) { toast("Please select at least one seat."); return; }

  const state = Context.getState();
  if (!state.isAuthenticated) {
    toast("Please sign in to continue booking.", "info");
    hide("seatOverlay");
    show("authOverlay");
    return;
  }

  const movie = getMovieById(currentMovieId);
  const show = movie.shows.find((s) => s.id === currentShowId);
  const price = movie.price[currentCategory];
  const total = selectedSeats.length * price;

  // Pre-fill user details
  const user = state.currentUser;
  $("bkName").value = user.name || "";
  $("bkEmail").value = user.email || "";
  $("bkPhone").value = user.phone || "";

  // Build summary card
  $("bookingSummaryCard").innerHTML = `
    <img class="bsc-poster" src="${movie.poster}" alt="${movie.title}"
         onerror="this.src='https://via.placeholder.com/56x84/18181f/E42B4C?text=BMS'" />
    <div class="bsc-details">
      <div class="bsc-title">${movie.title}</div>
      <div class="bsc-meta">
        ${formatDate(show.date)} • ${show.time}<br/>
        ${show.theater}<br/>
        ${show.format} • ${currentCategory}
      </div>
      <div class="bsc-seats">
        ${selectedSeats.map((s) => `<span class="seat-chip">${s}</span>`).join("")}
      </div>
    </div>
  `;

  promoApplied = false;
  $("promoCode").value = "";
  $("promoMsg").textContent = "";
  $("promoMsg").className = "promo-msg";
  $("discountRow").classList.add("hidden");
  $("subtotalDisplay").textContent = `₹${total}`;
  $("finalAmountDisplay").textContent = `₹${total}`;

  Context.setCart({ movieId: currentMovieId, showId: currentShowId, seats: selectedSeats, category: currentCategory, price, total });

  hide("seatOverlay");
  show("bookingFormOverlay");
}

function closeBookingForm() {
  hide("bookingFormOverlay");
  document.body.style.overflow = "";
}

// ─── Booking Confirmation ──────────────────────────────────
function confirmBooking(e) {
  e.preventDefault();
  clearFormErrors($("bookingForm"));

  const name = $("bkName").value.trim();
  const email = $("bkEmail").value.trim();
  const phone = $("bkPhone").value.trim();
  const { valid, errors } = validateBookingContact({ name, email, phone });

  if (!valid) {
    if (errors.name) showFieldError($("bkName"), errors.name);
    if (errors.email) showFieldError($("bkEmail"), errors.email);
    if (errors.phone) showFieldError($("bkPhone"), errors.phone);
    return;
  }

  const state = Context.getState();
  const cart = state.cart;
  const movie = getMovieById(cart.movieId);
  const show = movie.shows.find((s) => s.id === cart.showId);
  const finalTotal = promoApplied ? Math.round(cart.total * 0.8) : cart.total;

  const result = createBooking({
    userId: state.currentUser.id,
    movieId: cart.movieId,
    showId: cart.showId,
    seats: cart.seats,
    category: cart.category,
    totalAmount: finalTotal,
    contact: { name, email, phone },
  });

  if (!result.success) {
    toast(result.message);
    return;
  }

  Context.clearCart();
  hide("bookingFormOverlay");
  showConfirmation(result.booking);
}

function showConfirmation(booking) {
  $("ticketCard").innerHTML = `
    <div class="ticket-id">🎟 ${booking.id}</div>
    <div class="ticket-row"><span>Movie</span><span>${booking.movieTitle}</span></div>
    <div class="ticket-row"><span>Date & Time</span><span>${formatDate(booking.showDate)} • ${booking.showTime}</span></div>
    <div class="ticket-row"><span>Theater</span><span>${booking.theater}</span></div>
    <div class="ticket-row"><span>Seats</span><span>${booking.seats.join(", ")}</span></div>
    <div class="ticket-row"><span>Category</span><span>${booking.category}</span></div>
    <div class="ticket-row"><span>Amount Paid</span><span>₹${booking.totalAmount}</span></div>
  `;
  show("confirmationOverlay");
  document.body.style.overflow = "hidden";
  toast("Booking confirmed! 🎉", "success");
}

// ─── My Bookings ───────────────────────────────────────────
function openMyBookings() {
  const state = Context.getState();
  if (!state.isAuthenticated) { show("authOverlay"); return; }

  const bookings = getUserBookings(state.currentUser.id);
  const list = $("myBookingsList");
  list.innerHTML = "";

  if (bookings.length === 0) {
    list.innerHTML = `<div class="no-bookings"><p>No bookings yet.</p><p>Book your first ticket!</p></div>`;
  } else {
    bookings.forEach((b) => {
      const el = document.createElement("div");
      el.className = "booking-item";
      el.innerHTML = `
        <img class="booking-item-poster" src="${b.poster}" alt="${b.movieTitle}"
             onerror="this.src='https://via.placeholder.com/52x78/18181f/E42B4C?text=BMS'" />
        <div class="booking-item-details">
          <div class="booking-item-title">${b.movieTitle}</div>
          <div class="booking-item-meta">
            📅 ${formatDate(b.showDate)} • ${b.showTime}<br/>
            🏛 ${b.theater}<br/>
            🎭 ${b.format} • ${b.language}<br/>
            💺 ${b.seats.join(", ")} (${b.category})<br/>
            💳 ₹${b.totalAmount}
          </div>
          <span class="booking-status status-${b.status.toLowerCase()}">${b.status}</span>
        </div>
      `;
      list.appendChild(el);
    });
  }

  hide("avatarDropdown");
  show("myBookingsOverlay");
}

// ─── Auth Modals ───────────────────────────────────────────
function openAuth() {
  show("authOverlay");
  document.body.style.overflow = "hidden";
}

function closeAuth() {
  hide("authOverlay");
  document.body.style.overflow = "";
  clearFormErrors($("loginForm"));
  clearFormErrors($("registerForm"));
}

function switchToLogin() {
  $("loginForm").classList.remove("hidden");
  $("registerForm").classList.add("hidden");
  $("tabLogin").classList.add("active");
  $("tabRegister").classList.remove("active");
}

function switchToRegister() {
  $("registerForm").classList.remove("hidden");
  $("loginForm").classList.add("hidden");
  $("tabRegister").classList.add("active");
  $("tabLogin").classList.remove("active");
}

function handleLogin(e) {
  e.preventDefault();
  clearFormErrors($("loginForm"));
  hide("loginError");

  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;
  const { valid, errors } = validateLogin({ email, password });

  if (!valid) {
    if (errors.email) showFieldError($("loginEmail"), errors.email);
    if (errors.password) showFieldError($("loginPassword"), errors.password);
    return;
  }

  const result = Context.login(email, password);
  if (!result.success) {
    const errEl = $("loginError");
    errEl.textContent = result.message;
    errEl.classList.remove("hidden");
  } else {
    closeAuth();
    toast(`Welcome back, ${result.user.name.split(" ")[0]}! 👋`, "success");
  }
}

function handleRegister(e) {
  e.preventDefault();
  clearFormErrors($("registerForm"));
  hide("registerError");

  const name = $("regName").value.trim();
  const email = $("regEmail").value.trim();
  const phone = $("regPhone").value.trim();
  const password = $("regPassword").value;
  const confirmPassword = $("regConfirm").value;

  const { valid, errors } = validateRegistration({ name, email, phone, password, confirmPassword });

  if (!valid) {
    if (errors.name) showFieldError($("regName"), errors.name);
    if (errors.email) showFieldError($("regEmail"), errors.email);
    if (errors.phone) showFieldError($("regPhone"), errors.phone);
    if (errors.password) showFieldError($("regPassword"), errors.password);
    if (errors.confirmPassword) showFieldError($("regConfirm"), errors.confirmPassword);
    return;
  }

  const result = Context.register({ name, email, phone, password });
  if (!result.success) {
    const errEl = $("registerError");
    errEl.textContent = result.message;
    errEl.classList.remove("hidden");
  } else {
    closeAuth();
    toast(`Account created! Welcome, ${result.user.name.split(" ")[0]}! 🎉`, "success");
  }
}

// Password strength meter
function updatePasswordStrength(value) {
  const fill = $("strengthFill");
  const label = $("strengthLabel");
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const levels = [
    { pct: 0, color: "transparent", text: "" },
    { pct: 25, color: "#ff4444", text: "Weak" },
    { pct: 50, color: "#ff8800", text: "Fair" },
    { pct: 75, color: "#f5a623", text: "Good" },
    { pct: 100, color: "#4caf50", text: "Strong" },
  ];

  const l = levels[score];
  fill.style.width = l.pct + "%";
  fill.style.background = l.color;
  label.textContent = l.text;
  label.style.color = l.color;
}

// ─── Promo Code ────────────────────────────────────────────
function applyPromoCode() {
  const code = $("promoCode").value.trim().toUpperCase();
  const cart = Context.getState().cart;
  if (!cart) return;

  const msg = $("promoMsg");

  if (code === "BMS20") {
    promoApplied = true;
    const discount = Math.round(cart.total * 0.2);
    const finalTotal = cart.total - discount;
    $("discountRow").classList.remove("hidden");
    $("discountDisplay").textContent = `-₹${discount}`;
    $("finalAmountDisplay").textContent = `₹${finalTotal}`;
    msg.textContent = "✓ 20% discount applied!";
    msg.className = "promo-msg success";
  } else {
    promoApplied = false;
    $("discountRow").classList.add("hidden");
    $("finalAmountDisplay").textContent = `₹${cart.total}`;
    msg.textContent = "Invalid promo code.";
    msg.className = "promo-msg error";
  }
}

// ─── Utilities ─────────────────────────────────────────────
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ─── Event Bindings ────────────────────────────────────────
function bindEvents() {
  // Navbar
  $("authToggleBtn").addEventListener("click", openAuth);
  $("userAvatarBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggle("avatarDropdown");
  });
  $("ddMyBookings")?.addEventListener("click", openMyBookings);
  $("ddLogout")?.addEventListener("click", () => {
    Context.logout();
    hide("avatarDropdown");
    toast("Logged out successfully.", "info");
  });
  document.addEventListener("click", (e) => {
    if (!$("userAvatarWrap")?.contains(e.target)) hide("avatarDropdown");
  });

  // Hero
  $("heroBtnBook").addEventListener("click", (e) => {
    currentMovieId = e.currentTarget.dataset.id;
    currentShowId = null;
    openMovieDetail(currentMovieId);
  });
  document.querySelectorAll(".dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      heroIdx = parseInt(dot.dataset.idx);
      clearInterval(heroInterval);
      updateHero(HERO_MOVIES[heroIdx]);
      document.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === heroIdx));
      heroInterval = setInterval(() => {
        heroIdx = (heroIdx + 1) % HERO_MOVIES.length;
        updateHero(HERO_MOVIES[heroIdx]);
        document.querySelectorAll(".dot").forEach((d, i) => d.classList.toggle("active", i === heroIdx));
      }, 5000);
    });
  });

  // Search & Filters
  let searchTimeout;
  $("globalSearch").addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(applyFilters, 300);
  });
  $("searchClearBtn").addEventListener("click", () => {
    $("globalSearch").value = "";
    applyFilters();
  });
  $("filterGenre").addEventListener("change", applyFilters);
  $("filterLang").addEventListener("change", applyFilters);
  $("filterSort").addEventListener("change", applyFilters);
  $("resetFilters").addEventListener("click", () => {
    $("globalSearch").value = "";
    $("filterGenre").value = "";
    $("filterLang").value = "";
    $("filterSort").value = "rating";
    applyFilters();
  });

  // Movie Detail Modal
  $("closeMovieDetail").addEventListener("click", closeMovieDetail);
  $("movieDetailOverlay").addEventListener("click", (e) => {
    if (e.target === $("movieDetailOverlay")) closeMovieDetail();
  });
  $("detailBookBtn").addEventListener("click", () => {
    if (!currentShowId) {
      toast("Please select a show first.");
      return;
    }
    openSeatSelection();
  });

  // Seat Modal
  $("closeSeatModal").addEventListener("click", closeSeatModal);
  $("seatOverlay").addEventListener("click", (e) => {
    if (e.target === $("seatOverlay")) closeSeatModal();
  });
  document.querySelectorAll(".cat-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCategory = btn.dataset.cat;
      selectedSeats = [];
      document.querySelectorAll(".seat.selected").forEach((s) => s.classList.remove("selected"));
      updateCategoryUI(getMovieById(currentMovieId));
      updateSeatSummary();
    });
  });
  $("proceedToPayBtn").addEventListener("click", openBookingForm);

  // Booking Form
  $("closeBookingModal").addEventListener("click", closeBookingForm);
  $("bookingFormOverlay").addEventListener("click", (e) => {
    if (e.target === $("bookingFormOverlay")) closeBookingForm();
  });
  $("bookingForm").addEventListener("submit", confirmBooking);
  $("applyPromo").addEventListener("click", applyPromoCode);
  document.querySelectorAll(".pay-method").forEach((label) => {
    label.addEventListener("click", () => {
      document.querySelectorAll(".pay-method").forEach((l) => l.classList.remove("active"));
      label.classList.add("active");
    });
  });

  // Auth
  $("closeAuthModal").addEventListener("click", closeAuth);
  $("authOverlay").addEventListener("click", (e) => {
    if (e.target === $("authOverlay")) closeAuth();
  });
  $("tabLogin").addEventListener("click", switchToLogin);
  $("tabRegister").addEventListener("click", switchToRegister);
  $("loginForm").addEventListener("submit", handleLogin);
  $("registerForm").addEventListener("submit", handleRegister);

  // Password strength
  $("regPassword").addEventListener("input", (e) => updatePasswordStrength(e.target.value));

  // Toggle password visibility
  document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      target.type = target.type === "password" ? "text" : "password";
      btn.textContent = target.type === "password" ? "👁" : "🙈";
    });
  });

  // Attach live validation to login form
  attachLiveValidation($("loginForm"), {
    email: (v) => Validators.email(v),
    password: (v) => Validators.required(v, "Password"),
  });

  // Attach live validation to register form
  attachLiveValidation($("registerForm"), {
    name: (v) => Validators.name(v),
    email: (v) => Validators.email(v),
    phone: (v) => Validators.phone(v),
    password: (v) => Validators.password(v),
    confirmPassword: (v) => Validators.confirmPassword(v, $("regPassword").value),
  });

  // Attach live validation to booking form
  attachLiveValidation($("bookingForm"), {
    name: (v) => Validators.name(v),
    email: (v) => Validators.email(v),
    phone: (v) => Validators.phone(v),
  });

  // Confirmation
  $("closeConfirmBtn").addEventListener("click", () => {
    hide("confirmationOverlay");
    document.body.style.overflow = "";
  });
  $("downloadTicketBtn").addEventListener("click", () => {
    toast("Ticket download would trigger here in production.", "info");
  });

  // My Bookings
  $("closeMyBookings").addEventListener("click", () => hide("myBookingsOverlay"));
  $("myBookingsOverlay").addEventListener("click", (e) => {
    if (e.target === $("myBookingsOverlay")) hide("myBookingsOverlay");
  });

  // ESC key to close modals
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ["movieDetailOverlay", "seatOverlay", "bookingFormOverlay", "authOverlay", "confirmationOverlay", "myBookingsOverlay"]
        .forEach((id) => {
          if (!$(id)?.classList.contains("hidden")) {
            $(id).classList.add("hidden");
            document.body.style.overflow = "";
          }
        });
    }
  });
}
