'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dashboardService, type DashboardData } from '@/services/dashboardService';

function formatRupiah(n: number | string) {
  const val = typeof n === 'string' ? parseFloat(n) : n;
  if (isNaN(val)) return 'Rp 0';
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

export default function DashboardPage() {
  const [data, setData]       = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    dashboardService.getStats()
      .then((res) => setData(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="state-container">
        <div className="spinner" />
        <p className="state-desc">Loading ERP metrics & action center…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="alert alert-danger" style={{ margin: '1rem' }}>
        <span>⚠</span> {error || 'Dashboard unavailable'}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Dashboard</h1>
          <p className="page-subtitle">Real-time business health & order-to-cash observability</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/orders/create" className="btn btn-primary btn-sm">
            + New Order
          </Link>
        </div>
      </div>

      {/* 1. Summary Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>💰</div>
          <div className="stat-card-value">{formatRupiah(data.summary.total_revenue)}</div>
          <div className="stat-card-label">Total Paid Revenue</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>📋</div>
          <div className="stat-card-value">{data.summary.total_orders}</div>
          <div className="stat-card-label">Sales Orders Created</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: 'rgba(34, 197, 94, 0.15)' }}>📦</div>
          <div className="stat-card-value">{data.summary.total_products}</div>
          <div className="stat-card-label">Master Products</div>
        </div>

        <div className="stat-card" style={{ borderColor: data.summary.low_stock_count > 0 ? 'rgba(239, 68, 68, 0.4)' : undefined }}>
          <div className="stat-card-icon" style={{ background: 'rgba(239, 68, 68, 0.15)' }}>⚠️</div>
          <div className="stat-card-value" style={{ color: data.summary.low_stock_count > 0 ? 'var(--color-danger)' : 'var(--color-text)' }}>
            {data.summary.low_stock_count}
          </div>
          <div className="stat-card-label">Low Stock Alerts</div>
        </div>
      </div>

      {/* 2. Middle Row: Business Health & Action Center */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>

        {/* Business Health Bar */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Business Health Matrix</h2>
              <p className="card-subtitle">Operational efficiency scores</p>
            </div>
            <span className="badge badge-success">Live Engine</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
            {[
              { label: 'Inventory Health', pct: data.business_health.inventory, color: 'var(--color-success)' },
              { label: 'Sales Fulfillment', pct: data.business_health.sales, color: 'var(--color-primary-light)' },
              { label: 'Payment Settlement', pct: data.business_health.payment, color: 'var(--color-info)' },
              { label: 'Automation Engine', pct: data.business_health.automation, color: '#a855f7' },
            ].map((h) => (
              <div key={h.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.375rem' }}>
                  <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>{h.label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>{h.pct}%</span>
                </div>
                <div style={{ height: 8, background: 'var(--color-surface-2)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ width: `${h.pct}%`, height: '100%', background: h.color, borderRadius: 4, transition: 'width 0.5s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Center */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Action Center</h2>
              <p className="card-subtitle">System notifications requiring attention</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.action_center.length === 0 ? (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                ✓ All business operations running smoothly! No pending actions required.
              </div>
            ) : (
              data.action_center.map((act, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.75rem 0.875rem',
                    borderRadius: '8px',
                    background: act.type === 'WARNING' ? 'rgba(239, 68, 68, 0.08)' : act.type === 'INFO' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(34, 197, 94, 0.08)',
                    border: '1px solid ' + (act.type === 'WARNING' ? 'rgba(239, 68, 68, 0.2)' : act.type === 'INFO' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(34, 197, 94, 0.2)'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--color-text)' }}>{act.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.1rem' }}>{act.description}</div>
                  </div>
                  <Link href={act.action_link} className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap', marginLeft: '0.5rem' }}>
                    {act.action_label} →
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Bottom Row: Recent Orders & Automation Log Stream */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.25rem' }}>

        {/* Recent Sales Orders */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">Recent Sales Orders</h2>
            <Link href="/orders" className="text-primary" style={{ fontSize: '0.75rem', textDecoration: 'none', fontWeight: 600 }}>View All →</Link>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Order No</th>
                  <th>Customer</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_orders.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>No recent orders</td></tr>
                ) : (
                  data.recent_orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/orders/${o.id}`} style={{ textDecoration: 'none' }}>
                          <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-primary-light)', fontWeight: 600 }}>
                            {o.order_number}
                          </code>
                        </Link>
                      </td>
                      <td style={{ fontSize: '0.8rem', fontWeight: 500 }}>{o.customer?.name}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontSize: '0.82rem' }}>{formatRupiah(o.total)}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${o.status === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Automation Activity Log Stream */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">n8n Event Stream</h2>
            <Link href="/automation" className="text-primary" style={{ fontSize: '0.75rem', textDecoration: 'none', fontWeight: 600 }}>View Logs →</Link>
          </div>
          <div style={{ padding: '0.875rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.recent_automation.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.8rem', padding: '1rem' }}>
                No automation logs recorded yet
              </div>
            ) : (
              data.recent_automation.map((log) => (
                <div key={log.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.625rem' }}>
                  <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--color-danger)', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>
                    ⚡
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text)' }}>{log.event}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>{log.action}</div>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-text-faint)' }}>
                    {formatDate(log.created_at)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
