'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import type { Category, ProductForm } from '@/types';

const EMPTY_FORM: ProductForm = {
  category_id:   null,
  sku:           '',
  name:          '',
  description:   '',
  price:         '',
  stock:         '',
  minimum_stock: '',
  status:        'active',
};

export default function CreateProductPage() {
  const router = useRouter();
  const [form, setForm]           = useState<ProductForm>(EMPTY_FORM);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    categoryService.getAll().then((r) => setCategories(r.data));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await productService.create({
        ...form,
        price:         Number(form.price),
        stock:         Number(form.stock),
        minimum_stock: Number(form.minimum_stock),
        category_id:   form.category_id ? Number(form.category_id) : null,
      });
      router.push('/products');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Product</h1>
          <p className="page-subtitle">Create a new inventory item</p>
        </div>
        <Link href="/products" className="btn btn-secondary btn-sm">← Back</Link>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      <div className="card" style={{ maxWidth: 640 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">SKU *</label>
              <input
                name="sku"
                className="form-input text-mono"
                placeholder="e.g. LPT-001"
                value={form.sku}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category_id" className="form-select" value={form.category_id ?? ''} onChange={handleChange}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              name="name"
              className="form-input"
              placeholder="e.g. Logitech Mouse M330"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-textarea"
              placeholder="Optional product description"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Price (Rp) *</label>
              <input
                name="price"
                type="number"
                min="0"
                className="form-input"
                placeholder="0"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Initial Stock *</label>
              <input
                name="stock"
                type="number"
                min="0"
                className="form-input"
                placeholder="0"
                value={form.stock}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Minimum Stock *</label>
              <input
                name="minimum_stock"
                type="number"
                min="0"
                className="form-input"
                placeholder="0"
                value={form.minimum_stock}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select name="status" className="form-select" value={form.status} onChange={handleChange}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <hr className="divider" />

          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <Link href="/products" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
