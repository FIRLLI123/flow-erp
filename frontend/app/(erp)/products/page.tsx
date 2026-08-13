'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import type { Product, Category } from '@/types';

function formatRupiah(n: number | string) {
  const val = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(val)) return 'Rp 0';
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

function StockBadge({ product }: { product: Product }) {
  if (product.is_low_stock) {
    return <span className="badge badge-danger">⚠ Low Stock</span>;
  }
  return <span className="badge badge-success">Healthy</span>;
}

export default function ProductsPage() {
  const [products, setProducts]     = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterLow, setFilterLow]   = useState(false);
  const [deleting, setDeleting]     = useState<number | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getAll({
        search:      search || undefined,
        category_id: filterCategory ? Number(filterCategory) : undefined,
        low_stock:   filterLow || undefined,
      });
      setProducts(res.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [search, filterCategory, filterLow]);

  useEffect(() => {
    categoryService.getAll().then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await productService.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Failed to delete product');
    } finally {
      setDeleting(null);
    }
  };

  const lowStockCount = products.filter((p) => p.is_low_stock).length;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">
            {products.length} products
            {lowStockCount > 0 && (
              <span style={{ color: 'var(--color-danger)', marginLeft: '0.5rem' }}>
                · {lowStockCount} low stock
              </span>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/products/import" className="btn btn-secondary btn-sm">
            ↓ Import External
          </Link>
          <Link href="/products/create" className="btn btn-primary btn-sm">
            + Add Product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: 240 }}
            placeholder="Search name or SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            style={{ maxWidth: 180 }}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8rem', color: 'var(--color-text-muted)', cursor: 'pointer', userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={filterLow}
              onChange={(e) => setFilterLow(e.target.checked)}
              style={{ accentColor: 'var(--color-danger)' }}
            />
            Low Stock Only
          </label>
          {(search || filterCategory || filterLow) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => { setSearch(''); setFilterCategory(''); setFilterLow(false); }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container">
            <div className="spinner" />
            <p className="state-desc">Loading products…</p>
          </div>
        ) : products.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">📦</div>
            <p className="state-title">No products found</p>
            <p className="state-desc">
              {search || filterCategory || filterLow
                ? 'Try clearing your filters'
                : 'Get started by adding your first product'}
            </p>
            {!search && !filterCategory && !filterLow && (
              <Link href="/products/create" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>
                + Add Product
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Price</th>
                  <th style={{ textAlign: 'center' }}>Stock</th>
                  <th style={{ textAlign: 'center' }}>Min</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <code style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                        {product.sku}
                      </code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{product.name}</div>
                      {product.description && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-text-faint)', marginTop: '0.1rem', maxWidth: 280 }} className="truncate">
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td>
                      {product.category ? (
                        <span className="badge badge-muted">{product.category.name}</span>
                      ) : (
                        <span style={{ color: 'var(--color-text-faint)', fontSize: '0.75rem' }}>—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.82rem' }}>
                      {formatRupiah(product.price)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        color: product.is_low_stock ? 'var(--color-danger)' : 'var(--color-text)',
                      }}>
                        {product.stock}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                      {product.minimum_stock}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <StockBadge product={product} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <Link
                          href={`/products/${product.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={deleting === product.id}
                          onClick={() => handleDelete(product.id, product.name)}
                        >
                          {deleting === product.id ? '…' : 'Del'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
