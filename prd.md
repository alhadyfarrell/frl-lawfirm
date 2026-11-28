# Product Requirements Document (PRD) — FRL Construction Ltd Website

---

## ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

### 1. Nama Projek & Problem Statement
- **Nama Projek:** FRL Construction Ltd — Professional 5-Section One-Page Company Website (`frl-construction.vercel.app`)
- **Problem Statement:** Perusahaan konstruksi membutuhkan website profil perusahaan satu halaman (one-page) berbahasa Inggris penuh yang modern, kredibel, responsif di HP dan desktop, serta terhubung ke database cloud nyata (Neon PostgreSQL Singapore) untuk menangkap pesan konsultasi proyek (Contact Inquiries) dan mengelola informasi resmi perusahaan tanpa perlu mengubah kode sumber.

### 2. Peran Pengguna (User Roles)
1. **Pengunjung / Calon Klien (`Public Visitor`):**
   - Melihat profil perusahaan, pendekatan kerja, 6 layanan utama, keunggulan kompetitif, serta informasi registrasi resmi perusahaan.
   - Mengirim permintaan konsultasi / penawaran proyek melalui Contact Form dan langsung mendapatkan nomor tiket referensi otomatis (`INQ-YYYYMM-XXX`).
2. **Administrator Perusahaan (`Company Admin`):**
   - Mengakses portal `/admin` yang dilindungi password (`ADMIN_PASSWORD` di environment variable + cookie sesi HTTP-only).
   - Melihat, mencari, memfilter status, dan mempaginasi pesan masuk dari Contact Form (murni di backend).
   - Memperbarui status tindak lanjut pesan (`New`, `Reviewed`, `Replied`, `Archived`) serta mengubah detail informasi perusahaan (nama, alamat terdaftar, nomor registrasi, kontak, headline) yang langsung tampil dinamis di website utama.

### 3. Arsitektur & Lingkungan Kerja
- **Mode Eksekusi:** Mode Full Otomatis oleh Antigravity (`Zettbos Playbook v2.2`).
- **Frontend & Backend:** Next.js (App Router, TypeScript, Tailwind CSS) dalam satu repositori monolith yang terstruktur rapi (`src/app`, `src/components`, `src/db`).
- **Database:** Neon PostgreSQL Server **Singapore (`aws-ap-southeast-1`)** dengan Drizzle ORM (`drizzle-orm` + `@neondatabase/serverless`).
- **Hosting & Version Control:** GitHub Repository (`Public`) + Vercel Production Deployment (target domain: `frl-construction.vercel.app`, akan dicek ketersediaannya secara otomatis sebelum deploy).
- **Bahasa Konten Website:** 100% Bahasa Inggris profesional (untuk tampilan publik & portal admin).

### 4. Alur Kerja Aplikasi (User Flow)
1. **Pengunjung membuka halaman utama (`/`):**
   - Server Component (`force-dynamic`) memuat profil perusahaan, 6 layanan utama, dan 5 poin keunggulan langsung dari Neon PostgreSQL Singapore.
   - Pengunjung menavigasi 5 section utama melalui sticky navbar (desktop & hamburger drawer di mobile) atau tombol CTA:
     1. **Hero Section:** Branding `FRL Construction Ltd`, visual banner bertema konstruksi dengan kartu metrik melayang (terinspirasi dari referensi desain), headline profesional, pengantar singkat, dan tombol CTA `Request Consultation` yang menggulir halus ke Contact Us.
     2. **About Us:** Pengenalan perusahaan, gambaran kapabilitas proyek konstruksi penuh, serta 4 tahapan pendekatan kerja dalam tata letak timeline vertikal.
     3. **Our Services:** 6 kartu layanan utama dengan strip aksen amber-oranye dan rincian cakupan kerja.
     4. **Why Choose Us:** 5 keunggulan utama perusahaan pada section gelap beraksen perunggu/amber.
     5. **Contact Us & Official Footer:** Detail registrasi resmi perusahaan (`FRL Construction Ltd`, Registered Office Address, Company Registration Number, Email, Phone) di sebelah kiri + Contact Form interaktif di sebelah kanan + footer resmi perusahaan.
