/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const Student = require("./models/Student");

const router = express.Router();

const SORT_WHITELIST = {
  name: { name: 1 },
  "-name": { name: -1 },
  rollNo: { rollNo: 1 },
  "-rollNo": { rollNo: -1 },
  gpa: { gpa: 1 },
  "-gpa": { gpa: -1 },
  year: { year: 1 },
  "-year": { year: -1 },
  createdAt: { createdAt: 1 },
  "-createdAt": { createdAt: -1 },
};

const VALID_COURSES = new Set(["CSE", "ECE", "ME", "CE"]);

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const ALLOWED_STUDENT_FIELDS = ["name", "rollNo", "email", "course", "year", "gpa"];

function pickStudentFields(body) {
  const picked = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return picked;
  }
  for (const key of ALLOWED_STUDENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      picked[key] = body[key];
    }
  }
  return picked;
}

// GET /api/students?search=&course=&page=&limit=&sort=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, course, page, limit, sort } = req.query;
    const filter = {};

    if (typeof course === "string" && VALID_COURSES.has(course)) {
      filter.course = course;
    }

    if (typeof search === "string" && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      const regex = new RegExp(safePattern, "i");
      filter.$or = [{ name: regex }, { rollNo: regex }, { email: regex }];
    }

    const sortOption =
      typeof sort === "string" && Object.prototype.hasOwnProperty.call(SORT_WHITELIST, sort)
        ? SORT_WHITELIST[sort]
        : SORT_WHITELIST["-createdAt"];

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const [students, total] = await Promise.all([
      Student.find(filter)
        .select("-__v")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Student.countDocuments(filter),
    ]);

    res.json({
      students,
      total,
      page: pageNum,
      limit: limitNum,
    });
  })
);

// GET /api/students/stats
router.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const [overall] = await Student.aggregate([
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          averageGpa: { $avg: "$gpa" },
        },
      },
    ]);

    const byCourse = await Student.aggregate([
      {
        $group: {
          _id: "$course",
          count: { $sum: 1 },
          averageGpa: { $avg: "$gpa" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalStudents: overall ? overall.totalStudents : 0,
      averageGpa: overall ? Number(overall.averageGpa.toFixed(2)) : 0,
      byCourse: byCourse.map((row) => ({
        course: row._id,
        count: row.count,
        averageGpa: Number(row.averageGpa.toFixed(2)),
      })),
    });
  })
);

// GET /api/students/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id).select("-__v").lean();
    if (!student) {
      throw createHttpError(404, "Student not found");
    }
    res.json(student);
  })
);

// POST /api/students
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const student = await Student.create(pickStudentFields(req.body));
    res.status(201).json(student);
  })
);

// PUT /api/students/:id
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      pickStudentFields(req.body),
      {
        new: true,
        runValidators: true,
      }
    );
    if (!student) {
      throw createHttpError(404, "Student not found");
    }
    res.json(student);
  })
);

// PATCH /api/students/:id
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const updates = pickStudentFields(req.body);
    const student = await Student.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      throw createHttpError(404, "Student not found");
    }
    res.json(student);
  })
);

// DELETE /api/students/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw createHttpError(404, "Student not found");
    }
    res.status(204).send();
  })
);

module.exports = router;
