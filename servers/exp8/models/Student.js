/* eslint-disable @typescript-eslint/no-require-imports */
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    rollNo: {
      type: String,
      required: [true, "Roll number is required"],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, "Roll number must be at least 3 characters"],
      maxlength: [20, "Roll number cannot exceed 20 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      enum: {
        values: ["CSE", "ECE", "ME", "CE"],
        message: "Course must be CSE, ECE, ME, or CE",
      },
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1, "Year must be between 1 and 4"],
      max: [4, "Year must be between 1 and 4"],
      validate: {
        validator: Number.isInteger,
        message: "Year must be an integer between 1 and 4",
      },
    },
    gpa: {
      type: Number,
      required: [true, "GPA is required"],
      min: [0, "GPA must be between 0 and 10"],
      max: [10, "GPA must be between 0 and 10"],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for filtering by course and sorting by GPA descending
studentSchema.index({ course: 1, gpa: -1 });

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema);