2. **Pengiriman Contact Form:**
   - Pengunjung mengisi `Full Name`, `Email`, `Phone`, `Service Required`, dan `Project Details` lalu klik `Send Inquiry`.
   - Frontend mengekstrak nilai primitif, mengunci tombol dengan indikator loading (`Anti-Button Deadlock`), lalu mengirim `POST /api/inquiries`.
   - Backend memvalidasi input, membangkitkan nomor tiket sekuensial `INQ-YYYYMM-XXX` di dalam transaksi aman anti-tabrakan, menyimpan ke Neon DB, dan mengembalikan nomor tiket.
   - UI menampilkan notifikasi toast/modal konfirmasi sukses (tanpa `alert()` bawaan browser).
3. **Alur Admin (`/admin`):**
   - Admin login menggunakan password -> `POST /api/admin/login`.
   - Admin memantau daftar inquiry dengan Search, Filter Status, dan Pagination berbasis `LIMIT` & `OFFSET` di backend, plus caching memori di sisi klien dengan invalidasi otomatis saat mutasi status atau update profil perusahaan.

### 5. Desain Basis Data (Neon PostgreSQL Singapore — Tanpa Underscore pada Nama Tabel)

#### A. Tabel `companyprofile`
| Nama Kolom | Tipe Data | Keterangan & Contoh Isi |
| :--- | :--- | :--- |
| `id` | `serial` (PK) | ID baris profil (`1`) |
| `companyname` | `text` | `"FRL Construction Ltd"` |
| `tagline` | `text` | `"Precision Built. Delivered On Schedule."` |
| `heroheadline` | `text` | `"BUILDING LANDMARKS WITH PRECISION & INTEGRITY"` |
| `herointro` | `text` | Pengantar singkat kemampuan konstruksi domestik & komersial |
| `heroctatext` | `text` | `"Request a Consultation"` |
| `aboutheading` | `text` | `"ENGINEERED FOR CERTAINTY FROM GROUNDWORK TO HANDOVER"` |
| `aboutintro` | `text` | Pengenalan perusahaan FRL Construction Ltd |
| `aboutcapability` | `text` | Gambaran kapabilitas proyek skala residensial & komersial |
| `registeredaddress` | `text` | Alamat kantor terdaftar resmi (dapat diubah di `/admin`) |
| `registrationnumber` | `text` | Nomor registrasi perusahaan resmi (dapat diubah di `/admin`) |
| `contactemail` | `text` | `"enquiries@frlconstruction.com"` |
| `contactphone` | `text` | `"+44 20 7946 0821"` |
| `officehours` | `text` | `"Mon – Fri, 08:00 – 18:00"` |
| `updatedat` | `timestamp` | Waktu pembaruan terakhir |

#### B. Tabel `services`
| Nama Kolom | Tipe Data | Keterangan & Contoh Isi |
| :--- | :--- | :--- |
| `id` | `serial` (PK) | ID layanan |
| `sortorder` | `integer` | Urutan tampil `1` s.d. `6` |
| `title` | `text` | Nama layanan (6 layanan utama: *Full-Scope Construction*, *Residential & Commercial Projects*, *Renovations & Refurbishments*, *Structural Alterations & Extensions*, *Property Development*, *Costing, Planning & Project Management*) |
| `categorytag` | `text` | Label kategori singkat (misal `"Core Build"`, `"Advisory"`) |
| `summary` | `text` | Ringkasan layanan |
| `highlights` | `text` | JSON array berisi poin-poin cakupan pekerjaan |
| `iconkey` | `text` | Kunci ikon SVG vektor |

#### C. Tabel `advantages`
| Nama Kolom | Tipe Data | Keterangan & Contoh Isi |
| :--- | :--- | :--- |
| `id` | `serial` (PK) | ID keunggulan |
| `sortorder` | `integer` | Urutan tampil `1` s.d. `5` |
| `title` | `text` | 5 poin keunggulan (*Professional Project Delivery*, *Domestic & Commercial Expertise*, *End-to-End Full Service*, *Structured Coordination*, *Uncompromising Quality Focus*) |
| `description` | `text` | Penjelasan nilai keunggulan |
| `metriclabel` | `text` | Sorotan metrik singkat (misal `"24h Response"`, `"100% Managed"`) |
| `iconkey` | `text` | Kunci ikon SVG vektor |

