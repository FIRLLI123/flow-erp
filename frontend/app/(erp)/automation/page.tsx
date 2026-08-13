'use client';

import { useEffect, useState } from 'react';
import { automationService } from '@/services/automationService';
import type { AutomationLog } from '@/types';

function formatDate(d: string) {
  return new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}

export default function AutomationPage() {
  const [logs, setLogs]       = useState<AutomationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    automationService.getLogs()
      .then((res) => setLogs(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load automation logs'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Automation Logs</h1>
          <p className="page-subtitle">n8n Event stream & replenishment audit trail</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Loading event logs…</p></div>
        ) : logs.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">⚡</div>
            <p className="state-title">No automation logs yet</p>
            <p className="state-desc">Event logs will be recorded when n8n or backend triggers automated actions.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Event</th>
                  <th>Product</th>
                  <th>Action</th>
                  <th>Reference</th>
                  <th>Triggered By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                      {formatDate(log.created_at)}
                    </td>
                    <td>
                      <span className="badge badge-danger">
                        {log.event}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {log.product?.name ?? '—'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text)' }}>
                      {log.action}
                    </td>
                    <td>
                      <code style={{ fontSize: '0.75rem', color: 'var(--color-primary-light)', fontFamily: 'monospace' }}>
                        {log.reference ?? '—'}
                      </code>
                    </td>
                    <td>
                      <span className="badge badge-primary">
                        {log.triggered_by}
                      </span>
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
