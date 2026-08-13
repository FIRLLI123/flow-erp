'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import type { Product, Category, StockMovement, ProductForm } from '@/types';

function formatRupiah(n: number) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

type Tab = 'detail' | 'movements' | 'adjust';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router  = useRouter();

  const [product, setProduct]     = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [tab, setTab]             = useState<Tab>('detail');
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [form, setForm]           = useState<Partial<ProductForm>>({});

  // Adjust stock form
  const [adjType, setAdjType]     = useState<'IN' | 'OUT' | 'ADJUSTMENT'>('IN');
  const [adjQty, setAdjQty]       = useState('');
  const [adjNotes, setAdjNotes]   = useState('');
  const [adjSaving, setAdjSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      productService.getById(Number(id)),
      categoryService.getAll(),
    ]).then(([prodRes, catRes]) => {
      const p = prodRes.data;
      setProduct(p);
      setCategories(catRes.data);
      setForm({
        category_id:   p.category_id,
        sku:           p.sku,
        name:          p.name,
        description:   p.description ?? '',
        price:         p.price,
        minimum_stock: p.minimum_stock,
        status:        p.status,
      });
      setMovements(p.stock_movements ?? []);
    }).catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await productService.update(Number(id), {
        ...form,
        price:         Number(form.price),
        minimum_stock: Number(form.minimum_stock),
        category_id:   form.category_id ? Number(form.category_id) : null,
      });
      setProduct(res.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdjSaving(true);
    setError('');
    try {
      const res = await productService.adjustStock(Number(id), {
        type:     adjType,
        quantity: Number(adjQty),
        notes:    adjNotes || undefined,
      });
      setProduct(res.data);
      // Refresh movements
      const movRes = await productService.getMovements(Number(id));
      setMovements(movRes.data);
      setAdjQty('');
      setAdjNotes('');
      setTab('movements');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to adjust stock');
    } finally {
      setAdjSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await productService.delete(Number(id));
      router.push('/products');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to delete product');
    }
  };

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner" />
        <p className="state-desc">Loading product…</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="state-container">
        <div className="state-icon">🔍</div>
        <p className="state-title">Product not found</p>
        <Link href="/products" className="btn btn-secondary btn-sm">← Back to Products</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.25rem' }}>
            <code style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
              {product.sku}
            </code>
            <span className={`badge ${product.is_low_stock ? 'badge-danger' : 'badge-success'}`}>
              {product.is_low_stock ? '⚠ Low Stock' : 'Healthy'}
            </span>
          </div>
          <h1 className="page-title">{product.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
          <Link href="/products" className="btn btn-secondary btn-sm">← Back</Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Stock summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {[
          { label: 'Current Stock', value: product.stock, color: product.is_low_stock ? 'var(--color-danger)' : 'var(--color-success)' },
          { label: 'Minimum Stock', value: product.minimum_stock, color: 'var(--color-text)' },
          { label: 'Price',         value: formatRupiah(product.price), color: 'var(--color-primary-light)' },
        ].map((s) => (
          <div key={s.label} className="card" style={{ padding: '0.875rem' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-faint)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {s.label}
            </div>
            <div style={{ fontSize: '1.375rem', fontWeight: 700, color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: '1rem', borderBottom: '1px solid var(--color-border)' }}>
        {(['detail', 'movements', 'adjust'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: tab === t ? 'var(--color-primary-light)' : 'var(--color-text-muted)',
              background: 'none',
              border: 'none',
              borderBottom: tab === t ? '2px solid var(--color-primary)' : '2px solid transparent',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {t === 'adjust' ? 'Adjust Stock' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab: Detail / Edit */}
      {tab === 'detail' && (
        <div className="card" style={{ maxWidth: 640 }}>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">SKU</label>
                <input name="sku" className="form-input text-mono" value={form.sku ?? ''} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select name="category_id" className="form-select" value={form.category_id ?? ''} onChange={handleChange}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input name="name" className="form-input" value={form.name ?? ''} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" className="form-textarea" value={form.description ?? ''} onChange={handleChange} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Price (Rp)</label>
                <input name="price" type="number" min="0" className="form-input" value={form.price ?? ''} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Minimum Stock</label>
                <input name="minimum_stock" type="number" min="0" className="form-input" value={form.minimum_stock ?? ''} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select name="status" className="form-select" value={form.status ?? 'active'} onChange={handleChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab: Stock Movements */}
      {tab === 'movements' && (
        <div className="card" style={{ padding: 0 }}>
          {movements.length === 0 ? (
            <div className="state-container">
              <div className="state-icon">📊</div>
              <p className="state-title">No movements yet</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th style={{ textAlign: 'center' }}>Type</th>
                    <th style={{ textAlign: 'right' }}>Qty</th>
                    <th>Reference</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {formatDate(m.created_at)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${m.type === 'IN' ? 'badge-success' : m.type === 'OUT' ? 'badge-danger' : 'badge-warning'}`}>
                          {m.type}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: m.type === 'IN' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                        {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : '±'}{m.quantity}
                      </td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {m.reference_type ?? '—'}
                      </td>
                      <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {m.notes ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Adjust Stock */}
      {tab === 'adjust' && (
        <div className="card" style={{ maxWidth: 400 }}>
          <form onSubmit={handleAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Movement Type</label>
              <select className="form-select" value={adjType} onChange={(e) => setAdjType(e.target.value as typeof adjType)}>
                <option value="IN">IN — Add stock</option>
                <option value="OUT">OUT — Remove stock</option>
                <option value="ADJUSTMENT">ADJUSTMENT — Manual correction</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity *</label>
              <input
                type="number"
                min="1"
                className="form-input"
                placeholder="0"
                value={adjQty}
                onChange={(e) => setAdjQty(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input
                type="text"
                className="form-input"
                placeholder="Optional reason"
                value={adjNotes}
                onChange={(e) => setAdjNotes(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={adjSaving}>
              {adjSaving ? 'Processing…' : 'Apply Adjustment'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
