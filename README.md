# FlowERP — Smart Order, Inventory & Replenishment System

Halo team reviewer, ini projek technical test saya untuk posisi Developer. 

Projek ini saya beri nama **FlowERP**. Fokus utamanya bukan cuma bikin CRUD sederhana di banyak tabel, tapi membangun satu **alur bisnis terintegrasi** (End-to-End Flow) dari Sales Order -> Payment -> Auto Stock Deduction -> Low Stock Detection -> Automated Purchase Request via n8n.

---

## 📌 Alur Bisnis Utama (Order to Replenishment)

```text
Sales Order (PENDING_PAYMENT)
       │
       ▼
Mock Payment Gateway (QRIS / VA / Transfer Bank)
       │
       ▼
Pembayaran Sukses (PAID)
       │
       ├─────────────────────────────────┐
       ▼                                 ▼
Status Order Berubah (PAID)       Stok Produk Berkurang
                                         │
                                         ▼
                                Catat Stock Movement (OUT)
                                         │
                                         ▼
                                Stok <= Minimum Threshold?
                                         │
                                         ▼
                                Automation Engine (n8n Webhook)
                                         │
                                         ▼
                                Auto Create Purchase Request (PR)
                                         │
                                         ▼
                                Restock / Receive Barang (Stock IN)
```

---

## 🏛️ Arsitektur Sistem

Aplikasi ini menggunakan arsitektur terpisah antara Frontend dan Backend (Decoupled Architecture):

```text
                             FlowERP
                                │
               ┌────────────────┴────────────────┐
               ▼                                 ▼
        Next.js Frontend                  Laravel Backend
         (Port: 3000)                      (Port: 8000)
               │                                 │
               │ REST API                        ├─────────────────┐
               ▼                                 ▼                 ▼
          User Browser                         MySQL          External API
                                             Database        (DummyJSON)
                                                 ▲
                                                 │ REST API
                                                 ▼
                                          n8n Automation
                                           (Port: 5678)
```

### Keputusan Teknis (Technical Decisions)
1. **Frontend-Backend Separated:** Frontend Next.js berkomunikasi murni via REST API ke Laravel. Frontend tidak pernah konek ke database MySQL secara langsung.
2. **Business Logic di Backend:** Perhitungan subtotal, pajak PPN 11%, potongan stok, dan validasi sisa stok dilakukan sepenuhnya di Laravel (tidak percaya data dari client).
3. **Database Transaction:** Proses pembayaran order, perubahan status, pemotongan stok, dan pencatatan history stok dibungkus dalam `DB::transaction()` agar jika ada error di salah satu step, data tidak menggantung.
4. **External API Proxy:** Integrasi API luar (DummyJSON) dipanggil lewat Laravel server-side, baru diteruskan ke frontend. Ini supaya transformasi data dan kredensial terlindungi di backend.
5. **n8n Automation:** Saat stok produk mencapai batas minimum, backend mengirim webhook ke n8n untuk otomatis bikin Purchase Request replenishment.

---

## 🛠️ Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend:** Laravel 8 REST API (PHP)
- **Database:** MySQL (InnoDB Engine)
- **Automation:** n8n (Webhook Workflow)
- **Payment:** Mock Payment Gateway (QRIS, Virtual Account, Bank Transfer)
- **External API:** DummyJSON Products API

---

## 📦 Modul Utama

1. **Dashboard Business Overview:** Ringkasan total omset, jumlah order, status stok barang, Business Health matrix, dan Action Center untuk notifikasi darurat.
2. **Inventory & Stock Movements:** CRUD Produk & Kategori, indikator otomatis LOW STOCK, serta audit trail riwayat keluar-masuk barang (`IN`, `OUT`, `ADJUSTMENT`).
3. **Customer Management:** Data pelanggan untuk transaksi Sales Order.
4. **Sales Order Management:** Pembuatan pesanan barang multi-item dengan kalkulasi otomatis dari backend.
5. **Mock Payment Gateway:** Simulasi pembayaran (QRIS, VA, Bank Transfer) yang otomatis memotong stok barang saat status berubah jadi PAID.
6. **Purchasing & Replenishment:** Daftar Purchase Request yang dibuat otomatis oleh n8n saat stok menipis, lengkap dengan tombol restock barang.
7. **Automation Logs:** History event log otomatisasi yang dijalankan oleh n8n.
8. **External Product Catalog Import:** Integrasi eksternal API untuk import catalog barang langsung ke database lokal.

---

## ⚙️ Cara Instalasi & Menjalankan Projek

### Prasyarat System
- PHP `>= 7.4` atau `>= 8.0`
- Composer
- Node.js `>= 18` & npm
- MySQL Server (Laragon / XAMPP / Native)

---

### Step 1: Buat Database MySQL
Buat database baru di MySQL dengan nama `flow-erp`:
```sql
CREATE DATABASE flow-erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### Step 2: Setup Backend (Laravel)

```bash
# 1. Masuk ke direktori backend
cd backend

