"use client";

import { useCallback, useEffect, useState } from "react";

type Category = "all" | "electronics" | "apparel" | "books" | "home";

interface Product {
  _id: string;
  name: string;
  description: string;
  category: Exclude<Category, "all">;
  price: number;
  quantity: number;
  inStock: boolean;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_EXP7_API_URL || "http://localhost:4007"
).replace(/\/$/, "");

const CATEGORIES: Category[] = [
  "all",
  "electronics",
  "apparel",
  "books",
  "home",
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2";

export function CatalogueClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (search.trim()) params.set("search", search.trim());
    params.set("limit", "50");

    try {
      const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setProducts(Array.isArray(json.data) ? json.data : []);
      setOffline(false);
    } catch {
      setOffline(true);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProducts();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Experiment 7 · OpenAPI 3.0.3 &amp; Swagger UI
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Product Catalogue
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`${API_BASE}/api-docs`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 ${FOCUS_RING}`}
            >
              Open Swagger UI -&gt;
            </a>
            <a
              href={`${API_BASE}/api/openapi.json`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100 ${FOCUS_RING}`}
            >
              openapi.json
            </a>
          </div>
        </header>

        {offline && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-semibold">Catalogue API is offline</p>
              <p className="mt-0.5 text-amber-800">
                Start the Express server with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                  npm run server:exp7
                </code>{" "}
                and retry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className={`shrink-0 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 ${FOCUS_RING}`}
            >
              Retry
            </button>
          </div>
        )}

        {/* Search & Category Filters */}
        <section className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="exp7-search" className="sr-only">
              Search products
            </label>
            <input
              id="exp7-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or description..."
              className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm ${FOCUS_RING}`}
            />
          </div>

          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap gap-1.5"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize ${FOCUS_RING} ${
                  category === cat
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Products Grid */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              No products found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Adjust your search or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-slate-700">
                      {product.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        product.inStock
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {product.inStock
                        ? `In stock (${product.quantity})`
                        : "Out of stock"}
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-bold text-slate-900">
                    {product.name}
                  </h2>
                  {product.description && (
                    <p className="mt-1.5 text-sm text-slate-600">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-base font-bold text-indigo-700">
                  ${product.price.toFixed(2)}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
