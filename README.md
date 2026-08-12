# 🎓 UniVerse — All-in-One University Student Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-UniVerse%20App-6366f1?style=for-the-badge&logo=vercel&logoColor=white)](https://universe-mern.vercel.app)
[![Tech Stack](https://img.shields.io/badge/Stack-MERN-emerald?style=for-the-badge&logo=react)](https://universe-mern.vercel.app)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

**UniVerse** is a modern, high-performance web platform designed to streamline student life, academic collaboration, campus commerce, and real-time networking for university communities.

🚀 **Live Production Application**: **[https://universe-mern.vercel.app](https://universe-mern.vercel.app)**

---

## 🌟 Key Features

### 🛍️ 1. Campus Marketplace
- Buy and sell textbooks, electronics, dorm furniture, and calculators.
- Pure dark mode product inspector with multi-photo image gallery carousel.
- Instant bookmarking, link sharing, and seller contact options.

### 📚 2. AI-Powered Study Materials Repository
- Access lecture notes, lab manuals, and exam guides categorized by semester.
- **CampusAI Study Assistant**: Instantly generates executive summaries, key exam topics, interactive flashcards, and self-grading quizzes for any uploaded document.

### 💬 3. Real-Time Socket.io Peer Messaging
- Direct peer-to-peer messaging with instant online status indicators and typing feedback.
- Preset quick-reply chips for instant campus introductions and marketplace inquiries.

### 📅 4. Campus Events Calendar & RSVP
- Discover upcoming hackathons, guest lectures, music festivals, and sports tournaments.
- Interactive RSVP attendance toggles and countdown schedules.

### 👥 5. Student Directory & Connections
- Search student profiles by department, academic year, skills, and interests.
- Send connection requests and view detailed peer biographies.

### 🛡️ 6. Admin Moderation Console
- Full administrative oversight: analytics dashboard, user role promotion/demotion, and listing moderation.

---

## ⚡ 1-Click Demo Login Credentials

Try the live application instantly with pre-configured demo accounts:

| Role | Email Address | Demo Password |
|---|---|---|
| 🎓 **Student Demo** | `student@campushub.edu` | `UniVerse#2026` |
| 🛡️ **Admin Demo** | `admin@campushub.edu` | `UniVerse#2026` |

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework**: React 18 + Vite
- **Styling**: TailwindCSS, Custom Glassmorphism UI tokens
- **Animations**: Framer Motion
- **Icons**: Lucide React

### **Backend & Real-Time**
- **Runtime**: Node.js & Express.js
- **Real-Time Communication**: Socket.io
- **Security & Authentication**: JSON Web Tokens (JWT), Bcrypt password hashing
- **Data Persistence**: MongoDB / Mongoose & Zero-Latency Fallback In-Memory Engine for Serverless

### **Deployment & Cloud**
- **Hosting**: Vercel Serverless Architecture
- **Routing**: Client-side SPA rewrite rules (`vercel.json`)

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 1. Clone Repository
```bash
git clone https://github.com/V-Sanjith/CampusHub-MERN-Stack.git
cd CampusHub-MERN-Stack
```

### 2. Backend Setup
```bash
cd server
npm install
npm start
```
*Backend runs on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd ../client
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

---

## 🌐 Live Production Deployment

- **Production App**: [https://universe-mern.vercel.app](https://universe-mern.vercel.app)
- **GitHub Repository**: [https://github.com/V-Sanjith/CampusHub-MERN-Stack](https://github.com/V-Sanjith/CampusHub-MERN-Stack)

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more details.