# 2. Install dependensi composer
composer install

# 3. Pastikan konfigurasi .env sudah sesuai dengan MySQL lokal
# DB_DATABASE=flow_erp
# DB_USERNAME=root
# DB_PASSWORD=

# 4. Jalankan migration dan seeder data awal
php artisan migrate --seed

# 5. Jalankan server Laravel
php artisan serve --port=8000
```
Backend API berjalan di `http://localhost:8000/api`

---

### Step 3: Setup Frontend (Next.js)

```bash
# 1. Masuk ke direktori frontend
cd ../frontend

# 2. Install npm packages
npm install

# 3. Jalankan development server
npm run dev
```
Frontend berjalan di `http://localhost:3000`

---

### Step 4: Import Workflow n8n (Opsional)


1. File workflow sudah saya siapkan di `n8n/workflow.json`.
2. Import file tersebut ke instance n8n kamu.
3. Set variabel `N8N_WEBHOOK_URL=http://localhost:5678/webhook/stock-low` di file `backend/.env`.

*(Catatan: Jika n8n tidak dinyalakan, backend tetap memiliki fallback internal sehingga aplikasi tidak akan error, lalu pada node http jika gagal ke node tele/email/dll. maka dari node if bisa langsung ke telegram/email ).*

---

## 📑 Daftar Endpoint REST API

```text
GET    /api/health                       — Health check status API
GET    /api/dashboard                    — Ringkasan data dashboard & action center

GET    /api/products                     — Get daftar produk (?low_stock=true & ?search=)
POST   /api/products                     — Bikin produk baru
GET    /api/products/{id}                — Detail produk & history stock movement
PUT    /api/products/{id}                — Update produk
DELETE /api/products/{id}                — Hapus produk
POST   /api/products/{id}/adjust-stock   — Penyesuaian stok manual (IN/OUT/ADJUSTMENT)

GET    /api/categories                   — List kategori
POST   /api/categories                   — Bikin kategori baru

GET    /api/customers                    — List customer
POST   /api/customers                    — Bikin customer baru

GET    /api/orders                       — List sales order
POST   /api/orders                       — Bikin sales order baru
GET    /api/orders/{id}                  — Detail order

GET    /api/payments                     — History transaksi pembayaran
POST   /api/payments                     — Proses mock payment (trigger potong stok otomatis)

GET    /api/purchase-requests            — List purchase request
POST   /api/purchase-requests/{id}/complete — Selesaikan PR / Restock barang ke inventoris

GET    /api/integrations/products/external — Fetch katalog produk eksternal (DummyJSON)
POST   /api/integrations/products/import   — Import produk eksternal ke DB lokal

POST   /api/webhooks/stock-low           — Webhook endpoint otomatisasi n8n
GET    /api/automation-logs              — Log audit otomatisasi
```

---

## 🎬 Panduan Singkat Skenario Demo (5-10 Menit)

Jika ingin mencoba skenario integrasi penuh dari aplikasi ini:

1. **Buka Dashboard (`http://localhost:3000`):** Lihat Business Health score dan notifikasi Action Center.
2. **Cek Inventoris (`/products`):** Perhatikan produk `Logitech Mouse M330` (Stok: 3, Min Stok: 10 → Status: **LOW STOCK**).
3. **Buat Order Baru (`/orders/create`):**
   - Pilih Customer: `PT ABC Indonesia`
   - Pilih Produk: `Laptop Lenovo ThinkPad` (Qty: 2)
   - Klik **Create Sales Order**. Status order awal adalah `PENDING_PAYMENT`.
4. **Proses Pembayaran (`/payments`):**
   - Pilih metode `QRIS`, lalu klik **Confirm & Pay Now**.
   - Sistem akan mengubah status order jadi `PAID`, memotong stok barang, dan mencatat riwayat pemotongan stok.
5. **Cek Stock Movement (`/products/1`):** Di tab Movements, akan terlihat catatan stok keluar (`OUT -2`) akibat transaksi tadi.
6. **Cek Auto Replenishment (`/purchasing` & `/automation`):**
   - Otomatis muncul Purchase Request baru di modul Purchasing untuk produk yang stoknya habis/kurang.
   - Klik tombol **Receive & Restock** di Purchase Request untuk menerima barang. Stok akan otomatis bertambah kembali (`IN`).
7. **Import Katalog Eksternal (`/products/import`):**
   - Klik **Import External Catalog**, pilih produk dari DummyJSON API, lalu klik **Import**. Produk akan masuk ke inventoris lokal dengan SKU buatan otomatis dan konversi harga IDR.

---



Terima kasih atas kesempatannya! Jika ada pertanyaan terkait struktur kodenya, saya siap menjelaskannya saat tahap interview.

**Firlli - Fullstack Developer**
