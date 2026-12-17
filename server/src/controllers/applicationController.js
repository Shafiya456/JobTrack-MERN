import mongoose from "mongoose";
import Application from "../models/Application.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APPLICATION_STATUSES } from "../utils/constants.js";

// Only these fields may be set from a request body (blocks fields like "user")
const EDITABLE_FIELDS = [
  "companyName", "jobTitle", "jobDescription", "companyWebsite", "applicationUrl",
  "location", "employmentType", "appliedDate", "status", "interviewDate", "notes",
];

function pickEditable(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  if (!data.interviewDate) data.interviewDate = null; // empty string -> no interview
  return data;
}

// Allowed sort choices: "?sort=appliedDate&order=desc"
const SORT_FIELDS = ["appliedDate", "interviewDate", "companyName", "createdAt"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Find one application that belongs to the logged-in user, or answer 404.
// Because the user id is part of the query, nobody can read or change someone else's data.
async function findOwned(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError("Invalid application id", 400);
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) throw new AppError("Application not found", 404);
  return application;
}

// GET /api/applications?search=&status=&sort=&order=
export const listApplications = asyncHandler(async (req, res) => {
  const { search, status, sort = "appliedDate", order = "desc" } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    if (!APPLICATION_STATUSES.includes(status)) throw new AppError("Invalid status filter", 400);
    filter.status = status;
  }

  if (search && typeof search === "string" && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim().slice(0, 100)), "i");
    filter.$or = [{ companyName: pattern }, { jobTitle: pattern }, { location: pattern }];
  }

  if (!SORT_FIELDS.includes(sort)) throw new AppError(`Sort must be one of: ${SORT_FIELDS.join(", ")}`, 400);
  if (!["asc", "desc"].includes(order)) throw new AppError("Order must be asc or desc", 400);

  const applications = await Application.find(filter).sort({ [sort]: order === "asc" ? 1 : -1, _id: -1 });
  res.json({ success: true, count: applications.length, data: applications });
});

// GET /api/applications/:id
export const getApplication = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await findOwned(req) });
});

// POST /api/applications
export const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...pickEditable(req.body), user: req.user._id });
  res.status(201).json({ success: true, data: application });
});

// PUT /api/applications/:id
export const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwned(req);
  application.set(pickEditable(req.body));
  await application.save();
  res.json({ success: true, data: application });
});

// DELETE /api/applications/:id
export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwned(req);
  await application.deleteOne();
  res.json({ success: true, message: "Application deleted" });
});
