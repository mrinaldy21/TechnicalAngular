# HR Backoffice — Employee Management

Aplikasi web manajemen karyawan (**HR Backoffice**) berbasis **Angular 22** dengan arsitektur *Standalone Components*, *Signals*, *Reactive Forms*, dan *lazy-loaded routes*.

## Fitur Utama

1. **Login Page (`/login`)**
   - Validasi input wajib (`username` dan `password`) serta autentikasi fungsional (*demo mode*).
2. **Daftar Karyawan (`/employees`)**
   - Menampilkan **105 data dummy karyawan** dengan kolom nomor urut (`No.`) yang mengikuti *pagination* aktif.
   - *Sorting* (`Username`, `Nama Lengkap`, `Grup`, `Gaji Pokok`), *searching* + filter grup dengan aturan **AND**, serta pilihan jumlah data per halaman (`10`, `25`, `50`).
   - Kolom aksi **Edit** dan **Delete** dengan notifikasi visual yang berbeda (kuning untuk Edit, merah untuk Delete).
   - Tampilan **Mobile Compact Employee List** (`<= 768px`) dengan menu kontekstual `⋮`.
3. **Tambah Karyawan (`/employees/add`)**
   - Formulir dengan seluruh 9 atribut wajib (`username`, `firstName`, `lastName`, `email`, `birthDate`, `basicSalary`, `status`, `group`, `description`).
   - Validasi format email, `birthDate` maksimal hari ini, `basicSalary` numerik, serta dropdown `group` dengan *search textbox* (10 grup).
4. **Detail Karyawan (`/employees/:username`)**
   - Menampilkan detail karyawan dengan format mata uang Rupiah (`Rp. xx.xxx,xx`) dan tanggal terformat, serta tombol **OK** untuk kembali ke Daftar Karyawan tanpa menghilangkan *state* pencarian/filter sebelumnya.

## Technology Stack

- **Angular:** `^22.3.0` (`@angular/core`, `@angular/common`, `@angular/forms`, `@angular/router`)
- **Angular CLI / Build:** `^22.3.1`
- **TypeScript:** `~6.0.2`
- **Unit Testing:** `vitest ^5.0.0` (melalui `ng test`)

## Persyaratan & Cara Menjalankan

- **Node.js:** v20+ / v22+
- **Package Manager:** `npm`

1. **Instalasi dependensi:**
   ```bash
   npm install
   ```
2. **Menjalankan development server:**
   ```bash
   npm start
   ```
   Akses `http://localhost:4200/` di browser.
3. **Production build:**
   ```bash
   npm run build
   ```
4. **Menjalankan unit test:**
   ```bash
   npm test -- --watch=false
   ```

## Catatan & Keterbatasan

- **Demo Authentication (`SEC-AUTH-001`):** Autentikasi menggunakan kredensial *hardcoded* di sisi klien (`AuthService`) untuk keperluan demo *Technical Assessment* (Username: `admin.hr`, Password: `admin1234`) dan bukan untuk lingkungan produksi.
- **Known Build Warning (`EXC-001`):** `employee-list.component.ts` memiliki ukuran style `5.47 kB` (di atas budget default `4.00 kB`) karena menampung layout desktop table dan mobile compact list.
