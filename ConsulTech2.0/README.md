# ConsulTech - Expert Consultation Platform

ConsulTech is a web-based platform that connects learners with industry experts for one-on-one video consultations, material sharing, and mentorship.

## 🚀 Features

*   **Role-Based Access**: Specialized dashboards for Learners, Experts, and Admins.
*   **Expert Browsing**: Filter professionals by expertise and education level.
*   **Booking System**: Schedule sessions with real-time availability checks.
*   **Live Consultation**: Simulated video meeting room with chat and file sharing.
*   **Admin Panel**: Manage expert approvals and monitor system activity.
*   **Secure Authentication**: Powered by Supabase Auth (Email/Password).

## 🛠️ Tech Stack

*   **Frontend**: React (Vite)
*   **Styling**: Vanilla CSS (Variables & Global Styles)
*   **Routing**: React Router DOM
*   **Backend / Database**: Supabase (PostgreSQL, Auth, Storage, Realtime)

---

## 💻 Setup Instructions for Team Members

Follow these steps to run the project on your local machine.

### 1. Prerequisites

*   **Node.js** (v16 or higher) installed.
*   **Git** installed.

### 2. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd SWL_Project
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

1.  Create a new file named `.env` in the root directory (same level as `package.json`).
2.  Add the following lines to the `.env` file (ask the Project Lead for the keys or use your own Supabase project):


> **Note**: These keys are safe to share within the team but should NOT be committed to public repositories.

### 5. Run the Application

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

---

## 🔒 Admin Setup

To log in as an Admin:
1.  Sign up with a new account.
2.  Select "Admin" role.
3.  Enter the secret key: `12345678`

## 🗄️ Database Schema (SQL)

If setting up a fresh Supabase project, run the `database_schema.sql` and `master_db_fix.sql` scripts located in the `brain/` folder (or ask lead for the SQL queries) to set up tables and permissions.
