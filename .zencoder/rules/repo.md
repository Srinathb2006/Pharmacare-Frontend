---
description: Repository Information Overview
alwaysApply: true
---

# PharmaCare Front-end Information

## Summary
PharmaCare-FE is the front-end application for a Pharmacy Management System (PharmaCare). It provides a modern interface for managing pharmacy operations, including a Point of Sale (POS) system, inventory tracking, prescription management, supplier relations, and detailed analytics. The application is built with React 18, Vite 6, and utilizes Tailwind CSS 4 along with MUI and Radix UI components for a robust user experience.

## Structure
- **src/app/components**: Contains key UI pages and components like `AdminDashboard.jsx`, `POSInterface.jsx`, `InventoryDashboard.jsx`, and `PrescriptionManagement.jsx`.
- **src/app/contexts**: Application-wide state management using React Context API (e.g., authentication).
- **src/app/services**: Centralized API service layer (`api.js`) that handles requests to various microservices via Vite proxying.
- **src/styles**: styling configuration including global CSS, fonts, and theme definitions.
- **src/main.jsx**: Entry point for the React application.

## Language & Runtime
**Language**: JavaScript (JSX)  
**Version**: React 18.3.1  
**Build System**: Vite 6.3.5  
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- **UI & Framework**: `react`, `react-dom`, `@mui/material`, `@radix-ui/react-*` components.
- **Routing**: `react-router-dom` (^7.13.0).
- **State & Forms**: `react-hook-form`, `yup`, `@hookform/resolvers`.
- **Visualization**: `chart.js`, `recharts`, `lucide-react`.
- **Animation**: `motion` (Framer Motion).
- **Styling Utilities**: `tailwind-merge`, `clsx`, `class-variance-authority`.

**Development Dependencies**:
- **Build Tools**: `vite`, `@vitejs/plugin-react`.
- **Styling**: `tailwindcss` (4.1.12), `@tailwindcss/vite`.

## Build & Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Main Files & Resources
- **Entry Point**: `src/main.jsx`
- **Main App Shell**: `src/app/App.jsx`
- **API Configuration**: `src/app/services/api.js`
- **Theme Configuration**: `src/styles/theme.css`
- **Vite Config**: `vite.config.js` (includes proxy settings for backend microservices).

## Usage & Operations
The application connects to multiple backend services through a local proxy defined in `vite.config.js`:
- **Auth/Users**: Proxied to `localhost:9092`.
- **Medicines/Suppliers/Orders**: Proxied to `localhost:9093`.
- **Billing/Reports/Prescriptions**: Proxied to `localhost:8083`.
