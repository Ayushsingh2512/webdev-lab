/**
 * OpenAPI 3.0.3 specification for the Experiment 7 Product Catalogue API.
 */
function buildOpenApiSpec(port = 4007, { gateway = false, secureWrites = false } = {}) {
  const productExample = {
    _id: "6748a1b2c3d4e5f60718293a",
    name: "Noise-Cancelling Headphones",
    description: "Wireless over-ear headphones with 35-hour battery life.",
    category: "electronics",
    price: 199.99,
    quantity: 24,
    inStock: true,
    createdAt: "2026-11-28T10:00:00.000Z",
    updatedAt: "2026-11-28T10:00:00.000Z",
  };

  const spec = {
    openapi: "3.0.3",
    info: {
      title: "Product Catalogue API (Experiment 7)",
      version: "1.0.0",
      description:
        "RESTful Product Catalogue API built with Express.js and Mongoose.",
    },
    servers: [
      {
        url: gateway ? "/" : `http://localhost:${port}`,
        description: gateway ? "Current gateway" : "Local development server",
      },
    ],
    tags: [
      { name: "Health", description: "Service and database health status" },
      { name: "Products", description: "Product catalogue CRUD endpoints" },
    ],
    components: {
      schemas: {
        Product: {
          type: "object",
          properties: {
            _id: { type: "string", example: productExample._id },
            name: { type: "string", maxLength: 120, example: productExample.name },
            description: {
              type: "string",
              maxLength: 2000,
              example: productExample.description,
            },
            category: {
              type: "string",
              enum: ["electronics", "apparel", "books", "home"],
              example: productExample.category,
            },
            price: { type: "number", minimum: 0, example: productExample.price },
            quantity: { type: "integer", minimum: 0, example: productExample.quantity },
            inStock: { type: "boolean", example: productExample.inStock },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        ProductInput: {
          type: "object",
          required: ["name", "category", "price"],
          properties: {
            name: { type: "string", maxLength: 120, example: "Mechanical Keyboard" },
            description: {
              type: "string",
              maxLength: 2000,
              example: "Compact 75% wireless mechanical keyboard.",
            },
            category: {
              type: "string",
              enum: ["electronics", "apparel", "books", "home"],
              example: "electronics",
            },
            price: { type: "number", minimum: 0, example: 129.5 },
            quantity: { type: "integer", minimum: 0, default: 0, example: 15 },
            inStock: { type: "boolean", default: true, example: true },
          },
        },
        ProductPatchInput: {
          type: "object",
          properties: {
            name: { type: "string", maxLength: 120 },
            description: { type: "string", maxLength: 2000 },
            category: {
              type: "string",
              enum: ["electronics", "apparel", "books", "home"],
            },
            price: { type: "number", minimum: 0 },
            quantity: { type: "integer", minimum: 0 },
            inStock: { type: "boolean" },
          },
        },
        PaginatedProducts: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Product" },
            },
            meta: {
              type: "object",
              properties: {
                page: { type: "integer", example: 1 },
                limit: { type: "integer", example: 20 },
                total: { type: "integer", example: 6 },
                pages: { type: "integer", example: 1 },
              },
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            error: { type: "string", example: "Validation failed" },
            details: {
              type: "object",
              additionalProperties: { type: "string" },
            },
          },
        },
      },
      parameters: {
        ProductIdParam: {
          name: "id",
          in: "path",
          required: true,
          description: "MongoDB ObjectId of the product",
          schema: { type: "string", example: productExample._id },
        },
      },
      responses: {
        BadRequest: {
          description: "Validation error or malformed ObjectId",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: {
                error: "Validation failed",
                details: { price: "Price must be at least 0" },
              },
            },
          },
        },
        NotFound: {
          description: "Product not found",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: { error: "Product not found" },
            },
          },
        },
        ServerError: {
          description: "Internal server error",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
              example: { error: "Internal server error" },
            },
          },
        },
      },
    },
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Check API and database health",
          responses: {
            200: {
              description: "Service is healthy",
              content: {
                "application/json": {
                  example: { status: "ok", experiment: "exp7", db: "connected" },
                },
              },
            },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
      },
      "/api/products": {
        get: {
          tags: ["Products"],
          summary: "List products with filtering, search, sorting, and pagination",
          parameters: [
            {
              name: "category",
              in: "query",
              schema: {
                type: "string",
                enum: ["electronics", "apparel", "books", "home"],
              },
            },
            {
              name: "inStock",
              in: "query",
              schema: { type: "string", enum: ["true", "false"] },
            },
            {
              name: "search",
              in: "query",
              schema: { type: "string" },
              description: "Case-insensitive search across name and description",
            },
            {
              name: "page",
              in: "query",
              schema: { type: "integer", minimum: 1, default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
            },
            {
              name: "sort",
              in: "query",
              schema: {
                type: "string",
                enum: [
                  "newest",
                  "oldest",
                  "price_asc",
                  "price_desc",
                  "name_asc",
                  "name_desc",
                ],
                default: "newest",
              },
            },
          ],
          responses: {
            200: {
              description: "Paginated list of products",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PaginatedProducts" },
                  example: {
                    data: [productExample],
                    meta: { page: 1, limit: 20, total: 1, pages: 1 },
                  },
                },
              },
            },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
        post: {
          tags: ["Products"],
          summary: "Create a new product",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductInput" },
              },
            },
          },
          responses: {
            201: {
              description: "Product created",
              headers: {
                Location: {
                  description: "URI of the created product",
                  schema: { type: "string" },
                },
              },
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Product" },
                  example: productExample,
                },
              },
            },
            400: { $ref: "#/components/responses/BadRequest" },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
      },
      "/api/products/{id}": {
        parameters: [{ $ref: "#/components/parameters/ProductIdParam" }],
        get: {
          tags: ["Products"],
          summary: "Get a product by ID",
          responses: {
            200: {
              description: "Product found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Product" },
                  example: productExample,
                },
              },
            },
            400: { $ref: "#/components/responses/BadRequest" },
            404: { $ref: "#/components/responses/NotFound" },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
        put: {
          tags: ["Products"],
          summary: "Full replace of a product",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductInput" },
              },
            },
          },
          responses: {
            200: {
              description: "Product replaced",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Product" },
                  example: productExample,
                },
              },
            },
            400: { $ref: "#/components/responses/BadRequest" },
            404: { $ref: "#/components/responses/NotFound" },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
        patch: {
          tags: ["Products"],
          summary: "Partial update of a product",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductPatchInput" },
                example: { price: 179.99, inStock: true },
              },
            },
          },
          responses: {
            200: {
              description: "Product updated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Product" },
                  example: productExample,
                },
              },
            },
            400: { $ref: "#/components/responses/BadRequest" },
            404: { $ref: "#/components/responses/NotFound" },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
        delete: {
          tags: ["Products"],
          summary: "Delete a product",
          responses: {
            204: { description: "Product deleted" },
            400: { $ref: "#/components/responses/BadRequest" },
            404: { $ref: "#/components/responses/NotFound" },
            500: { $ref: "#/components/responses/ServerError" },
          },
        },
      },
    },
  };

  if (gateway) {
    for (const path of ["/api/products", "/api/products/{id}"]) {
      const operations = spec.paths[path];
      spec.paths[`/exp7${path}`] = operations;
      delete spec.paths[path];
      if (secureWrites) {
        for (const method of ["post", "put", "patch", "delete"]) {
          if (operations[method]) operations[method].security = [{ bearerAuth: [] }];
        }
      }
    }
  }
  if (secureWrites) {
    spec.components.securitySchemes = {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    };
  }
  return spec;
}

module.exports = { buildOpenApiSpec };
