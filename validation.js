// ============================================================
//  BookMyShow Clone — validation.js
//  All form validation rules used across the app
// ============================================================

// ─── Field Validators ──────────────────────────────────────

export const Validators = {
  /** Non-empty string */
  required(value, label = "This field") {
    if (!value || value.toString().trim() === "")
      return `${label} is required.`;
    return null;
  },

  /** Min length */
  minLength(value, min, label = "This field") {
    if (value && value.length < min)
      return `${label} must be at least ${min} characters.`;
    return null;
  },

  /** Valid email */
  email(value) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value || !re.test(value.trim()))
      return "Please enter a valid email address.";
    return null;
  },

  /** Indian phone number: 10 digits, starting 6-9 */
  phone(value) {
    const re = /^[6-9]\d{9}$/;
    if (!value || !re.test(value.toString().replace(/\s/g, "")))
      return "Enter a valid 10-digit Indian mobile number.";
    return null;
  },

  /** Strong password: min 8, uppercase, lowercase, digit, special char */
  password(value) {
    if (!value || value.length < 8)
      return "Password must be at least 8 characters.";
    if (!/[A-Z]/.test(value))
      return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(value))
      return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(value))
      return "Password must contain at least one number.";
    if (!/[^A-Za-z0-9]/.test(value))
      return "Password must contain at least one special character.";
    return null;
  },

  /** Confirm password match */
  confirmPassword(value, original) {
    if (value !== original) return "Passwords do not match.";
    return null;
  },

  /** Name: letters and spaces only, 2+ chars */
  name(value) {
    if (!value || value.trim().length < 2)
      return "Name must be at least 2 characters.";
    if (!/^[a-zA-Z\s]+$/.test(value.trim()))
      return "Name should contain only letters and spaces.";
    return null;
  },

  /** Seat selection: at least 1 seat */
  seats(selected) {
    if (!selected || selected.length === 0)
      return "Please select at least one seat.";
    if (selected.length > 10)
      return "You can book a maximum of 10 seats at a time.";
    return null;
  },
};

// ─── Form Runners ──────────────────────────────────────────

/**
 * Validate registration form data
 * @returns {Object} { valid: boolean, errors: {field: message} }
 */
export function validateRegistration({ name, email, phone, password, confirmPassword }) {
  const errors = {};

  const nameErr = Validators.name(name);
  if (nameErr) errors.name = nameErr;

  const emailErr = Validators.email(email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = Validators.phone(phone);
  if (phoneErr) errors.phone = phoneErr;

  const passErr = Validators.password(password);
  if (passErr) errors.password = passErr;

  const confErr = Validators.confirmPassword(confirmPassword, password);
  if (confErr) errors.confirmPassword = confErr;

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validate login form
 */
export function validateLogin({ email, password }) {
  const errors = {};

  const emailErr = Validators.email(email);
  if (emailErr) errors.email = emailErr;

  if (!password || password.trim() === "") errors.password = "Password is required.";

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validate booking contact form
 */
export function validateBookingContact({ name, email, phone }) {
  const errors = {};

  const nameErr = Validators.name(name);
  if (nameErr) errors.name = nameErr;

  const emailErr = Validators.email(email);
  if (emailErr) errors.email = emailErr;

  const phoneErr = Validators.phone(phone);
  if (phoneErr) errors.phone = phoneErr;

  return { valid: Object.keys(errors).length === 0, errors };
}

// ─── DOM Helpers ───────────────────────────────────────────

/**
 * Show inline error below an input element
 * @param {HTMLElement} input
 * @param {string|null} message  null = clear error
 */
export function showFieldError(input, message) {
  if (!input) return;
  // Remove old error
  const old = input.parentElement.querySelector(".field-error");
  if (old) old.remove();

  if (message) {
    input.classList.add("input-error");
    const span = document.createElement("span");
    span.className = "field-error";
    span.textContent = message;
    input.parentElement.appendChild(span);
  } else {
    input.classList.remove("input-error");
  }
}

/**
 * Clear all errors inside a form element
 */
export function clearFormErrors(formEl) {
  formEl.querySelectorAll(".field-error").forEach((e) => e.remove());
  formEl.querySelectorAll(".input-error").forEach((e) => e.classList.remove("input-error"));
}

/**
 * Live validation: attach blur listeners to all inputs in a form
 * @param {HTMLElement} formEl
 * @param {Object} rules { fieldName: validatorFn }
 */
export function attachLiveValidation(formEl, rules) {
  Object.entries(rules).forEach(([name, validatorFn]) => {
    const input = formEl.querySelector(`[name="${name}"]`);
    if (!input) return;
    input.addEventListener("blur", () => {
      const error = validatorFn(input.value, input);
      showFieldError(input, error);
    });
    input.addEventListener("input", () => {
      if (input.classList.contains("input-error")) {
        const error = validatorFn(input.value, input);
        showFieldError(input, error);
      }
    });
  });
}
