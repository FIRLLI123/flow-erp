'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { ApiResponse, HealthData } from '@/types';

export default function DashboardPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [status, setStatus] = useState<'loading' | 'connected' | 'error'>('loading');

  useEffect(() => {
    api.get<ApiResponse<HealthData>>('/health')
      .then((res) => {
        setHealth(res.data.data);
        setStatus('connected');
      })
      .catch(() => {
        setStatus('error');
      });
  }, []);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Business overview & action center</p>
        </div>
      </div>

      {/* API Status Card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div>
            <p className="card-title">System Status</p>
            <p className="card-subtitle">Backend API connection</p>
          </div>
        </div>

        {status === 'loading' && (
          <div className="state-container" style={{ padding: '1.5rem' }}>
            <div className="spinner" />
            <p className="state-desc">Connecting to backend…</p>
          </div>
        )}

        {status === 'connected' && health && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.875rem',
              borderRadius: 8,
              background: 'rgba(34, 197, 94, 0.08)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              fontSize: '0.8rem',
              color: 'var(--color-success)',
              fontWeight: 600,
            }}>
              <span>✓</span>
              <span>Backend Connected</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
              <span style={{ color: 'var(--color-text)' }}>{health.app}</span>
              {' '}v{health.version}
              {' '}·{' '}
              <span className="badge badge-primary">{health.env}</span>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="alert alert-danger">
            <span>⚠</span>
            <div>
              <p style={{ fontWeight: 600 }}>Cannot connect to backend</p>
              <p style={{ fontSize: '0.75rem', marginTop: '0.2rem', opacity: 0.8 }}>
                Make sure Laravel is running at{' '}
                <code className="text-mono">{process.env.NEXT_PUBLIC_API_URL}</code>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Placeholder stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Revenue',  value: '—',  icon: '💰', color: '#6366f1' },
          { label: 'Sales Orders',   value: '—',  icon: '📋', color: '#3b82f6' },
          { label: 'Products',       value: '—',  icon: '📦', color: '#22c55e' },
          { label: 'Low Stock',      value: '—',  icon: '⚠️', color: '#f59e0b' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: `${stat.color}18` }}>
              {stat.icon}
            </div>
            <div className="stat-card-value">{stat.value}</div>
            <div className="stat-card-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Coming soon notice */}
      <div className="card">
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🚀</div>
          <p style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.375rem' }}>Phase 1 Complete</p>
          <p style={{ fontSize: '0.8rem' }}>
            Foundation is ready. Inventory module coming next.
          </p>
        </div>
      </div>
    </div>
  );
}