#### D. Tabel `inquiries`
| Nama Kolom | Tipe Data | Keterangan & Contoh Isi |
| :--- | :--- | :--- |
| `id` | `serial` (PK) | ID inquiry |
| `ticketcode` | `text` (Unique) | Kode unik sekuensial otomatis (`INQ-202611-001`) |
| `fullname` | `text` | Nama pengirim pesan |
| `email` | `text` | Email pengirim |
| `phone` | `text` | Nomor telepon pengirim |
| `serviceinterest` | `text` | Layanan yang dipilih |
| `message` | `text` | Detail kebutuhan proyek |
| `status` | `text` | `"New"`, `"Reviewed"`, `"Replied"`, `"Archived"` |
| `createdat` | `timestamp` | Timestamp masuk (UTC / diformat rapi) |

### 6. Aturan Validasi & Logika Khusus
1. **Generator Kode Tiket Sekuensial Anti-Tabrakan (`INQ-YYYYMM-XXX`):**
   - Dihitung murni di backend dengan memindai nomor urut `MAX + 1` pada prefix bulan berjalan (`INQ-YYYYMM-%`) di dalam transaksi / retry guard unik, sehingga tidak pernah duplikat meski ada data yang dihapus atau dua user mengirim formulir bersamaan.
2. **Search, Filter & Pagination Murni di Backend:**
   - Endpoint `GET /api/inquiries` menerima parameter `q`, `status`, `page`, dan `limit` dan mengeksekusi query `ILIKE` + `LIMIT` + `OFFSET` langsung di PostgreSQL.
3. **Proteksi Input & Anti-Freeze UI:**
   - Sanitasi & validasi panjang/format email di API route (`POST /api/inquiries`) sebelum insert ke DB.
   - Form menggunakan `e.preventDefault()`, mengekstrak primitif murni, dan memiliki `try/catch/finally` agar tombol kembali aktif bila request gagal.
4. **Seeding Idempoten & Non-Destruktif:**
   - Jika tabel `companyprofile`, `services`, atau `advantages` masih kosong saat inisialisasi awal, sistem mengisi data awal resmi `FRL Construction Ltd` secara otomatis tanpa menimpa data yang sudah diedit user.
5. **Kredensial Aman:**
   - `DATABASE_URL` dan `ADMIN_PASSWORD` disimpan di `.env.local` dan Vercel Environment Variables, tidak pernah di-hardcode di kode frontend.

### 7. Rencana Antarmuka & Adaptasi Desain Referensi (Anti-AI Human-Crafted)
Mengadaptasi estetika gambar referensi (`TALENTEDGE` layout) ke tema konstruksi profesional **FRL Construction Ltd**:
- **Palet Warna:**
  - Latar gelap utama (Hero & Why Choose Us): Obsidian/Charcoal (`#0B0A09`) dengan pendaran cahaya hangat perunggu/amber (`#9A4D10` -> `#D97706`) dan tekstur garis grid arsitektural tipis.
  - Latar terang selang-seling (About Us, Our Services, Contact Us): Putih bersih (`#FFFFFF`) & Warm Ivory (`#F7F5F2`) dengan teks Slate gelap (`#18181B`) dan aksen oranye-amber (`#D97706` / `#EA580C`).
