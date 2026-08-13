'use client';

import { useEffect, useState, useCallback } from 'react';
import { customerService } from '@/services/customerService';
import type { Customer, CustomerForm } from '@/types';

const EMPTY_FORM: CustomerForm = { code: '', name: '', email: '', phone: '', address: '' };

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [search, setSearch]       = useState('');
  const [showForm, setShowForm]   = useState(false);
  const [editId, setEditId]       = useState<number | null>(null);
  const [form, setForm]           = useState<CustomerForm>(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerService.getAll({ search: search || undefined });
      setCustomers(res.data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError('');
  };

  const openEdit = (c: Customer) => {
    setEditId(c.id);
    setForm({ code: c.code, name: c.name, email: c.email ?? '', phone: c.phone ?? '', address: c.address ?? '' });
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editId) {
        const res = await customerService.update(editId, form);
        setCustomers((prev) => prev.map((c) => c.id === editId ? res.data : c));
      } else {
        const res = await customerService.create(form);
        setCustomers((prev) => [...prev, res.data]);
      }
      setShowForm(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer: Customer) => {
    if (!confirm(`Delete "${customer.name}"?`)) return;
    setDeleting(customer.id);
    try {
      await customerService.delete(customer.id);
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">{customers.length} customers</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openCreate}>
          + Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem 1.25rem' }}>
        <input
          type="text"
          className="form-input"
          style={{ maxWidth: 300 }}
          placeholder="Search name, code, or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Inline form */}
      {showForm && (
        <div className="card" style={{ marginBottom: '1rem', maxWidth: 560 }}>
          <p className="card-title" style={{ marginBottom: '1rem' }}>
            {editId ? 'Edit Customer' : 'New Customer'}
          </p>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Code *</label>
                <input className="form-input text-mono" placeholder="CUST-001" value={form.code}
                  onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" placeholder="PT ABC Indonesia" value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" placeholder="email@company.com" value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="021-5550001" value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" placeholder="Street address" value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving…' : editId ? 'Save Changes' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Loading…</p></div>
        ) : customers.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">👥</div>
            <p className="state-title">No customers found</p>
            <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Add Customer</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th style={{ textAlign: 'center' }}>Orders</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><code style={{ fontSize: '0.73rem', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>{c.code}</code></td>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{c.email ?? '—'}</td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{c.phone ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-primary">{c.sales_orders_count ?? 0}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                        <button className="btn btn-danger btn-sm" disabled={deleting === c.id}
                          onClick={() => handleDelete(c)}>
                          {deleting === c.id ? '…' : 'Del'}
                        </button>
                      </div>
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
