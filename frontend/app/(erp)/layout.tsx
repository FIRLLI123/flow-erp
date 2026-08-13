import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FlowERP',
};

export default function ERPLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="erp-layout">
      <Sidebar />
      <div className="erp-main">
        <Topbar />
        <main className="erp-content">{children}</main>
      </div>
    </div>
  );
}
