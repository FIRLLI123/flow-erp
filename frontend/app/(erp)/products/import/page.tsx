'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { integrationService, type ExternalProductItem } from '@/services/integrationService';

function formatRupiah(n: number) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

export default function ImportProductsPage() {
  const [catalog, setCatalog]       = useState<ExternalProductItem[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [importing, setImporting]   = useState<number | null>(null);
  const [importedIds, setImportedIds] = useState<number[]>([]);
  const [search, setSearch]         = useState('');

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await integrationService.getExternalCatalog();
      setCatalog(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch external catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const handleImport = async (item: ExternalProductItem) => {
    setImporting(item.external_id);
    try {
      await integrationService.importProduct({
        external_id: item.external_id,
        title: item.title,
        description: item.description,
        price_idr: item.price_idr,
        category_name: item.category,
        initial_stock: 15,
        minimum_stock: 5,
      });

      setImportedIds((prev) => [...prev, item.external_id]);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to import product');
    } finally {
      setImporting(null);
    }
  };

  const filteredCatalog = catalog.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Import External Catalog</h1>
          <p className="page-subtitle">Fetch & transform products from External API (DummyJSON)</p>
        </div>
        <Link href="/products" className="btn btn-secondary btn-sm">
          ← Back to Products
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* Info Card */}
      <div className="card" style={{ marginBottom: '1.25rem', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.82rem', color: 'var(--color-text)' }}>
          <span style={{ fontSize: '1.2rem' }}>🌐</span>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--color-info)', marginBottom: '0.2rem' }}>
              Server-Side API Connection (Laravel HTTP Proxy)
            </div>
            <div>
              External API data is requested directly by Laravel backend from <code>https://dummyjson.com/products</code>, transformed into local schema fields (SKU generation, USD-to-IDR price conversion), and saved into your MySQL database with initial stock movement.
            </div>
          </div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="card" style={{ marginBottom: '1rem', padding: '0.875rem 1.25rem' }}>
        <input
          type="text"
          className="form-input"
          style={{ maxWidth: 300 }}
          placeholder="Filter catalog by name or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="state-container"><div className="spinner" /><p className="state-desc">Fetching external product catalog…</p></div>
        ) : filteredCatalog.length === 0 ? (
          <div className="state-container">
            <div className="state-icon">🌐</div>
            <p className="state-title">No products found in external catalog</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Suggested SKU</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Price (USD)</th>
                  <th style={{ textAlign: 'right' }}>Transformed Price (IDR)</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCatalog.map((item) => {
                  const isImported = importedIds.includes(item.external_id);
                  return (
                    <tr key={item.external_id}>
                      <td>
                        <code style={{ fontSize: '0.73rem', fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>
                          {item.suggested_sku}
                        </code>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{item.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--color-text-faint)' }} className="truncate">
                          {item.description}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-muted">{item.category}</span>
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                        ${item.price_usd}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--color-primary-light)' }}>
                        {formatRupiah(item.price_idr)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isImported ? (
                          <span style={{ color: 'var(--color-success)', fontWeight: 600, fontSize: '0.8rem' }}>
                            ✓ Imported
                          </span>
                        ) : (
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={importing === item.external_id}
                            onClick={() => handleImport(item)}
                          >
                            {importing === item.external_id ? 'Importing…' : '↓ Import'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
