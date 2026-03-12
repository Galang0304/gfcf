# GFCF Edukasi & Monitor

Aplikasi web untuk **pendampingan diet GFCF (Gluten-Free, Casein-Free)** bagi orang tua anak dengan Autisme & ADHD. Dilengkapi modul edukasi, jurnal harian, rotasi menu, dan monitoring oleh admin/psikolog.

**Berbasis pendekatan Islami** — menggabungkan ilmu nutrisi dengan nilai Sabar, Amanah, dan Halal-Thayyib.

---

## Fitur Utama

### Orang Tua (Parent)
- 📖 **Edukasi** — Baca modul tentang diet GFCF, Gut-Brain Axis, dll
- 📝 **Jurnal Harian** — Catat makanan, kepatuhan diet, perilaku, kondisi fisik anak
- 📊 **Monitor** — Grafik kepatuhan mingguan otomatis dari jurnal
- 🔄 **Rotasi Menu** — Panduan menu 4 minggu yang diatur admin/psikolog
- ✅ **Checklist** — Checklist implementasi harian diet GFCF
- 👶 **Profil Anak** — Biodata, diagnosis, alergi

### Admin / Psikolog
- 👥 **Dashboard** — Lihat semua keluarga terdaftar
- 📋 **Monitor Jurnal** — Lihat jurnal tiap keluarga, analisis perilaku, kondisi fisik, penyimpangan
- 📖 **Kelola Modul** — Tambah/edit/hapus modul edukasi (support PDF)
- 🔄 **Atur Rotasi** — Buat menu rotasi per keluarga (4 minggu × 7 hari × 4 waktu makan)

---

## Prasyarat (Install Dulu)

| Software | Link Download | Keterangan |
|----------|---------------|------------|
| **XAMPP** | https://www.apachefriends.org/ | Untuk MySQL/MariaDB |
| **Node.js** (v18+) | https://nodejs.org/ | Pilih versi LTS |
| **Git** | https://git-scm.com/ | Untuk clone repository |

---

## Cara Install (Langkah demi Langkah)

### 1. Nyalakan XAMPP
1. Buka **XAMPP Control Panel**
2. Klik **Start** pada **MySQL**
3. Pastikan status MySQL menjadi **hijau/running**

### 2. Clone Repository
```bash
git clone https://github.com/Galang0304/gfcf.git
cd gfcf
```

### 3. Jalankan Setup Otomatis
**Klik 2x pada file `setup.bat`** atau jalankan di terminal:
```bash
setup.bat
```

Script ini akan otomatis:
- ✅ Cek Node.js & MySQL sudah jalan
- ✅ Buat file konfigurasi `.env`
- ✅ Install semua dependensi (frontend + backend)
- ✅ Buat database `gfcf_monitor`
- ✅ Buat semua tabel yang dibutuhkan
- ✅ Buat 1 akun **Admin** default

### 4. Jalankan Aplikasi
**Klik 2x pada file `start-app.bat`** atau jalankan di terminal:
```bash
start-app.bat
```

### 5. Buka di Browser
```
http://localhost:3000
```

---

## Akun Default

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@gfcf.com` | `admin123` |

> ⚠️ **Penting:** Ganti password admin setelah login pertama kali!

Akun **Orang Tua** dibuat melalui halaman **Daftar** di aplikasi.

---

## Menjalankan Manual (Tanpa .bat)

Jika tidak mau pakai file `.bat`, bisa jalankan manual:

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run migrate
npm start
```

### Terminal 2 — Frontend
```bash
npm install
npm run dev
```

---

## Struktur Folder

```
gfcf/
├── setup.bat              # Script setup database otomatis
├── start-app.bat          # Script jalankan aplikasi
├── package.json           # Dependensi frontend
├── vite.config.ts         # Konfigurasi Vite
├── App.tsx                # Komponen utama React
├── api.ts                 # API helper (frontend → backend)
├── types.ts               # TypeScript types
├── constants.ts           # Data statis (spiritual gems, food guide)
├── components/
│   ├── Login.tsx           # Halaman login & registrasi
│   ├── AdminDashboard.tsx  # Dashboard admin (orang tua, modul, rotasi)
│   ├── DailyJournal.tsx    # Jurnal harian + tren analisis
│   ├── ProgressChart.tsx   # Grafik kepatuhan mingguan
│   ├── RotationMenu.tsx    # Tampilan rotasi menu (parent)
│   ├── FoodGuide.tsx       # Panduan substitusi makanan
│   ├── FoodSearch.tsx      # Pencarian makanan
│   ├── ModuleCard.tsx      # Kartu modul edukasi
│   ├── ChildBiodataForm.tsx# Form biodata anak
│   ├── ImplementationChecklist.tsx
│   └── BottomNav.tsx       # Navigasi bawah
├── backend/
│   ├── .env.example        # Template konfigurasi database
│   ├── package.json        # Dependensi backend
│   └── src/
│       ├── index.js        # Server Express.js (port 3001)
│       ├── db.js           # Koneksi MySQL pool
│       ├── middleware.js   # JWT auth middleware
│       ├── migrate.js      # Setup database & tabel + seed admin
│       └── routes/
│           ├── auth.js     # Login, Register
│           ├── journal.js  # CRUD jurnal harian
│           ├── biodata.js  # CRUD biodata anak
│           ├── checklist.js# Checklist harian
│           ├── admin.js    # Admin: lihat data orang tua
│           ├── modules.js  # CRUD modul edukasi
│           └── rotation.js # Rotasi menu per keluarga
```

---

## Konfigurasi Database

File `backend/.env` (otomatis dibuat dari `.env.example`):

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=gfcf_monitor
DB_PORT=3306
JWT_SECRET=gfcf-secret-key-change-this-in-production
PORT=3001
```

- Jika MySQL XAMPP pakai password, ubah `DB_PASSWORD`
- Jika port MySQL bukan 3306, ubah `DB_PORT`
- Untuk production, **ganti `JWT_SECRET`** dengan string acak yang panjang

---

## Troubleshooting

### MySQL tidak bisa connect
- Pastikan XAMPP MySQL sudah **Start** (hijau)
- Cek port 3306 tidak dipakai aplikasi lain
- Jika pakai password MySQL, update di `backend/.env`

### Port 3001 sudah dipakai
- Ubah `PORT=3001` di `backend/.env` ke port lain (misal 3002)

### Error saat `npm install`
- Pastikan Node.js sudah terinstall: `node -v`
- Coba hapus `node_modules` lalu install ulang:
  ```bash
  rmdir /s /q node_modules
  npm install
  ```

### Database sudah ada, mau reset
- Buka phpMyAdmin (`http://localhost/phpmyadmin`)
- Drop database `gfcf_monitor`
- Jalankan ulang: `cd backend && npm run migrate`

---

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Backend | Express.js, Node.js |
| Database | MySQL / MariaDB (XAMPP) |
| Auth | JWT + bcrypt |
| Charts | Recharts |
| Icons | Lucide React |

---

## Lisensi

Dibuat untuk keperluan edukasi dan pendampingan keluarga anak berkebutuhan khusus.
