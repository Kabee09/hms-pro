# 🏥 HMS Pro — Hospital Management System

A full-stack, production-grade Hospital Management System built with React, Node.js, and TypeScript. Features real-time synchronization, role-based access control, and email notifications.

## 🚀 Features

- **Role-based dashboards** — Admin, Doctor, Patient, Pharmacy, Billing
- **Real-time sync** — Socket.io live updates across all dashboards
- **Email notifications** — Appointment confirmations, invoice alerts
- **Appointment booking** — Patients book, doctors confirm, admin oversees
- **Prescription management** — Doctor creates, pharmacy fulfills
- **Inventory management** — Drug stock tracking with low-stock alerts
- **Billing system** — Invoice generation and payment tracking
- **Notification center** — Live bell with unread count

## 🛠️ Tech Stack

**Frontend**
- React + TypeScript
- Tailwind CSS
- Socket.io Client
- Axios
- React Router

**Backend**
- Node.js + Express + TypeScript
- Prisma ORM + SQLite
- Socket.io
- JWT Authentication
- Nodemailer
- Zod validation

## 👥 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hms.com | admin123 |
| Doctor | sarah.johnson@hms.com | doctor123 |
| Patient | john.smith@email.com | patient123 |
| Pharmacy | pharmacy@hms.com | pharmacy123 |
| Billing | billing@hms.com | billing123 |

## ⚙️ Setup & Run

```bash
# Backend
cd api
npm install
npx prisma migrate dev
npm run seed
npm run dev

# Frontend
cd web
npm install
npm run dev
```

## 👤 Author
Kabilan Rajendran — [LinkedIn](https://linkedin.com/in/kabilan-rajendran) | [GitHub](https://github.com/Kabee09)
