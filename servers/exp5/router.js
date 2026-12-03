/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const Task = require("./models/Task");

const router = express.Router();

// Whitelisted sort keys mapped to Mongoose sort objects (never raw user input)
const SORT_WHITELIST = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
  title_asc: { title: 1 },
  title_desc: { title: -1 },
  done_asc: { done: 1, createdAt: -1 },
  done_desc: { done: -1, createdAt: -1 },
};

/**
 * Wraps async route handlers so rejected promises are forwarded to Express error middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Escapes special RegExp characters to prevent ReDoS / unintended regex syntax.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function taskScope(req) {
  return req.auth ? { owner: req.auth.sub } : {};
}

// GET /api/tasks?search=&done=&sort=&page=&limit=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, done, sort, page, limit } = req.query;
    const filter = taskScope(req);

    if (typeof search === "string" && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      const regex = new RegExp(safePattern, "i");
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (done === "true") {
      filter.done = true;
    } else if (done === "false") {
      filter.done = false;
    }

    const sortOption =
      typeof sort === "string" && Object.prototype.hasOwnProperty.call(SORT_WHITELIST, sort)
        ? SORT_WHITELIST[sort]
        : SORT_WHITELIST.newest;

    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
    const skip = (parsedPage - 1) * parsedLimit;

    const [items, total] = await Promise.all([
      Task.find(filter).sort(sortOption).skip(skip).limit(parsedLimit).lean(),
      Task.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.max(Math.ceil(total / parsedLimit), 1),
    });
  })
);

// GET /api/tasks/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({ _id: req.params.id, ...taskScope(req) }).lean();
    if (!task) {
      throw createHttpError(404, "Task not found");
    }
    res.json(task);
  })
);

// POST /api/tasks
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { title, description, priority, done } = req.body ?? {};
    const task = await Task.create({
      ...taskScope(req),
      title,
      description,
      priority,
      done,
    });

    res.status(201).location(`${req.baseUrl}/${task._id}`).json(task);
  })
);

// PUT /api/tasks/:id (full update)
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const { title, description = "", priority = "medium", done = false } = req.body ?? {};

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, ...taskScope(req) },
      { title, description, priority, done },
      { returnDocument: "after", runValidators: true, overwrite: false }
    ).lean();

    if (!task) {
      throw createHttpError(404, "Task not found");
    }

    res.json(task);
  })
);

// PATCH /api/tasks/:id (partial update)
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const allowed = ["title", "description", "priority", "done"];
    const updates = {};

    for (const key of allowed) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) {
        updates[key] = req.body[key];
      }
    }

    const task = await Task.findOneAndUpdate({ _id: req.params.id, ...taskScope(req) }, updates, {
      returnDocument: "after",
      runValidators: true,
    }).lean();

    if (!task) {
      throw createHttpError(404, "Task not found");
    }

    res.json(task);
  })
);

// DELETE /api/tasks/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await Task.findOneAndDelete({ _id: req.params.id, ...taskScope(req) }).lean();
    if (!deleted) {
      throw createHttpError(404, "Task not found");
    }
    res.status(204).send();
  })
);

module.exports = router;
