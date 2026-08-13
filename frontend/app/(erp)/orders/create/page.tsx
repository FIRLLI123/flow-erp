'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { customerService } from '@/services/customerService';
import { productService } from '@/services/productService';
import { orderService } from '@/services/orderService';
import type { Customer, Product, OrderItemForm } from '@/types';

function formatRupiah(n: number) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

export default function CreateOrderPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts]   = useState<Product[]>([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  const [customerId, setCustomerId] = useState<string>('');
  const [notes, setNotes]           = useState<string>('');
  const [items, setItems]           = useState<OrderItemForm[]>([
    { product_id: 0, quantity: 1 },
  ]);

  useEffect(() => {
    Promise.all([customerService.getAll(), productService.getAll()])
      .then(([custRes, prodRes]) => {
        setCustomers(custRes.data);
        setProducts(prodRes.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load options'))
      .finally(() => setLoading(false));
  }, []);

  const addItemRow = () => {
    setItems((prev) => [...prev, { product_id: 0, quantity: 1 }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof OrderItemForm, value: number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  // Calculations
  const calculateTotals = () => {
    let subtotal = 0;
    items.forEach((item) => {
      const p = products.find((prod) => prod.id === Number(item.product_id));
      if (p) {
        subtotal += p.price * item.quantity;
      }
    });
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const totals = calculateTotals();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerId) {
      setError('Please select a customer');
      return;
    }

    const validItems = items.filter((item) => item.product_id > 0 && item.quantity > 0);
    if (validItems.length === 0) {
      setError('Please select at least one valid product');
      return;
    }

    setSaving(true);
    try {
      const res = await orderService.create({
        customer_id: Number(customerId),
        notes,
        items: validItems.map((i) => ({
          product_id: Number(i.product_id),
          quantity: Number(i.quantity),
        })),
      });
      router.push(`/orders/${res.data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create sales order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner" />
        <p className="state-desc">Loading form options…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Sales Order</h1>
          <p className="page-subtitle">Create a customer order</p>
        </div>
        <Link href="/orders" className="btn btn-secondary btn-sm">
          ← Back
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
        {/* Left Column: Form & Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Customer Selection */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>Customer Details</h2>
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select
                className="form-select"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Items Table Form */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 className="card-title">Order Items</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addItemRow}>
                + Add Line Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {items.map((item, idx) => {
                const selectedProd = products.find((p) => p.id === Number(item.product_id));
                const lineSubtotal = selectedProd ? selectedProd.price * item.quantity : 0;

                return (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '3fr 1fr 1.5fr 40px',
                      gap: '0.75rem',
                      alignItems: 'center',
                      background: 'var(--color-surface-2)',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="form-group">
                      <select
                        className="form-select"
                        value={item.product_id}
                        onChange={(e) => handleItemChange(idx, 'product_id', Number(e.target.value))}
                        required
                      >
                        <option value={0}>Select product…</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                            {p.name} (Stock: {p.stock}) — {formatRupiah(p.price)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <input
                        type="number"
                        min="1"
                        max={selectedProd ? selectedProd.stock : 9999}
                        className="form-input"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                        required
                      />
                    </div>

                    <div style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.85rem' }}>
                      {formatRupiah(lineSubtotal)}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ padding: '0.4rem 0.6rem' }}
                        disabled={items.length <= 1}
                        onClick={() => removeItemRow(idx)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <div className="form-group">
              <label className="form-label">Order Notes</label>
              <textarea
                className="form-textarea"
                placeholder="Optional notes or instructions…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>Summary</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Subtotal</span>
                <span>{formatRupiah(totals.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Tax (11%)</span>
                <span>{formatRupiah(totals.tax)}</span>
              </div>
              <hr className="divider" style={{ margin: '0.25rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--color-primary-light)' }}>{formatRupiah(totals.total)}</span>
              </div>
            </div>

            <hr className="divider" />

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={saving}
            >
              {saving ? 'Creating Order…' : 'Create Sales Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
