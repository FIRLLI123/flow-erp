'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { orderService } from '@/services/orderService';
import type { SalesOrder, OrderStatus } from '@/types';

function formatRupiah(n: number | string) {
  const val = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(val)) return 'Rp 0';
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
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

export default function OrdersPage() {
  const [orders, setOrders]   = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await orderService.getAll({
        search: search || undefined,
        status: filterStatus || undefined,
      });
      setOrders(res.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const pending = orders.filter((o) => o.status === 'PENDING_PAYMENT').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales Orders</h1>
          <p className="page-subtitle">
            {orders.length} orders
            {pending > 0 && (
              <span style={{ color: 'var(--color-warning)', marginLeft: '0.5rem' }}>
                · {pending} pending payment
              </span>
            )}
          </p>
        </div>
        <Link href="/orders/create" className="btn btn-primary btn-sm">
          + New Order
        </Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: 220 }}
            placeholder="Search order no. or customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            style={{ maxWidth: 180 }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
            <option value="PAID">Paid</option>
            <option value="COMPLETED">Completed</option>
            <option value="DRAFT">Draft</option>
          </select>
          {(search || filterStatus) && (
            <button className="btn btn-secondary btn-sm"
              onClick={() => { setSearch(''); setFilterStatus(''); }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}><span>⚠</span> {error}</div>}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Loading orders…</p></div>
        ) : orders.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">📋</div>
            <p className="state-title">No orders found</p>
            <Link href="/orders/create" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>
              + New Order
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Order No.</th>
                  <th>Customer</th>
                  <th style={{ textAlign: 'center' }}>Items</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-primary-light)' }}>
                        {order.order_number}
                      </code>
                    </td>
                    <td style={{ fontWeight: 500 }}>{order.customer?.name ?? '—'}</td>
                    <td style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                      {order.items_count ?? '—'}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      {formatRupiah(order.total)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[order.status]}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                      {formatDate(order.created_at)}
                    </td>
                    <td>
                      <Link href={`/orders/${order.id}`} className="btn btn-secondary btn-sm">
                        View
                      </Link>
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
