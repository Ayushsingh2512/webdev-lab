/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const Student = require("./models/Student");

const router = express.Router();

// GET /api/students?search=&course=&page=&limit=&sort=
router.get("/", async (req, res, next) => {
  try {
    const { search, course, page = "1", limit = "20", sort = "-createdAt" } =
      req.query;
    const filter = {};

    if (course) {
      filter.course = course;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [{ name: regex }, { rollNo: regex }, { email: regex }];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [students, total] = await Promise.all([
      Student.find(filter).sort(sort).skip(skip).limit(limitNum),
      Student.countDocuments(filter),
    ]);

    res.json({
      students,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/students/stats
router.get("/stats", async (_req, res, next) => {
  try {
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
  } catch (err) {
    next(err);
  }
});

// GET /api/students/:id
router.get("/:id", async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
});

// POST /api/students
router.post("/", async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    next(err);
  }
});

// PUT /api/students/:id
router.put("/:id", async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/students/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(student);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/students/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
