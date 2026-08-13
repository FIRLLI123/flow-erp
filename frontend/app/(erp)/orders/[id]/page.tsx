'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { orderService } from '@/services/orderService';
import type { SalesOrder, OrderStatus } from '@/types';

function formatRupiah(n: number | string) {
  const val = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(val)) return 'Rp 0';
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  DRAFT:           'badge-muted',
  PENDING_PAYMENT: 'badge-warning',
  PAID:            'badge-success',
  COMPLETED:       'badge-primary',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  DRAFT:           'Draft',
  PENDING_PAYMENT: 'Pending Payment',
  PAID:            'Paid',
  COMPLETED:       'Completed',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder]     = useState<SalesOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    orderService.getById(Number(id))
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner" />
        <p className="state-desc">Loading order details…</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="state-container">
        <div className="state-icon">📋</div>
        <p className="state-title">Order not found</p>
        <Link href="/orders" className="btn btn-secondary btn-sm">← Back to Orders</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.25rem' }}>
            <code style={{ fontSize: '0.85rem', color: 'var(--color-primary-light)', fontFamily: 'monospace', fontWeight: 700 }}>
              {order.order_number}
            </code>
            <span className={`badge ${STATUS_BADGE[order.status]}`}>
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          <h1 className="page-title">Sales Order Details</h1>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {order.status === 'PENDING_PAYMENT' && (
            <Link href={`/payments?order_id=${order.id}`} className="btn btn-primary btn-sm">
              💳 Process Payment
            </Link>
          )}
          <Link href="/orders" className="btn btn-secondary btn-sm">
            ← Back to Orders
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
        {/* Left Column: Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)' }}>
              <h2 className="card-title">Order Items</h2>
            </div>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: 'right' }}>Price</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{item.product?.name ?? 'Product'}</div>
                        <code style={{ fontSize: '0.72rem', color: 'var(--color-text-faint)', fontFamily: 'monospace' }}>
                          {item.product?.sku}
                        </code>
                      </td>
                      <td style={{ textAlign: 'right', fontSize: '0.82rem' }}>
                        {formatRupiah(item.price)}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>
                        {item.quantity}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {formatRupiah(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {order.notes && (
            <div className="card">
              <h2 className="card-title" style={{ marginBottom: '0.5rem' }}>Notes</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{order.notes}</p>
            </div>
          )}
        </div>

        {/* Right Column: Customer Info & Financial Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Customer Info */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>Customer</h2>
            <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{order.customer?.name}</div>
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>{order.customer?.code}</div>
              {order.customer?.email && (
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>✉ {order.customer.email}</div>
              )}
              {order.customer?.phone && (
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>📞 {order.customer.phone}</div>
              )}
              {order.customer?.address && (
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem', marginTop: '0.25rem' }}>
                  🏢 {order.customer.address}
                </div>
              )}
            </div>
          </div>

          {/* Payment Status Summary */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '0.875rem' }}>Order Summary</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Created At</span>
                <span style={{ fontSize: '0.78rem' }}>{formatDate(order.created_at)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Subtotal</span>
                <span>{formatRupiah(order.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Tax (11%)</span>
                <span>{formatRupiah(order.tax)}</span>
              </div>
              <hr className="divider" style={{ margin: '0.25rem 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>
                <span>Total</span>
                <span style={{ color: 'var(--color-primary-light)' }}>{formatRupiah(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