- **Navigasi:** Sticky top navbar responsif dengan logo tipografi tegas di kiri, 4 link anchor section + link portal `/admin` di menu overflow/kanan, tombol CTA pill berbingkai tipis di kanan, serta mobile drawer rapi.
- **Tata Letak Kartu & Komponen:**
  - **Hero:** Split 2 kolom asimetris + gambar konstruksi + floating dark glass metric cards (`98% On-Schedule Handover`, `24h Consultation Response`, `Domestic & Commercial`) + tombol pill oranye dengan lingkaran panah putih.
  - **About Us:** Pengantar kiri/atas + timeline vertikal 4 tahap pendekatan kerja dengan garis & node amber.
  - **Our Services:** Grid responsif 3 kolom berisi 6 kartu putih berbingkai tipis dengan header visual, strip judul amber-oranye solid, dan daftar poin lingkup kerja.
  - **Why Choose Us:** Pita gelap beraksen perunggu dengan grid kartu keunggulan berikon SVG garis minimalis (tanpa emoji norak).
  - **Contact Us & Footer:** Grid 2 kolom (Detail Perusahaan Resmi di kiri, Contact Form di kanan) + Footer gelap resmi.
  - **Admin Dashboard (`/admin`):** Ringkasan metrik 3-kolom sejajar (anti-tumpuk vertikal), tabel responsif tanpa teks penting terpotong ellipsis, filter/search/pagination backend, export CSV, dan form editor profil perusahaan.

### 8. Kriteria Pengujian (User Verification Checklist)
- [ ] Seluruh 5 section halaman utama tampil penuh berbahasa Inggris dengan ritme visual sesuai gambar referensi di layar desktop maupun HP.
- [ ] Gambar banner konstruksi pada Hero dan kartu layanan tampil tajam tanpa broken image.
- [ ] Pengisian Contact Form di Section 5 berhasil menyimpan data ke database Neon Singapore dan menampilkan nomor tiket `INQ-YYYYMM-XXX`.
- [ ] Buka `/admin`, login dengan password admin, pesan yang baru dikirim langsung muncul di daftar inquiry, dapat dicari/difilter, dan statusnya dapat diubah.
- [ ] Perubahan nama perusahaan / alamat terdaftar / nomor registrasi di `/admin` langsung berubah di halaman utama (`/`).
- [ ] `npm run build` sukses tanpa error TypeScript maupun lint.

---

## ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

- **Status Proyek:** Selesai diimplementasikan dan lulus production build (`drizzle-kit push --force && next build`).
- **Konfigurasi Lingkungan Terverifikasi:**
  - Node.js `v26.13.1`, Git `2.56.1`, GitHub CLI (`alhadyfarrell`), Vercel CLI (`alhadyfarrell-6071`).
  - Database Aktif: Neon PostgreSQL Project `frosty-darkness-51410905`, Region **Singapore (`aws-ap-southeast-1`)**.
  - Visibilitas GitHub: `Public` (`frl-lawfirm`).
  - Target Domain Vercel: `frl-lawfirm.vercel.app`.
- **Skema Database Terkini (Aktif di Neon Singapore):**
  - `companyprofile`: profil resmi, headline, alamat terdaftar, nomor registrasi, email, telepon, jam operasional.
  - `services`: 6 layanan konstruksi utama (Full-Scope Construction, Residential & Commercial, Renovations & Refurbishments, Structural Alterations & Extensions, Property Development, Costing/Planning/Project Management).
  - `advantages`: 5 keunggulan perusahaan.
  - `inquiries`: pesan Contact Form dengan generator tiket sekuensial `INQ-YYYYMM-XXX`, status (`New`, `Reviewed`, `Replied`, `Archived`), dan timestamp.
- **Logika Bisnis & API Aktif:**
  - `POST /api/inquiries`: validasi input, generator tiket anti-tabrakan `INQ-YYYYMM-XXX`, simpan ke Neon.
  - `GET /api/inquiries`: search (`ILIKE`), filter status, pagination (`LIMIT` & `OFFSET`) murni di backend + dukungan export CSV (`?format=csv`).
  - `PATCH/DELETE /api/inquiries/[id]`: ubah status & hapus inquiry (dilindungi sesi admin HTTP-only).
  - `GET/PATCH /api/company`: baca & perbarui profil perusahaan secara dinamis + `revalidatePath("/")`.
  - Seeding idempoten otomatis di `src/db/seed.ts` saat tabel masih kosong.
- **Log Pembaruan Resmi:**
  - `2026-11-29`: Setup awal Next.js 16.4.6 + Tailwind CSS v4 + Drizzle ORM + Neon Singapore + 5-Section One-Page UI + Portal `/admin`.
