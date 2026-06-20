# CampusConnect — College Community Platform

A full-stack MERN platform for college students to connect, share resources, and prepare for placements.

## Features
- 🔐 JWT Authentication (college email signup)
- 📰 Feed with posts, likes, comments, categories
- 📚 Study resource upload/download (PDF, PPT, DOC)
- 💼 Placement experiences, drive info, tips
- 💬 Real-time group chat with Socket.io
- 👤 Student profiles with skills & social links

## Tech Stack
- **Frontend**: React + Tailwind CSS + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas
- **Auth**: JWT + bcrypt
- **Real-time**: Socket.io
- **File Storage**: Cloudinary

## Setup

### 1. Clone & Install

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Environment Variables
Copy `server/.env.example` to `server/.env` and fill in:
```
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=any_random_secret_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

### 3. Run (open two terminals)

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

### 4. Open
Visit `http://localhost:5173`

## Deployment
- **Frontend**: Deploy `client/` to Vercel
- **Backend**: Deploy `server/` to Render
- Set env variables on both platforms

## Folder Structure
```
college-community/
├── server/           # Express + Node backend
│   ├── models/       # MongoDB schemas
│   ├── routes/       # API routes
│   ├── middleware/   # Auth + file upload
│   └── socket/       # Socket.io handler
└── client/           # React frontend
    └── src/
        ├── pages/    # Feed, Resources, Placements, Chat, Profile
        ├── context/  # Auth + Socket context
        └── components/
```
