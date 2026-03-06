💊 PharmaCare – Pharmacy Management System

PharmaCare is a full-stack pharmacy management platform designed to streamline pharmacy operations such as inventory tracking, prescription management, billing, and sales analytics. The system follows a microservices-based architecture to ensure scalability, modularity, and maintainability.

🌐 Live Demo

🚀 Frontend Deployment:
👉 https://pharmacare-iota.vercel.app

You can explore the application interface including the POS billing system, inventory dashboard, prescription management, and analytics dashboard.

🚀 Features
🧾 Sales & Billing

POS (Point of Sale) system for pharmacy billing

Automatic invoice generation

Razorpay payment gateway integration

Transaction history tracking

📦 Inventory Management

Product and batch management

Expiry tracking for medicines

Supplier management

Low-stock alerts

🩺 Prescription Management

Add and manage prescriptions

Maintain patient medication history

Prescription validation before billing

👨‍⚕️ Authentication & Staff Management

Secure login with JWT authentication

Role-based access (Admin / Staff)

Staff management system

📊 Reports & Analytics

Sales analytics dashboard

Inventory reports

Revenue insights

Stock monitoring

🏗 System Architecture

PharmaCare uses a microservices architecture.

Services

1️⃣ Auth Service

User authentication

JWT token generation

Role-based authorization

2️⃣ Inventory Service

Product management

Batch tracking

Supplier management

Stock updates

3️⃣ Sales & Billing Service

POS billing

Invoice generation

Razorpay payment integration

4️⃣ Prescription Service

Patient records

Prescription management

5️⃣ Reporting Service

Sales analytics

Inventory reports

🛠 Tech Stack
Frontend

React

Context API

Antigravity UI

Backend

Spring Boot

Spring Security

REST APIs

Database

MongoDB

Payment Integration

Razorpay

📁 Project Structure
pharmacare
│
├── frontend
│   ├── components
│   ├── contexts
│   └── services
│
├── auth-service
├── inventory-service
├── sales-service
├── prescription-service
└── reporting-service
⚙️ Running the Project
Clone the repository
git clone https://github.com/your-username/pharmacare.git
Run Backend
mvn spring-boot:run
Run Frontend
npm install
npm start
💳 Payment Flow (Razorpay)

User creates a bill in POS.

Backend generates a Razorpay order.

Payment is processed through Razorpay Checkout.

Backend verifies payment signature.

Invoice status updates to PAID.

👨‍💻 Author

Srinath B
B.Tech Information Technology
Karpagam College of Engineering

✅ Now your README includes:

Live demo link

Architecture

Features

Tech stack

Payment integration
