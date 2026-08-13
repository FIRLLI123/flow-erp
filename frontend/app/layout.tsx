import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'FlowERP — Smart Order, Inventory & Replenishment',
    template: '%s | FlowERP',
  },
  description:
    'FlowERP is a lightweight ERP platform demonstrating an integrated Order-to-Cash and Inventory Replenishment workflow.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
