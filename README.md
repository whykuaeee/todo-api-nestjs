# Todo API — NestJS + MySQL (XAMPP) + TypeORM

API CRUD Todo menggunakan **NestJS**, **MySQL (XAMPP)**, dan **TypeORM**, lengkap
dengan validasi DTO menggunakan `class-validator`.

## 1. Persiapan Database (XAMPP)

1. Jalankan **XAMPP Control Panel**, start **Apache** dan **MySQL**.
2. Buka `http://localhost/phpmyadmin`.
3. Buat database baru bernama `todo_db`.
   Tabel `todo` akan dibuat otomatis oleh TypeORM (`synchronize: true`)
   saat aplikasi pertama kali dijalankan.

## 2. Konfigurasi Environment

Salin `.env.example` menjadi `.env`, lalu sesuaikan jika perlu:

```
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=todo_db
PORT=3000
```

> Default XAMPP: username `root`, password kosong.

## 3. Instalasi & Menjalankan Aplikasi

```bash
npm install
npm run start:dev
```

Aplikasi berjalan di `http://localhost:3000`, dengan prefix global
`/api/v1`, sehingga seluruh endpoint diakses melalui `http://localhost:3000/api/v1/...`.

## 4. Struktur Proyek

```
src/
 ├── main.ts                     # Bootstrap + ValidationPipe global + prefix api/v1
 ├── app.module.ts               # Koneksi TypeORM ke MySQL
 └── todo/
     ├── entities/todo.entity.ts # Entity Todo (mapping ke tabel MySQL)
     ├── dto/
     │   ├── create-todo.dto.ts  # Validasi saat create
     │   └── update-todo.dto.ts  # Validasi saat update (PartialType)
     ├── todo.controller.ts      # Endpoint REST
     ├── todo.service.ts         # Logic + Repository TypeORM
     └── todo.module.ts
```

## 5. Endpoint API

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/v1/todos` | POST | Menambah todo baru (dengan validasi) |
| `/api/v1/todos` | GET | Mendapatkan semua todo |
| `/api/v1/todos?completed=true` | GET | Filter todo yang sudah selesai |
| `/api/v1/todos/:id` | GET | Mendapatkan todo berdasarkan ID |
| `/api/v1/todos/:id` | PUT | Mengupdate todo |
| `/api/v1/todos/:id` | DELETE | Menghapus todo |

## 6. Contoh Body Request (POST/PUT)

```json
{
  "title": "Belajar NestJS",
  "description": "Membuat REST API dengan TypeORM dan MySQL",
  "priority": "high",
  "dueDate": "2026-08-01"
}
```

## 7. Skenario Pengujian Postman

### a. Skenario Valid

| No | Aksi | Endpoint | Body | Hasil yang Diharapkan |
|---|---|---|---|---|
| 1 | Create todo | POST `/api/v1/todos` | title, description, priority, dueDate valid | `201 Created`, data todo tersimpan |
| 2 | Get all todo | GET `/api/v1/todos` | - | `200 OK`, array semua todo |
| 3 | Filter completed | GET `/api/v1/todos?completed=true` | - | `200 OK`, hanya todo `completed: true` |
| 4 | Get by id | GET `/api/v1/todos/1` | - | `200 OK`, data todo id 1 |
| 5 | Update todo | PUT `/api/v1/todos/1` | `{ "completed": true }` | `200 OK`, data ter-update |
| 6 | Delete todo | DELETE `/api/v1/todos/1` | - | `200 OK`, pesan berhasil dihapus |

### b. Skenario Invalid (Error Handling)

| No | Aksi | Endpoint | Body/Kondisi | Hasil yang Diharapkan |
|---|---|---|---|---|
| 1 | Create tanpa title | POST `/api/v1/todos` | `{}` | `400 Bad Request` — title tidak boleh kosong |
| 2 | Create title > 100 karakter | POST `/api/v1/todos` | title panjang | `400 Bad Request` |
| 3 | Priority tidak valid | POST `/api/v1/todos` | `priority: "urgent"` | `400 Bad Request` — hanya low/medium/high |
| 4 | dueDate format salah | POST `/api/v1/todos` | `dueDate: "besok"` | `400 Bad Request` |
| 5 | Field asing (tidak dikenal) | POST `/api/v1/todos` | `{ "title": "x", "hacker": true }` | `400 Bad Request` (forbidNonWhitelisted) |
| 6 | Get todo id tidak ada | GET `/api/v1/todos/9999` | - | `404 Not Found` |
| 7 | Update todo id tidak ada | PUT `/api/v1/todos/9999` | `{ "completed": true }` | `404 Not Found` |
| 8 | Delete todo id tidak ada | DELETE `/api/v1/todos/9999` | - | `404 Not Found` |

Lakukan seluruh skenario di atas dengan Postman, lalu screenshot hasil
request & response (termasuk status code) untuk dilampirkan pada laporan PDF.

## 8. Catatan ValidationPipe Global

`whitelist: true` + `forbidNonWhitelisted: true` + `transform: true` memastikan:
- Properti yang tidak terdaftar di DTO akan ditolak (`400 Bad Request`).
- Tipe data payload otomatis dikonversi sesuai tipe di DTO.
- Semua aturan `class-validator` pada DTO otomatis dijalankan sebelum masuk ke controller.
