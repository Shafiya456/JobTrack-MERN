import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "./constants.js";

// Small hand-written validators. Each returns an object of { field: "message" }.
// An empty object means the data is valid.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isText = (value) => typeof value === "string";

export function checkName(name, errors) {
  if (!isText(name) || !name.trim()) errors.name = "Name is required";
  else if (name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  else if (name.trim().length > 60) errors.name = "Name must be at most 60 characters";
}

export function checkEmail(email, errors) {
  if (!isText(email) || !email.trim()) errors.email = "Email is required";
  else if (!EMAIL_PATTERN.test(email.trim()) || email.length > 120) errors.email = "Enter a valid email address";
}

export function checkPassword(password, errors, field = "password") {
  if (!isText(password) || !password) errors[field] = "Password is required";
  else if (password.length < 8) errors[field] = "Password must be at least 8 characters";
  else if (password.length > 72) errors[field] = "Password must be at most 72 characters"; // bcrypt limit
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors[field] = "Password must contain a letter and a number";
  }
}

export const validateRegister = (body) => {
  const errors = {};
  checkName(body.name, errors);
  checkEmail(body.email, errors);
  checkPassword(body.password, errors);
  return errors;
};

export const validateLogin = (body) => {
  const errors = {};
  checkEmail(body.email, errors);
  if (!isText(body.password) || !body.password) errors.password = "Password is required";
  return errors;
};

export const validateProfile = (body) => {
  const errors = {};
  checkName(body.name, errors);
  checkEmail(body.email, errors);
  return errors;
};

export const validatePasswordChange = (body) => {
  const errors = {};
  if (!isText(body.currentPassword) || !body.currentPassword) errors.currentPassword = "Current password is required";
  checkPassword(body.newPassword, errors, "newPassword");
  return errors;
};

// ---- Job applications ----
function isValidDate(value) {
  return isText(value) && value !== "" && !Number.isNaN(new Date(value).getTime());
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// `partial` is not used: both create and update send the full form, so one rule set is enough.
export function validateApplication(body) {
  const errors = {};

  if (!isText(body.companyName) || !body.companyName.trim()) errors.companyName = "Company name is required";
  else if (body.companyName.trim().length > 100) errors.companyName = "Company name must be at most 100 characters";

  if (!isText(body.jobTitle) || !body.jobTitle.trim()) errors.jobTitle = "Job title is required";
  else if (body.jobTitle.trim().length > 100) errors.jobTitle = "Job title must be at most 100 characters";

  if (!isValidDate(body.appliedDate)) errors.appliedDate = "A valid applied date is required";

  if (!APPLICATION_STATUSES.includes(body.status)) {
    errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(", ")}`;
  }

  if (body.employmentType && !EMPLOYMENT_TYPES.includes(body.employmentType)) {
    errors.employmentType = `Employment type must be one of: ${EMPLOYMENT_TYPES.join(", ")}`;
  }

  if (body.interviewDate && !isValidDate(body.interviewDate)) errors.interviewDate = "Interview date is not a valid date";

  for (const field of ["companyWebsite", "applicationUrl"]) {
    if (body[field] && (!isText(body[field]) || !isHttpUrl(body[field]))) {
      errors[field] = "Enter a valid URL starting with http:// or https://";
    }
  }

  if (body.location && (!isText(body.location) || body.location.length > 100)) errors.location = "Location must be at most 100 characters";
  if (body.jobDescription && (!isText(body.jobDescription) || body.jobDescription.length > 5000)) {
    errors.jobDescription = "Job description must be at most 5000 characters";
  }
  if (body.notes && (!isText(body.notes) || body.notes.length > 2000)) errors.notes = "Notes must be at most 2000 characters";

  return errors;
}
