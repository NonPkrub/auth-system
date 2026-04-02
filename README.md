# Auth System — IT 02

Go + Fiber · Angular 21 · PostgreSQL · Docker

---

## โจทย์

| Page    | Route       | รายละเอียด                             |
| ------- | ----------- | -------------------------------------- |
| IT 02-1 | `/login`    | หน้าเข้าสู่ระบบ                        |
| IT 02-2 | `/register` | หน้าสมัครสมาชิก                        |
| IT 02-3 | `/home`     | หน้าหลังล็อกอิน — แสดงชื่อ + JWT token |

---

## การติดตั้งและใช้งาน

### รันครั้งแรก

```bash
git clone <repo-url>
cd auth-system
docker-compose up -d --build
```

เปิดเบราว์เซอร์ที่ **http://localhost**

---

## วิธีใช้งาน

### ทดสอบตามโจทย์

1. ไปที่ `http://localhost/register` → สมัครสมาชิก (IT 02-2)
2. ระบบ redirect ไป `/login` อัตโนมัติ
3. ล็อกอินด้วย username + password ที่สมัคร (IT 02-1)
4. ระบบ redirect ไป `/home` — เห็นชื่อ + JWT token (IT 02-3)
5. กด **ออกจากระบบ** → redirect กลับ `/login`
6. ล็อกอินใหม่ได้ปกติ ✅

### ทดสอบ Edge Case

| กรณี                       | ผลที่ควรได้                                    |
| -------------------------- | ---------------------------------------------- |
| เข้า `/home` โดยไม่ล็อกอิน | redirect ไป `/login` อัตโนมัติ                 |
| สมัคร username ซ้ำ         | error "username already exists"                |
| password ไม่ตรงกัน         | error "รหัสผ่านไม่ตรงกัน"                      |
| password น้อยกว่า 6 ตัว    | error "password must be at least 6 characters" |

---

## API Endpoints

| Method | Endpoint             | Auth      | Description       |
| ------ | -------------------- | --------- | ----------------- |
| POST   | `/api/auth/register` | ❌        | สมัครสมาชิก       |
| POST   | `/api/auth/login`    | ❌        | เข้าสู่ระบบ → JWT |
| GET    | `/api/user/me`       | ✅ Bearer | ดึงข้อมูล user    |
| GET    | `/health`            | ❌        | Health check      |

---

## Docker Commands

```bash
# รันครั้งแรก / build ใหม่ทั้งหมด
docker-compose up -d --build

# อัปเดต frontend อย่างเดียว
docker-compose up -d --build frontend

# อัปเดต backend อย่างเดียว
docker-compose up -d --build backend

# ดู logs realtime
docker-compose logs -f

# หยุดทั้งหมด
docker-compose down

# หยุด + ลบ database (ระวัง: ข้อมูลหาย)
docker-compose down -v
```

### Port ที่ใช้

| Service     | Port                  |
| ----------- | --------------------- |
| Frontend    | http://localhost:80   |
| Backend API | http://localhost:8080 |
| PostgreSQL  | localhost:5432        |

---

## Stack

| Layer          | Technology                      |
| -------------- | ------------------------------- |
| Frontend       | Angular 21 + PrimeNG 19         |
| Backend        | Go 1.24 + Fiber v2 + GORM       |
| Database       | PostgreSQL 16                   |
| Auth           | JWT HS256 (24h) + bcrypt        |
| Infrastructure | Docker + docker-compose + nginx |

---

## Folder Structure

### Frontend — Angular 21

```
src/app/
├── core/                        # ใช้ทั้ง app
│   ├── guards/
│   │   └── auth.guard.ts        # ยาม route
│   ├── interceptors/
│   │   └── auth.interceptor.ts  # แนบ token ทุก request
│   └── services/
│       └── auth.service.ts      # คุยกับ API
│
├── features/                    # feature ต่างๆ
│   ├── auth/
│   │   └── auth.component.ts    # login + register (IT 02-1, 02-2)
│   └── home/
│       └── home.component.ts    # หน้าหลัก (IT 02-3)
│
├── shared/                      # ใช้ข้าม feature
│   └── models/
│       └── auth.model.ts        # interfaces ทั้งหมด
│
├── app.component.ts             # root / shell
├── app.config.ts                # providers ทั้งหมด
└── app.routes.ts                # แผนที่ route + lazy load
```

### Backend — Go + Hexagonal Architecture

```
adapter/                         # ติดต่อโลกภายนอก
├── http/
│   ├── handler/
│   │   └── auth_handler.go      # รับ HTTP request
│   ├── middleware/
│   │   └── jwt_middleware.go    # verify JWT token
│   └── router.go                # route ทั้งหมด
├── jwt/
│   └── token_service.go         # sign / verify JWT
└── postgres/
    └── user_repo.go             # query PostgreSQL

domain/                          # business logic
├── dto/
│   └── auth_dto.go              # request / response struct
├── entity/
│   └── user.go                  # User entity
├── port/
│   ├── token_service.go         # interface — TokenService
│   └── user_repository.go       # interface — UserRepository
├── usecase/
│   └── auth_usecase.go          # register / login logic
└── errors.go                    # custom domain errors

cmd/api/
└── main.go                      # entrypoint — wire DI ทั้งหมด

config/
└── config.go                    # โหลด .env + connect DB
```

---

## Security

- Password เก็บในรูป bcrypt hash (cost=10)
- JWT signed ด้วย HS256 หมดอายุใน 24 ชั่วโมง
- JWT ถูกส่งอัตโนมัติทุก request ผ่าน HTTP interceptor
- Route ที่ต้อง auth ถูกป้องกันด้วย authGuard
