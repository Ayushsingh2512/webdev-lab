/* eslint-disable @typescript-eslint/no-require-imports */
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    rollNo: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    course: {
      type: String,
      required: true,
      enum: ["CSE", "ECE", "ME", "CE"],
    },
    year: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
      validate: {
        validator: Number.isInteger,
        message: "Year must be an integer between 1 and 4",
      },
    },
    gpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema);
