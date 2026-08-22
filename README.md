# Dayflow — Enterprise Human Resource Management System (HRMS)

<p align="center">
  <strong>Modern, unified people operations platform built for distributed teams.</strong>
</p>

---

## 🌟 Key Features

- **⚡ Split-Screen Authentication**:
  - 100% responsive `100vh` non-scrollable desktop layout.
  - Multi-tier **Google OAuth2 / GSI Single Sign-On** integration.
  - Quick-switch demo profiles for testing **HR Administrator** and **Team Member** roles.

- **⏱️ Live Attendance & Shift Tracking**:
  - Real-time digital clock-in and clock-out with live duration calculation.
  - Automatic work hours tally, weekly commitments, and break tracking.
  - Interactive timesheet overview with daily status filters.

- **📅 Leave Management System**:
  - PTO, Sick, Casual, and Medical leave application workflows.
  - Real-time leave balances and PTO allowance trackers.
  - 1-click HR manager approvals, rejections, and status auditing.

- **💳 Dynamic Compensation & Payroll Engine**:
  - Live payroll eligibility calculated directly from logged attendance hours and approved leaves.
  - Prorated deductions for unapproved absences, and 1.5x overtime rate compensation.
  - Complete tax withholding breakdown (Federal, State, FICA, Health benefits).
  - Historical paystubs with downloadable PDF pay summaries.
  - HR batch disbursement workflow with ACH direct deposit readiness validation.

- **👥 Workforce Directory & Team Management**:
  - Rich employee roster with department filtering (Design, Engineering, People, Product, Marketing).
  - Modal workflows for onboarding new team members.
  - Individual profile badges, avatars, and contact cards.

---

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Custom CSS Design System with Lucide Icons
- **State & Storage**: Resilient `localStorage` persistence with zero flicker and instant hydration
- **Authentication**: Official Google Identity Services (GSI) & Google OAuth2 Token Client

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/KAVYA-D05/Dayflow---Human-Resource-Management-System.git

# Navigate into project directory
cd Dayflow---Human-Resource-Management-System

# Install dependencies
npm install

# Start local development server
npm run dev
```

### Production Build
```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 📄 License

This project is licensed under the MIT License.
