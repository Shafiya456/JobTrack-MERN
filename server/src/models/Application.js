import mongoose from "mongoose";
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from "../utils/constants.js";

const applicationSchema = new mongoose.Schema(
  {
    // Every application belongs to exactly one user. This is how data isolation works.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyName: { type: String, required: true, trim: true, maxlength: 100 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 100 },
    jobDescription: { type: String, trim: true, maxlength: 5000, default: "" },
    companyWebsite: { type: String, trim: true, default: "" },
    applicationUrl: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, maxlength: 100, default: "" },
    employmentType: { type: String, enum: [...EMPLOYMENT_TYPES, ""], default: "" },
    appliedDate: { type: Date, required: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: "Applied" },
    interviewDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 2000, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
