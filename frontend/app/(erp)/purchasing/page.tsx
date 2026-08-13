'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { purchaseService } from '@/services/purchaseService';
import type { PurchaseRequest, PRStatus } from '@/types';

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const STATUS_BADGE: Record<PRStatus, string> = {
  DRAFT:     'badge-muted',
  REQUESTED: 'badge-warning',
  COMPLETED: 'badge-success',
};

export default function PurchasingPage() {
  const [requests, setRequests] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [fulfilling, setFulfilling] = useState<number | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await purchaseService.getAll();
      setRequests(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load purchase requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleComplete = async (id: number, reqNum: string) => {
    if (!confirm(`Fulfill & Restock Inventory for ${reqNum}? Stock will be added to products automatically.`)) return;
    setFulfilling(id);
    try {
      await purchaseService.complete(id);
      fetchRequests();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to complete PR');
    } finally {
      setFulfilling(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'REQUESTED').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchase Requests</h1>
          <p className="page-subtitle">
            Automated stock replenishment requests
            {pendingCount > 0 && (
              <span style={{ color: 'var(--color-warning)', marginLeft: '0.5rem' }}>
                · {pendingCount} pending fulfillment
              </span>
            )}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Info Banner */}
      <div className="card" style={{ marginBottom: '1.25rem', background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.82rem', color: 'var(--color-text)' }}>
          <span style={{ fontSize: '1.2rem' }}>🤖</span>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--color-primary-light)', marginBottom: '0.2rem' }}>
              n8n Smart Replenishment Engine
            </div>
            <div>
              When an order payment is confirmed and inventory stock falls below minimum threshold, n8n automatically calculates optimal reorder quantity and generates a <b>Purchase Request</b> here.
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Loading purchase requests…</p></div>
        ) : requests.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">🔄</div>
            <p className="state-title">No purchase requests created yet</p>
            <p className="state-desc">Automated PRs will appear here when inventory reaches low stock.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Request No.</th>
                  <th>Reason / Trigger</th>
                  <th>Items Requested</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th>Created At</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-primary-light)', fontWeight: 700 }}>
                        {r.request_number}
                      </code>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text)', maxWidth: 300 }}>
                      {r.reason ?? 'Automated Stock Replenishment'}
                    </td>
                    <td>
                      {r.items?.map((item) => (
                        <div key={item.id} style={{ fontSize: '0.78rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--color-primary-light)' }}>+{item.quantity} Qty</span> — {item.product?.name}
                        </div>
                      ))}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[r.status]}`}>{r.status}</span>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>
                      {formatDate(r.created_at)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {r.status === 'REQUESTED' ? (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={fulfilling === r.id}
                          onClick={() => handleComplete(r.id, r.request_number)}
                        >
                          {fulfilling === r.id ? 'Restocking…' : '📦 Receive & Restock'}
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>
                          ✓ Stock Received
                        </span>
                      )}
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
