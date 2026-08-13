'use client';

import { usePathname } from 'next/navigation';

function getPageTitle(pathname: string): string {
  if (pathname === '/' || pathname === '/dashboard') return 'Dashboard';
  if (pathname.startsWith('/products'))   return 'Products';
  if (pathname.startsWith('/categories')) return 'Categories';
  if (pathname.startsWith('/customers'))  return 'Customers';
  if (pathname.startsWith('/orders'))     return 'Sales Orders';
  if (pathname.startsWith('/payments'))   return 'Payments';
  if (pathname.startsWith('/purchasing')) return 'Purchase Requests';
  if (pathname.startsWith('/automation')) return 'Automation Logs';
  return 'FlowERP';
}

export default function Topbar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="erp-topbar">
      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
        {title}
      </span>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* API Status indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.7rem', color: 'var(--color-text-faint)' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }} />
          API Connected
        </div>

        {/* Admin badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          padding: '0.3rem 0.625rem',
          borderRadius: 7,
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
          fontSize: '0.75rem',
          color: 'var(--color-text-muted)',
          fontWeight: 500,
        }}>
          <span style={{ fontSize: '1rem' }}>👤</span>
          Admin
        </div>
      </div>
    </header>
  );
}
