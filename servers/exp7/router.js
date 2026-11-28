/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const Product = require("./models/Product");

const router = express.Router();

const VALID_CATEGORIES = new Set(["electronics", "apparel", "books", "home"]);

// Whitelisted sort keys; never pass raw user input directly to .sort()
const SORT_WHITELIST = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name_asc: { name: 1 },
  name_desc: { name: -1 },
};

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

// GET /api/products?category=&inStock=&search=&page=&limit=&sort=
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { category, inStock, search, page, limit, sort } = req.query;
    const filter = {};

    if (typeof category === "string" && VALID_CATEGORIES.has(category)) {
      filter.category = category;
    }

    if (inStock === "true") {
      filter.inStock = true;
    } else if (inStock === "false") {
      filter.inStock = false;
    }

    if (typeof search === "string" && search.trim()) {
      const safePattern = escapeRegex(search.trim());
      const regex = new RegExp(safePattern, "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const sortOption =
      typeof sort === "string" && Object.prototype.hasOwnProperty.call(SORT_WHITELIST, sort)
        ? SORT_WHITELIST[sort]
        : SORT_WHITELIST.newest;

    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
    const skip = (parsedPage - 1) * parsedLimit;

    const [data, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(parsedLimit).lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      data,
      meta: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.max(Math.ceil(total / parsedLimit), 1),
      },
    });
  })
);

// GET /api/products/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      throw createHttpError(404, "Product not found");
    }
    res.json(product);
  })
);

// POST /api/products
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, description, category, price, quantity, inStock } = req.body ?? {};
    const product = await Product.create({
      name,
      description,
      category,
      price,
      quantity,
      inStock,
    });

    res.status(201).location(`${req.baseUrl}/${product._id}`).json(product);
  })
);

// PUT /api/products/:id (full replace)
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const {
      name,
      description = "",
      category,
      price,
      quantity = 0,
      inStock = true,
    } = req.body ?? {};

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, category, price, quantity, inStock },
      { new: true, runValidators: true }
    ).lean();

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.json(product);
  })
);

// PATCH /api/products/:id (partial update)
router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const allowed = [
      "name",
      "description",
      "category",
      "price",
      "quantity",
      "inStock",
    ];
    const updates = {};

    for (const key of allowed) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) {
        updates[key] = req.body[key];
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!product) {
      throw createHttpError(404, "Product not found");
    }

    res.json(product);
  })
);

// DELETE /api/products/:id
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await Product.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw createHttpError(404, "Product not found");
    }
    res.status(204).send();
  })
);

module.exports = router;
