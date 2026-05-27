// ============================================================
//  BookMyShow Clone — context.js
//  UserContext: in-memory auth + session state
//  (Browser Context API pattern — no React, pure JS)
// ============================================================

import { authenticateUser } from "./getData.js";
import { registerUser } from "./postData.js";

// ─── Context Store ─────────────────────────────────────────

const Context = {
  _state: {
    currentUser: null,
    isAuthenticated: false,
    cart: null,          // pending booking in progress
    lastError: null,
  },
  _listeners: [],

  /** Get a snapshot of current state */
  getState() {
    return { ...this._state };
  },

  /** Subscribe to state changes */
  subscribe(listener) {
    this._listeners.push(listener);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== listener);
    };
  },

  /** Internal: update state and notify */
  _setState(partial) {
    this._state = { ...this._state, ...partial };
    this._listeners.forEach((fn) => fn(this._state));
  },

  // ─── Auth Actions ─────────────────────────────────────────

  login(email, password) {
    const result = authenticateUser(email, password);
    if (result.success) {
      this._setState({
        currentUser: result.user,
        isAuthenticated: true,
        lastError: null,
      });
      // Persist lightweight session in sessionStorage
      sessionStorage.setItem("bms_user", JSON.stringify(result.user));
    } else {
      this._setState({ lastError: result.message });
    }
    return result;
  },

  register(formData) {
    const result = registerUser(formData);
    if (result.success) {
      this._setState({
        currentUser: result.user,
        isAuthenticated: true,
        lastError: null,
      });
      sessionStorage.setItem("bms_user", JSON.stringify(result.user));
    } else {
      this._setState({ lastError: result.message });
    }
    return result;
  },

  logout() {
    this._setState({ currentUser: null, isAuthenticated: false, cart: null, lastError: null });
    sessionStorage.removeItem("bms_user");
  },

  /** Restore session from sessionStorage on page load */
  restoreSession() {
    try {
      const saved = sessionStorage.getItem("bms_user");
      if (saved) {
        const user = JSON.parse(saved);
        this._setState({ currentUser: user, isAuthenticated: true });
      }
    } catch (_) {}
  },

  // ─── Cart / Booking Flow ──────────────────────────────────

  setCart(cartData) {
    this._setState({ cart: cartData });
  },

  clearCart() {
    this._setState({ cart: null });
  },
};

export default Context;
