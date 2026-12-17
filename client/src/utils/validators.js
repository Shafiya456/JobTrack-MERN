import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "./constants.js";

// Client-side checks give instant feedback; the server validates again (never trust the browser alone).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  if (!name.trim()) return "Name is required";
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  if (name.trim().length > 60) return "Name must be at most 60 characters";
  return "";
}

export function validateEmail(email) {
  if (!email.trim()) return "Email is required";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address";
  return "";
}

export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain a letter and a number";
  }
  return "";
}

function validateUrl(value) {
  if (!value.trim()) return "";
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? "" : "URL must start with http:// or https://";
  } catch {
    return "Enter a valid URL starting with http:// or https://";
  }
}

// Returns an object like { companyName: "Company name is required" }; empty object = valid
export function validateApplicationForm(form) {
  const errors = {};
  if (!form.companyName.trim()) errors.companyName = "Company name is required";
  else if (form.companyName.trim().length > 100) errors.companyName = "Company name must be at most 100 characters";
  if (!form.jobTitle.trim()) errors.jobTitle = "Job title is required";
  else if (form.jobTitle.trim().length > 100) errors.jobTitle = "Job title must be at most 100 characters";
  if (!form.appliedDate) errors.appliedDate = "Applied date is required";
  if (!APPLICATION_STATUSES.includes(form.status)) errors.status = "Choose a status";
  if (form.employmentType && !EMPLOYMENT_TYPES.includes(form.employmentType)) errors.employmentType = "Choose a valid type";
  const websiteError = validateUrl(form.companyWebsite);
  if (websiteError) errors.companyWebsite = websiteError;
  const urlError = validateUrl(form.applicationUrl);
  if (urlError) errors.applicationUrl = urlError;
  if (form.location.length > 100) errors.location = "Location must be at most 100 characters";
  if (form.jobDescription.length > 5000) errors.jobDescription = "Job description must be at most 5000 characters";
  if (form.notes.length > 2000) errors.notes = "Notes must be at most 2000 characters";
  return errors;
}
