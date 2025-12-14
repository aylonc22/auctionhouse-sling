# Mini Real-Time Auction House

A real-time auction platform built with **Node.js**, **Express**, **MongoDB**, **React**, and **Socket.io**.  
Users can create auctions, join live rooms, and place bids in real time.  
The backend is the **single source of truth** for timing, validation, and concurrency handling.

---

## Demo
![Mini Real-Time Auction House Demo](demo/demo.gif)

---

# Quick Start

## Docker Setup
```
docker-compose up --build
```

Stop:
```
docker-compose down
```
---

##  Manual Setup

### Backend
```
cd backend
npm install
npm run dev
```
**backend/.env.example** (optional)
```
PORT=3000

ORIGIN=http://localhost:5173

MONGO_URI=mongodb://localhost:27017/auction
```
### Frontend
```
cd frontend
npm install
npm run dev
```
**frontend/.env.example** (optional)
```
VITE_API_BASE_URL=http://localhost:3000
```
MongoDB must be running locally at `mongodb://localhost:27017`.

---

# Scripts

### Backend
``npm run dev``

``npm run test``

### Frontend
``npm run dev``

``npm run build``

``npm run lint``

``npm run preview``

---

# Architecture Overview

### Components
- **Frontend:** React SPA using Socket.io for real-time UI updates.  
- **Backend:** Express REST API with Socket.io for live bid streams + user presence.  
- **Database:** MongoDB stores auctions and users.  
- **Workers:** Cron-like processes finalize auctions and drive countdown ticks.  
- **In-Memory Stores:** Maintain online users and active participants (MVP-level).  

---

# Architecture & Decisions

## Real-Time Strategy
- All live communication uses **Socket.io**.
- Each auction has its own **socket room**.
- Countdown timers are **server-controlled**; clients only display the values they receive.
- When a bid arrives, the backend:
  1. Validates the bid (time window + amount + identity),
  2. Applies an **atomic update** to the database,
  3. Emits real-time updates to affected clients.

This ensures **strict fairness** and **consistent state** across all clients.

---

## Concurrency Control

### 1. Atomic MongoDB Writes
Bids are written using conditional atomic operations that check:
- auction is still active,  
- bid amount is greater than current,  
- user is not the current highest bidder.  

Prevents race conditions, double bids, and stale reads.

### 2. Server-Side Enforcement
The server controls all bid validation, auction status transitions, and end-time logic.  
Clients cannot influence rules.

### 3. Worker Synchronization
The auction-ending worker uses guarded DB updates (`status: 'Active'`) to prevent double-ending if cron and a live bid intersect.

### 4. In-Memory Presence (MVP)
Online users and auction participants are stored in memory.  
Production scaling would migrate this to **Redis** for multi-instance support.

---

# Core Features

- Real-time bidding with Socket.io  
- Server-authoritative countdown  
- Online/offline presence tracking  
- Automatic outbid notifications  
- Global broadcast for new auctions  
- Full backend validation for all bid logic  

---

# API Endpoints

### User
Method | Route | Description
--- | --- | ---
POST | `/user/auth` | Login or create a user

### Auctions
Method | Route | Description
--- | --- | ---
GET | `/auction` | List all auctions
GET | `/auction/:id` | Get auction details
POST | `/auction` | Create auction
PATCH | `/auction` | Place a bid

---

# Socket.io Events

### Client → Server
Event | Description
--- | ---
registerUser | Register user as online
joinAuction | Join an auction room
leaveAuction | Leave an auction room
usersStatus | Request online/offline status

### Server → Client
Event | Description
--- | ---
usersStatus | List of online/offline users
newBid | Broadcast updated auction after bid
updateAuctionRoom | Auction state updated
countdownTick | Server-driven countdown
notify | User-specific notifications
newAuction | New auction created
updateFinishedAuctions | Broadcast updated finished/cancelled auctions

---

# Workers

### Auction Cron Worker
- Scans auctions past `endAt`  
- Marks them as `Finished` or `Cancelled`  
- Emits updates to affected clients  

### Countdown Tick Worker
- Sends `countdownTick` every second  
- Only for auctions currently being viewed  

---

# Assumptions

- Auctions must end **at least 2 minutes after creation**  
- Usernames are unique  
- Supported currencies: **ILS**, **USD**, **EUR**  
- Login is **stateless** (no sessions or cookies)  
- One active connection per user  
- MVP-level scaling requirements  

---

# Potential Bottlenecks & Scaling Notes

- In-memory presence → migrate to Redis  
- Socket.io scaling → use Redis adapter  
- High-frequency bidding → queue system (BullMQ / RabbitMQ)  
- Workers → move to dedicated processes/services  
- Horizontal backend scaling → load balancer + shared presence store  

---

# Known Limitations

- No authentication (JWT recommended)  
- No rate limiting or anti-bot protections  
- UI/UX is minimalistic  
- Presence tracking is ephemeral  
- No persistent user/action audit logs  

---

# Local URLs
- Backend: http://localhost:3000  
- Frontend: http://localhost:5173
