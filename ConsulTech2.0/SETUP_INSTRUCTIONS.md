# Project Setup Instructions

Follow these steps to set up the **Consultation & Live Session System** on a new device.

## Prerequisites
- **Node.js** (v16 or higher) installed.
- **Git** installed.
- A **Supabase** Project (for Database & Auth).
- An **EmailJS** Account (for Notifications).

## 1. Clone the Repository
Open your terminal and run:
```bash
git clone <your-repository-url>
cd SWL
```

## 2. Install Dependencies
Install the required Node packages:
```bash
npm install
```

## 3. Environment Configuration
Create a file named `.env` in the root folder (same level as `package.json`).
Copy the following keys into it (you need to get these values from your accounts):

```env
# Supabase Configuration (Get from Supabase Project Settings -> API)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# EmailJS Configuration (Get from emailjs.com)
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

## 4. Database Setup (Supabase)
You need to create the required tables in your Supabase SQL Editor.
Run the SQL scripts provided in the `sql_scripts` folder (or copy from below):

1.  **Profiles & Bookings**: (Core schema, if not auto-created by migrations).
2.  **Reviews Table**:
    Run `create_reviews_table.sql`.
3.  **Personal Events Table**:
    Run `create_personal_events_table.sql`.
4.  **Security Policies**:
    Run `apply_rls_policies.sql`.

## 5. Storage Setup
In Supabase -> Storage, create the following **Public Buckets**:
- `identity_proofs` (for Expert ID uploads)
- `chat_files` (for Meeting Room file sharing)

## 6. Run the Application
Start the development server:
```bash
npm run dev
```
Access the app at `http://localhost:5173` (or the port shown in terminal).

## 7. Login
- **Learner**: Sign up or log in.
- **Expert**: Sign up (requires Admin approval).
- **Admin**: Sign up with role 'Admin' and Admin Key `12345678` (default).

## Troubleshooting
- **Email not working?** Check your EmailJS keys in `.env`.
- **Database errors?** Ensure RLS policies are applied and you are logged in.
- **Video call failing?** Ensure `peerjs` is installed (`npm install peerjs`) and port 9000 is not blocked (though PeerJS usually uses a public cloud server by default).
