# 🐻 Fazbear Archives (Fullstack)
> *"Another Night. Another Shift. Stay Alert."*

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)

**Fazbear Archives** adalah aplikasi web fullstack **Security Management System** bertema dark industrial yang terinspirasi dari *Five Nights at Freddy's (FNAF)*. Aplikasi ini berfungsi sebagai terminal pengawasan shift malam untuk mendata entitas animatronic melalui REST API **NestJS** dengan penyimpanan persisten **PostgreSQL & Prisma ORM**, mengelola pemulihan data lewat **Trash Bin**, memantau denah fasilitas, serta menghubungkan kamera HP via USB sebagai feed CCTV.

---

## 📋 Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| 🔐 **Simulated Login & Profile** | Login petugas shift malam, pop-up profil kredensial, dan log out. |
| 🗂️ **Archives (CRUD PostgreSQL)** | Pencatatan entitas animatronic (`name`, `form`, `seriesGame`, `threatLevel`, `status`, `isPossessed`, `behaviorNote`, `imageUrl`) tersimpan permanen di PostgreSQL. |
| 🗑️ **Trash Bin (Soft Delete)** | Penghapusan sementara (`isDeleted`), pemulihan data (*Restore*), hapus permanen satuan, dan kosongkan Trash Bin. |
| 🎮 **Series & 📖 Story Game** | Katalog seri FNAF yang terbuka otomatis saat entitas tercatat di Archives, serta progress bar pembukaan arsip lore (target 10 entitas). |
| 🛠️ **Tools & 🗺️ Facility Map** | Manajemen peralatan pertahanan (*counter tools*) dan denah interaktif fasilitas yang menyala otomatis sesuai data Archives. |
| 📷 **CCTV Feed & 🔋 Office Power** | Stream kamera HP via USB (mode Night Vision & Snapshot) serta sinkronisasi baterai perangkat secara *real-time*. |

---

## ⚙️ Arsitektur & Endpoint API

* **Frontend:** React.js, Vite, Tailwind CSS, Fetch API, MediaDevices API, Battery Status API.
* **Backend & Database:** NestJS, TypeScript, Prisma ORM v7 (`@prisma/adapter-pg`), PostgreSQL (`fazbear_archives`), global `ValidationPipe` (`class-validator`), serta penanganan error `409 Conflict` & `404 Not Found`.

### Daftar Endpoint (`/animatronics`)
* **Active Archives:** `GET /animatronics`, `GET /animatronics/:id`, `POST /animatronics`, `PATCH /animatronics/:id`, `DELETE /animatronics/:id`
* **Trash Bin:** `GET /animatronics/trash/all`, `POST /animatronics/trash/:id/restore`, `DELETE /animatronics/trash/:id`, `DELETE /animatronics/trash/empty`

---

## 📁 Struktur Project

```text
fazbear-system-fullstacks/
├── backend/                  # REST API (NestJS + Prisma 7 + PostgreSQL)
│   ├── prisma/               # schema.prisma & riwayat migrasi
│   ├── src/
│   │   ├── animatronics/     # Controller, Service, DTO & Entity
│   │   ├── prisma/           # PrismaModule & PrismaService (PrismaPg)
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env                  # Koneksi DATABASE_URL PostgreSQL
│   └── prisma7.config.ts
├── frontend/                 # Web App (React + Vite + Tailwind CSS)
│   └── src/components/       # Komponen halaman & modal fitur
├── docs/screenshots/         # Dokumentasi pengujian Database, API & UI
└── README.md
```

---

## 🚀 Cara Menjalankan

### 1. Setup Database & Backend (NestJS)
Buat database PostgreSQL bernama **`fazbear_archives`**, lalu jalankan:
```bash
cd backend
npm install
```
Buat file `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/fazbear_archives?schema=public"
```
Jalankan migrasi Prisma dan server backend (`http://localhost:3000`):
```bash
npx prisma migrate dev
npx prisma generate
npm run start:dev
```

### 2. Jalankan Frontend (React + Vite)
Buka terminal baru dari root folder proyek:
```bash
cd frontend
npm install
npm run dev
```
Akses aplikasi di **`http://localhost:5173`**.

---

## 📸 Dokumentasi Pengujian

* **Database & Setup:** `docs/screenshots/01-setup-nestjs.png`, `docs/screenshots/01b-postgres-table.png`
* **REST Client CRUD & Trash:** `02-rest-get-all.png` s.d. `06-rest-delete.png`
* **Validasi & Error (`409`, `404`, `400`):** `07-rest-error-conflict-409.png` s.d. `09-rest-error-validation-400.png`
* **Fullstack UI:** `10-fe-create.png`, `11-fe-update.png`, `12-fe-delete.png`

---

<p align="center">
  <strong>FAZBEAR ARCHIVES</strong> — <em>"Another Night. Another Shift. Stay Alert."</em>
</p>
