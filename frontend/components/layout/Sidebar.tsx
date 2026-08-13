'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const navigation: NavSection[] = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: '▦' },
    ],
  },
  {
    section: 'Transaction',
    items: [
      { label: 'Sales Orders', href: '/orders',     icon: '◈' },
      { label: 'Payments',     href: '/payments',   icon: '◎' },
      { label: 'Purchasing',   href: '/purchasing', icon: '◉' },
    ],
  },
  {
    section: 'Master Data',
    items: [
      { label: 'Products',   href: '/products',   icon: '◻' },
      { label: 'Categories', href: '/categories', icon: '◈' },
      { label: 'Customers',  href: '/customers',  icon: '◯' },
    ],
  },
  {
    section: 'Automation',
    items: [
      { label: 'Automation Logs', href: '/automation', icon: '⟳' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="erp-sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">F</div>
        <span className="sidebar-logo-text">FlowERP</span>
        <span className="sidebar-logo-badge">ERP</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navigation.map((section) => (
          <div key={section.section}>
            <p className="sidebar-section-label">{section.section}</p>
            {section.items.map((item) => {
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard' || pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-item ${isActive ? 'active' : ''}`}
                >
                  <span className="sidebar-item-icon">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '0.875rem 1.25rem',
        borderTop: '1px solid var(--color-border)',
        fontSize: '0.7rem',
        color: 'var(--color-text-faint)',
      }}>
        FlowERP v1.0.0
      </div>
    </aside>
  );
}
