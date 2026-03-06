# 🌿 EcoKalam

**Gamified Environmental Education for Schools & Colleges**

EcoKalam is a modern, interactive web application designed to turn environmental learning into a compelling storytelling adventure. By combining scroll-driven narrative with gamification elements like XP, levels, and badges, we inspire the next generation to take real-world action against climate change.

---

## 👥 Team Details
- **Team Name**: [Insert Your Team Name Here]
- **Members**:
  - [Name 1]
  - [Name 2]
  - [Name 3]

---

## 🚀 Key Features
- **Storytelling Landing Page**: An immersive journey through the history and future of our planet using scroll-triggered animations.
- **Multilingual Support**: Fully operational in **English** and **Tamil** (Ancient heritage theme).
- **Gamified Dashboards**:
  - **Students**: Track XP, unlock badges, and monitor day streaks.
  - **Faculty**: Create courses, design quizzes, and track student progress.
  - **Admin**: Platform-wide user management and system control.
- **Sustainability Tracker**: Real-time counters for CO₂ levels, water conservation, and tree-planting impact.
- **Supabase Integration**: Robust authentication and data persistence for user progress.

---

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite, Framer Motion (for high-end animations), React Router 7.
- **Backend**: Supabase (PostgreSQL, Auth, RLS).
- **Styling**: Vanilla CSS with a focus on premium aesthetics (Glassmorphism, Dark mode).
- **Icons & Fonts**: Phosphor Icons, Google Fonts (Cinzel, Outfit).

---

## 🏁 Getting Started

### Prerequisites
- Node.js installed.
- A Supabase project.

### Setup
1. **Clone the project & Navigate**:
   ```bash
   cd eco-app
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Configure Supabase**:
   - Open `src/supabase.js`.
   - Update `SUPABASE_URL` and `SUPABASE_ANON_KEY` with your credentials.
4. **Run Locally**:
   ```bash
   npm run dev
   ```
   *Open [http://localhost:5173](http://localhost:5173)*

---

## 📜 Database Setup
Run the `schema.sql` file provided in the root directory in your Supabase SQL Editor to initialize the necessary tables (`users`, `schools`, `courses`, `lessons`, `quizzes`, `badges`).

---

## 🌍 Impact
EcoKalam bridges the gap between digital education and real-world impact. Every XP earned by a student contributes toward simulated (and potentially real) reforestation efforts, making environmental science tangible and competitive.
