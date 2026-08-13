'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { paymentService } from '@/services/paymentService';
import { orderService } from '@/services/orderService';
import type { Payment, SalesOrder, PaymentMethod } from '@/types';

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

function PaymentsContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const orderIdParam = searchParams.get('order_id');

  const [payments, setPayments]       = useState<Payment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [processing, setProcessing]   = useState(false);
  const [successModal, setSuccessModal] = useState<{ payment: Payment; triggers: number } | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await paymentService.getAll();
      setPayments(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load payments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();

    if (orderIdParam) {
      orderService.getById(Number(orderIdParam))
        .then((res) => {
          if (res.data.status === 'PENDING_PAYMENT') {
            setSelectedOrder(res.data);
          }
        })
        .catch(() => {});
    }
  }, [orderIdParam, fetchPayments]);

  const handlePayNow = async () => {
    if (!selectedOrder) return;
    setProcessing(true);
    setError('');

    try {
      const res = await paymentService.process({
        sales_order_id: selectedOrder.id,
        payment_method: paymentMethod,
      });

      setSuccessModal({
        payment: res.data.payment,
        triggers: res.data.low_stock_triggers,
      });
      setSelectedOrder(null);
      fetchPayments();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Transaction history & payment processing</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Mock Payment Modal / Trigger Card */}
      {selectedOrder && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid var(--color-primary)', background: 'var(--color-surface-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <span className="badge badge-warning" style={{ marginBottom: '0.25rem' }}>Mock Payment Gateway</span>
              <h2 className="card-title">Pay Order #{selectedOrder.order_number}</h2>
              <p className="card-subtitle">Customer: {selectedOrder.customer?.name}</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedOrder(null)}>Cancel</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div>
              <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Select Payment Method</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {[
                  { id: 'QRIS', label: '📱 QRIS (Instant)' },
                  { id: 'VIRTUAL_ACCOUNT', label: '🏦 Virtual Account (BCA/Mandiri)' },
                  { id: 'BANK_TRANSFER', label: '💳 Bank Transfer' },
                ].map((m) => (
                  <label
                    key={m.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.625rem',
                      padding: '0.625rem 0.875rem',
                      borderRadius: '8px',
                      background: paymentMethod === m.id ? 'rgba(99, 102, 241, 0.15)' : 'var(--color-surface)',
                      border: paymentMethod === m.id ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id as PaymentMethod)}
                    />
                    {m.label}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'var(--color-surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem' }}>Total Payment Amount</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-primary-light)', marginBottom: '1rem' }}>
                {formatRupiah(selectedOrder.total)}
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
                disabled={processing}
                onClick={handlePayNow}
              >
                {processing ? 'Processing Payment…' : '✔ Confirm & Pay Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Result Modal Overlay */}
      {successModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="card" style={{ maxWidth: 440, width: '90%', textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>Payment Successful!</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
              Transaction ID: <code style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>{successModal.payment.transaction_number}</code>
            </p>

            <div style={{ background: 'var(--color-surface-2)', padding: '0.875rem', borderRadius: '8px', fontSize: '0.8rem', textAlign: 'left', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <div>✓ Order status updated to <span className="badge badge-success">PAID</span></div>
              <div>✓ Inventory stock deducted & audit log created</div>
              {successModal.triggers > 0 ? (
                <div style={{ color: 'var(--color-warning)', fontWeight: 600 }}>
                  ⚡ Low stock threshold reached! n8n webhook triggered ({successModal.triggers} items).
                </div>
              ) : (
                <div style={{ color: 'var(--color-text-muted)' }}>✓ All product stocks are healthy</div>
              )}
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => { setSuccessModal(null); router.push('/orders'); }}
            >
              Back to Orders
            </button>
          </div>
        </div>
      )}

      {/* Payments History Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Loading payments…</p></div>
        ) : payments.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">💳</div>
            <p className="state-title">No transactions recorded yet</p>
            <p className="state-desc">Payments are created when you process pending orders.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order No.</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th>Paid At</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-primary-light)' }}>
                        {p.transaction_number}
                      </code>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>
                        {p.salesOrder?.order_number}
                      </code>
                    </td>
                    <td style={{ fontWeight: 500 }}>{p.salesOrder?.customer?.name ?? '—'}</td>
                    <td>
                      <span className="badge badge-muted">{p.payment_method}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      {formatRupiah(p.amount)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-success">{p.status}</span>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                      {p.paid_at ? formatDate(p.paid_at) : '—'}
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

export default function PaymentsPage() {
  return (
    <Suspense fallback={<div className="state-container"><div className="spinner" /></div>}>
      <PaymentsContent />
    </Suspense>
  );
}
