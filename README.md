
# 🛡️ RoadMate - Professional Roadside Assistance Platform


[![Node.js](https://img.shields.io/badge/Node.js-16.x+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-5.x-green.svg)](https://mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.x-orange.svg)](https://socket.io/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Integration-purple.svg)](https://razorpay.com/)


## 🏗️ Technical Architecture

### **Backend Stack**
```javascript
{
  "runtime": "Node.js 16.x+",
  "framework": "Express.js",
  "database": "MongoDB with Mongoose ODM",
  "authentication": "JWT with refresh tokens",
  "realtime": "Socket.io",
  "payments": "Razorpay Gateway",
  "uploads": "Cloudinary",
  "email": "NodeMailer with templates",
  "validation": "Joi schema validation",
  "testing": "Jest + Supertest",
  "logging": "Winston",
  "security": "Helmet, CORS, Rate Limiting"
}
```

### **Frontend Stack**
```javascript
{
  "framework": "React 18.x with Hooks",
  "ui": "Material-UI v5 + TailwindCSS",
  "state": "Context API + useReducer",
  "routing": "React Router v6",
  "http": "Axios with interceptors",
  "realtime": "Socket.io-client",
  "maps": "Google Maps API",
  "payments": "Razorpay Checkout",
  "animations": "Framer Motion",
  "forms": "React Hook Form",
  "notifications": "React Toastify"
}
```

---

## 🗄️ Database Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        MongoDB Database: roadmate                   │
│                                                                     │
│   ┌──────────┐     ┌──────────────────┐     ┌──────────────────┐   │
│   │  users   │────▶│  service_requests │────▶│    payments      │   │
│   │          │     │                  │     │                  │   │
│   │ customer │     │ pending          │     │ pending          │   │
│   │ mechanic │     │ price_review     │     │ processing       │   │
│   │ admin    │     │ assigned         │     │ success          │   │
│   └──────────┘     │ enroute          │     │ failed           │   │
│        │           │ in_progress      │     │ refunded         │   │
│        │           │ completed        │     └──────────────────┘   │
│        │           │ cancelled        │              │              │
│        │           └──────────────────┘              │              │
│        │                    │                        │              │
│        │           ┌────────┴──────────┐             │              │
│        │           │                  │             │              │
│        ▼           ▼                  ▼             ▼              │
│   ┌─────────┐ ┌─────────┐      ┌──────────┐  ┌──────────┐        │
│   │mechanic_│ │  chats  │      │ reviews  │  │   otps   │        │
│   │verifica-│ │         │      │          │  │          │        │
│   │  tions  │ │messages │      │ rating   │  │ 10-min   │        │
│   │         │ │ (embed) │      │ tags     │  │ TTL      │        │
│   └─────────┘ └─────────┘      └──────────┘  └──────────┘        │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 📋 Collections & Schema Reference

#### 1. `users` Collection

The central collection. Stores customers, mechanics, and admins in a **single collection** distinguished by the `role` field.

```
users
├── _id                ObjectId          (Primary Key)
├── name               String            required, max 50
├── email              String            required, unique, lowercase
├── phone              String            required, unique
├── passwordHash       String            bcrypt hashed, select:false
├── role               String            enum: [customer, mechanic, admin]
├── avatar             String            Cloudinary URL
├── address            String            optional
│
├── location           Object            (mechanic live GPS position)
│   ├── lat            Number            -90 to 90
│   └── lng            Number            -180 to 180
│
├── vehicles           [vehicleSchema]   embedded array (customers only)
│   ├── _id            ObjectId
│   ├── name           String            e.g. "My Car"
│   ├── type           String            enum: [car, motorcycle, truck, bus, other]
│   ├── make           String            e.g. "Honda"
│   ├── model          String            e.g. "City"
│   ├── year           Number            1900 – current+1
│   ├── plate          String            uppercase, max 20
│   ├── color          String            optional
│   └── isDefault      Boolean           default: false
│
├── rating             Number            0–5, auto-computed from reviews
├── totalReviews       Number            count of reviews received
├── isActive           Boolean           account status
├── isVerified         Boolean           identity/mechanic verification
├── resetPasswordToken String            for forgot-password flow
├── resetPasswordExpire Date
├── lastLogin          Date
├── createdAt          Date              auto (timestamps)
└── updatedAt          Date              auto (timestamps)

Indexes:
  • location (2dsphere)    → geospatial nearby-mechanic queries
  • role + isActive        → filter active mechanics/customers
  • email (unique)         → login lookup
  • phone (unique)         → duplicate check
```

---

#### 2. `servicerequests` Collection

Core business entity. Tracks a request from creation through payment, with full status history embedded.

```
servicerequests
├── _id                ObjectId          (Primary Key)
├── customerId         ObjectId  ──────▶ users._id
├── mechanicId         ObjectId  ──────▶ users._id   (null until assigned)
│
├── issueType          String            enum:
│                                         flat_tire | battery_dead |
│                                         engine_trouble | fuel_empty |
│                                         key_locked | accident |
│                                         overheating | brake_failure |
│                                         transmission_issue | other
│
├── description        String            max 1000 chars
├── priority           String            enum: [low, medium, high, emergency]
│
├── vehicleInfo        Object            snapshot of vehicle at time of request
│   ├── type           String            car / motorcycle / truck / bus / other
│   ├── model          String
│   ├── plate          String            uppercase
│   └── year           Number
│
├── images             [String]          Cloudinary URLs of issue photos
│
├── location           Object            where breakdown happened
│   ├── lat            Number            required
│   ├── lng            Number            required
│   └── address        String            human-readable address
│
├── status             String            enum (state machine):
│                                         pending → price_review → assigned
│                                                 → enroute → in_progress
│                                                 → completed | cancelled
│
├── broadcastRadius    Number            km, default 25 (max 50)
├── isDirectChat       Boolean           direct mechanic selection vs broadcast
│
├── originalQuotation  Number            price customer first offered
├── revisedQuotation   Number            customer's revised price (if changed)
├── quotation          Number            final agreed price
├── estimatedDuration  Number            minutes (mechanic's estimate)
├── actualDuration     Number            minutes (auto-computed on complete)
│
├── paymentStatus      String            enum: [pending, paid, failed, refunded]
├── finalAmount        Number            amount collected
├── paidAt             Date
│
├── reviewId           ObjectId  ──────▶ reviews._id
├── reviewedAt         Date
│
├── acceptedAt         Date              when mechanic accepted
├── startedAt          Date              when work began
├── completedAt        Date
├── cancelledAt        Date
├── cancellationReason String            max 500 chars
│
├── history            [historySchema]   embedded status audit trail
│   ├── status         String
│   ├── timestamp      Date
│   ├── note           String
│   └── updatedBy      ObjectId ───────▶ users._id
│
├── notes              [noteSchema]      internal notes
│   ├── text           String            max 500
│   ├── addedBy        ObjectId ───────▶ users._id
│   └── timestamp      Date
│
├── createdAt          Date
└── updatedAt          Date

Indexes:
  • customerId + status    → customer's request list
  • mechanicId + status    → mechanic's job board
  • status + createdAt     → admin dashboard / sorting
  • location (2dsphere)    → geo-radius broadcasts
  • priority + status      → emergency queue
  • issueType              → analytics
  • reviewId               → join with reviews

Virtuals:
  • actualDurationMinutes  → computed from startedAt/completedAt
  • responseTimeMinutes    → computed from createdAt/acceptedAt
```

---

#### 3. `payments` Collection

One payment document per completed service request. Tracks Razorpay order lifecycle and refund state.

```
payments
├── _id                  ObjectId         (Primary Key)
├── requestId            ObjectId ───────▶ servicerequests._id
├── customerId           ObjectId ───────▶ users._id
├── mechanicId           ObjectId ───────▶ users._id
│
├── amount               Number           INR, min ₹1, max ₹1,00,000
├── currency             String           default: INR
├── method               String           enum: [UPI, Card, NetBanking, Wallet, Cash]
│
├── status               String           enum:
│                                           pending → processing → success
│                                                              → failed
│                                                              → refunded
│
├── razorpayOrderId      String           unique, sparse
├── razorpayPaymentId    String           unique, sparse
├── razorpaySignature    String           HMAC-SHA256 verification
├── transactionId        String           unique, sparse
├── gatewayResponse      Mixed            raw Razorpay response object
│
├── processingFee        Number           platform fee, default 0
├── netAmount            Number           amount - processingFee (auto-computed)
│
├── failureReason        String           max 500 (on failure)
├── refundId             String           Razorpay refund ID
├── refundAmount         Number
├── refundReason         String           max 500
│
├── receipt              String           auto-generated: RM{date}{random6}
├── notes                Map<String>      key-value metadata
│
├── paidAt               Date
├── refundedAt           Date
├── createdAt            Date
└── updatedAt            Date

Indexes:
  • requestId            → lookup payment for a request
  • customerId + status  → customer payment history
  • mechanicId + status  → mechanic earnings
  • razorpayOrderId      → webhook matching
  • razorpayPaymentId    → verification
  • transactionId        → dedup
```

---

#### 4. `reviews` Collection

One review per completed service request (enforced by unique index on `requestId`). Supports multi-dimensional ratings.

```
reviews
├── _id               ObjectId         (Primary Key)
├── requestId         ObjectId ───────▶ servicerequests._id  [UNIQUE]
├── customerId        ObjectId ───────▶ users._id
├── mechanicId        ObjectId ───────▶ users._id
│
├── rating            Number           1–5 (auto-averaged if sub-ratings given)
├── comment           String           max 1000 chars
│
├── serviceQuality    Number           1–5 (optional sub-rating)
├── timeliness        Number           1–5 (optional sub-rating)
├── professionalism   Number           1–5 (optional sub-rating)
│
├── wouldRecommend    Boolean          default: true
│
├── tags              [String]         enum:
│                                        excellent_service | quick_response |
│                                        professional | fair_pricing |
│                                        courteous | skilled | helpful |
│                                        reliable | needs_improvement |
│                                        expensive | delayed | unprofessional
│
├── isPublic          Boolean          visible to others
├── isVerified        Boolean          admin-verified review
├── flagged           Boolean          reported review
├── flagReason        String           max 200
│
├── adminResponse     Object
│   ├── text          String           max 500
│   ├── respondedBy   ObjectId ───────▶ users._id
│   └── respondedAt   Date
│
├── createdAt         Date
└── updatedAt         Date

Indexes:
  • requestId (unique)           → one review per request
  • customerId + createdAt       → customer review history
  • mechanicId + rating          → mechanic's top reviews
  • rating + isPublic            → public review feed
  • isVerified + isPublic        → filtered public display

Virtual:
  • overallSatisfaction          → avg of 3 sub-ratings (or falls back to rating)

Static Methods:
  • getMechanicStats(mechanicId) → aggregated avg + distribution
  • getRecentReviews(mechanicId) → last N public reviews
```

---

#### 5. `chats` Collection

One chat room per service request. Messages are embedded (not a separate collection) for efficient retrieval.

```
chats
├── _id             ObjectId          (Primary Key)
├── serviceRequest  ObjectId ────────▶ servicerequests._id
├── customer        ObjectId ────────▶ users._id
├── mechanic        ObjectId ────────▶ users._id
├── participants    [ObjectId]        [customer, mechanic] — for permission checks
├── isActive        Boolean           false after job closes
├── lastMessage     ObjectId          points to last message _id (embedded)
│
└── messages        [messageSchema]   embedded array
    ├── _id         ObjectId
    ├── sender      ObjectId ────────▶ users._id
    ├── content     String            max 1000 chars
    ├── messageType String            enum: [text, image, file]
    ├── fileUrl     String            Cloudinary URL (if image/file)
    ├── isRead      Boolean           default: false
    ├── readAt      Date
    ├── createdAt   Date
    └── updatedAt   Date

Indexes:
  • participants              → auth check (is user in this chat?)
  • serviceRequest            → fetch chat for a given job
  • customer + mechanic       → find existing chat between pair
  • messages.createdAt        → sort messages by time

Methods:
  • markAsRead(userId)        → bulk-marks unread messages from other user
  • addMessage(...)           → appends message + updates lastMessage pointer

Virtual:
  • unreadCount               → count of unread messages
```

---

#### 6. `mechanicverifications` Collection

KYC / onboarding verification for mechanics. One document per mechanic (unique constraint on `mechanicId`).

```
mechanicverifications
├── _id              ObjectId          (Primary Key)
├── mechanicId       ObjectId ────────▶ users._id  [UNIQUE]
│
├── shopName         String            max 100
├── shopAddress      Object
│   ├── street       String            required
│   ├── city         String            required
│   ├── state        String            required
│   ├── zipCode      String            max 10
│   └── country      String            required
│
├── location         Object            shop GPS coordinates
│   ├── lat          Number
│   └── lng          Number
│
├── gstNumber        String            optional, validated against GST regex
├── shopImage        String            Cloudinary URL (required)
├── documentImage    String            Cloudinary URL — ID proof
├── documentType     String            enum:
│                                        [aadhar, pan, driving_license,
│                                         shop_license, other]
│
├── status           String            enum: [pending, approved, rejected]
├── adminNotes       String            max 500 (internal)
├── rejectionReason  String            max 500 (shown to mechanic)
├── reviewedBy       ObjectId ────────▶ users._id (admin)
├── reviewedAt       Date
│
├── createdAt        Date
└── updatedAt        Date

Indexes:
  • mechanicId (unique)    → one verification per mechanic
  • status                 → admin pending queue
  • createdAt              → oldest-first review order

Static Methods:
  • getPendingVerifications()    → paginated admin review queue
  • getByMechanicId(id)         → mechanic's own status check
```

---

#### 7. `otps` Collection

Temporary OTP records with MongoDB TTL auto-expiry. Used for registration, login, and password reset.

```
otps
├── _id         ObjectId      (Primary Key)
├── identifier  String        phone number or email address
├── type        String        enum: [phone, email]
├── code        String        6-digit numeric string
├── purpose     String        enum:
│                               [registration, login, password_reset,
│                                phone_verification, email_verification]
├── isUsed      Boolean       default: false (invalidated after use)
├── attempts    Number        max 3 — brute-force protection
├── expiresAt   Date          TTL index → MongoDB auto-deletes expired docs
├── sentAt      Date
├── verifiedAt  Date
├── ipAddress   String        for audit / abuse detection
└── userAgent   String        for audit

Indexes:
  • identifier + type + isUsed  → find valid OTP for user
  • expiresAt (TTL: 0s)         → auto-delete expired OTPs
  • code + isUsed               → verify lookup

Static Methods:
  • generateOTP()                     → random 6-digit code
  • createOTP(id, type, purpose, min) → invalidates old + creates new
  • verifyOTP(id, code, purpose)      → validates + marks used
  • canResendOTP(...)                 → 60-second cooldown check
  • cleanup()                         → manual GC for used OTPs > 24h
```

---

### 🔗 Collection Relationships

```
                    ┌─────────────────────────────────────────┐
                    │                 users                   │
                    │  role: customer | mechanic | admin      │
                    └──────┬──────────────────┬──────────────┘
                           │                  │
              ┌────────────┘                  └──────────────┐
              │  customerId                    mechanicId     │
              ▼                                              ▼
  ┌──────────────────────┐              ┌──────────────────────────────┐
  │    servicerequests   │◀─────────────│   mechanicverifications      │
  │    (one per job)     │  mechanicId  │   (one per mechanic, unique) │
  └──────┬───────────────┘              └──────────────────────────────┘
         │
    ┌────┼──────────────────────────────────────┐
    │    │                  │                   │
    ▼    ▼                  ▼                   ▼
┌──────┐ ┌──────────┐  ┌─────────┐       ┌──────────┐
│chats │ │ payments │  │ reviews │       │  users   │
│      │ │          │  │         │       │  (history│
│msgs  │ │ razorpay │  │rating   │       │  .upd-   │
│embed │ │ lifecycle│  │tags     │       │  atedBy) │
└──────┘ └──────────┘  └─────────┘       └──────────┘

One-to-One:   servicerequest  ──▶  payment  (one payment per request)
              servicerequest  ──▶  review   (one review per request)
              user (mechanic) ──▶  mechanicverification

One-to-Many:  user (customer) ──▶  servicerequests  (many jobs)
              user (mechanic) ──▶  servicerequests  (many jobs)
              servicerequest  ──▶  chat.messages     (embedded)

Many-to-One:  chats.participants  ──▶  users
              payments.customerId ──▶  users
              payments.mechanicId ──▶  users
              reviews.customerId  ──▶  users
              reviews.mechanicId  ──▶  users
```

---

### 🔄 Service Request State Machine

```
                        ┌─────────┐
                        │ PENDING │  ← customer creates request
                        └────┬────┘    broadcast to nearby mechanics
                             │
              ┌──────────────┴──────────────┐
              │ mechanic proposes price      │ customer revises price
              ▼                             │
       ┌──────────────┐                     │
       │ PRICE_REVIEW │◀────────────────────┘
       └──────┬───────┘
              │ customer approves
              ▼
        ┌──────────┐
        │ ASSIGNED │  ← mechanic confirmed, payment initiated
        └─────┬────┘
              │ mechanic starts traveling
              ▼
         ┌─────────┐
         │ ENROUTE │  ← live location tracking active
         └────┬────┘
              │ mechanic arrives
              ▼
       ┌─────────────┐
       │ IN_PROGRESS │  ← repair work started
       └──────┬──────┘
              │ work done
              ▼
        ┌───────────┐
        │ COMPLETED │  ← payment collected, review unlocked
        └───────────┘

  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─
  CANCELLED  ← can exit from: pending, assigned, enroute
              reason stored in cancellationReason
  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─

  Every status transition is recorded in the embedded
  history[] array with timestamp + who changed it.
```

---

### 🌐 API Route Structure

All routes are prefixed with `/api/v1`.

```
/api/v1
│
├── /auth
│   ├── POST   /register              → create account (customer/mechanic)
│   ├── POST   /login                 → email+password login → JWT
│   ├── POST   /logout                → invalidate refresh token
│   ├── POST   /refresh-token         → rotate access token
│   ├── POST   /forgot-password       → send OTP to email
│   ├── POST   /reset-password        → verify OTP + set new password
│   └── GET    /me                    → get logged-in user info
│
├── /customer                         [JWT required]
│   ├── GET    /mechanics/nearby       → geo-search mechanics (public)
│   ├── GET    /mechanics/:id          → mechanic profile
│   │
│   ├── POST   /service-requests       → create new service request
│   ├── GET    /service-requests        → list my requests
│   ├── GET    /requests/:id           → request detail
│   ├── PATCH  /requests/:id/cancel    → cancel request
│   ├── POST   /requests/:id/approve-price   → accept mechanic's revised price
│   ├── POST   /requests/:id/reject-price    → reject + re-broadcast
│   ├── PATCH  /requests/:id/revise-price    → customer edits their offered price
│   │
│   ├── PATCH  /profile               → update name/phone/address
│   ├── POST   /avatar                → upload profile photo (multipart)
│   ├── POST   /upload/images         → upload service issue photos
│   │
│   └── /vehicles
│       ├── GET    /                  → list my vehicles
│       ├── POST   /                  → add vehicle
│       ├── PUT    /:vehicleId        → update vehicle
│       ├── DELETE /:vehicleId        → delete vehicle
│       └── PATCH  /:vehicleId/default → set as default vehicle
│
├── /mechanic                         [JWT required]
│   ├── GET    /profile               → own profile
│   ├── PATCH  /profile               → update profile info
│   ├── POST   /avatar                → upload profile photo
│   │
│   ├── GET    /requests              → available/assigned jobs
│   ├── GET    /requests/:id          → job detail
│   ├── POST   /requests/:id/accept   → accept a job
│   ├── PATCH  /requests/:id/status   → update job status
│   ├── POST   /requests/:id/revise-price   → propose revised price
│   │
│   ├── GET    /earnings              → earnings summary
│   ├── GET    /reviews               → my ratings
│   ├── GET    /calendar              → schedule view
│   │
│   └── /service-areas
│       ├── GET    /                  → list coverage zones
│       ├── POST   /                  → add coverage zone
│       ├── PUT    /:areaId           → update zone
│       └── DELETE /:areaId           → remove zone
│
├── /admin                            [JWT + admin role required]
│   ├── GET    /dashboard             → platform stats
│   ├── GET    /users                 → all users list
│   ├── PATCH  /users/:id/status      → activate/deactivate user
│   ├── GET    /requests              → all service requests
│   ├── GET    /verifications         → pending mechanic KYC queue
│   ├── PATCH  /verifications/:id/approve  → approve mechanic
│   └── PATCH  /verifications/:id/reject   → reject with reason
│
├── /payments                         [JWT required]
│   ├── POST   /create-order          → create Razorpay order
│   ├── POST   /verify                → verify Razorpay signature
│   ├── GET    /history               → payment history
│   └── POST   /:id/refund            → initiate refund
│
├── /chat                             [JWT required]
│   ├── GET    /                      → list my chats
│   ├── GET    /:requestId            → chat for a specific job
│   └── POST   /:requestId/messages   → send a message (REST fallback)
│
└── /reviews                          [JWT required]
    ├── POST   /                      → submit review (after completed job)
    ├── GET    /mechanic/:id          → mechanic's public reviews
    └── GET    /my                    → reviews I've written
```

---

### ⚡ Real-Time Events (Socket.IO)

Namespace: `/requests`

```
CLIENT  ──── emit ────────────────────────────────▶  SERVER
─────────────────────────────────────────────────────────────
join_request          { requestId }   → join room for a job
send_message          { requestId, content, type }  → chat
mechanic_location     { requestId, lat, lng }       → GPS update
typing                { requestId }                 → typing indicator

SERVER  ──── emit ────────────────────────────────▶  CLIENT
─────────────────────────────────────────────────────────────
request_update        { requestId, status, ... }   → status changed
new_message           { message, sender }          → chat message
mechanic_location     { lat, lng }                 → live tracking
price_revision        { requestId, newPrice }      → mechanic revised price
price_approved        { requestId }                → customer approved
request_cancelled     { requestId, reason }        → job cancelled
new_request_nearby    { request }                  → broadcast to mechanics
```

---

### 🔐 Security Architecture

```
Request Flow:
─────────────────────────────────────────────────────────────
Browser/App  →  Rate Limiter  →  Helmet  →  CORS  →  Router
                                                       │
                                          ┌────────────┘
                                          │
                                          ▼
                                   authenticateToken  (JWT verify)
                                          │
                                     authorizeRole  (customer|mechanic|admin)
                                          │
                                   Joi Validation  (request body/params)
                                          │
                                    sanitizeInput  (XSS prevention)
                                          │
                                      Controller
                                          │
                                   Error Handler  (structured JSON errors)
─────────────────────────────────────────────────────────────

JWT Strategy:
  • Access Token:  15 min expiry,  stored in memory / localStorage
  • Refresh Token: 7 day expiry,   httpOnly cookie
  • Rotation:      new refresh token issued on every /refresh-token call
  • Blacklisting:  refresh tokens invalidated on logout

Password Storage:
  • bcrypt with salt rounds: 12
  • passwordHash field has select: false  → never returned in queries

Upload Security:
  • multer: memory storage, 10 MB limit, mime type whitelist
  • Files streamed directly to Cloudinary (never written to disk)
  • Cloudinary folders: roadmate/avatars/, roadmate/service-images/, etc.
```

---

### 📦 File / Folder Structure (Backend)

```
backend/
├── app.js                    Express app setup (middlewares, routes)
├── server.js                 HTTP + Socket.IO server bootstrap
│
└── src/
    ├── config/
    │   ├── database.js       Mongoose connection + retry logic
    │   ├── logger.js         Winston logger config
    │   └── swagger.js        OpenAPI spec
    │
    ├── controllers/
    │   ├── authController.js
    │   ├── customerController.js
    │   ├── mechanicController.js
    │   ├── adminController.js
    │   ├── requestController.js
    │   ├── paymentController.js
    │   ├── chatController.js
    │   ├── reviewController.js
    │   └── userController.js  (shared: avatar upload, profile update)
    │
    ├── middlewares/
    │   ├── authMiddleware.js       JWT verify + role guard
    │   ├── validationMiddleware.js Joi schema runner
    │   ├── uploadMiddleware.js     multer → Cloudinary pipeline
    │   ├── errorMiddleware.js      global error handler
    │   └── rateLimitMiddleware.js  per-route rate limits
    │
    ├── models/
    │   ├── User.js                 (+ embedded vehicleSchema)
    │   ├── ServiceRequest.js       (+ embedded historySchema, noteSchema)
    │   ├── Payment.js
    │   ├── Review.js
    │   ├── Chat.js                 (+ embedded messageSchema)
    │   ├── MechanicVerification.js
    │   └── OTP.js
    │
    ├── routes/
    │   ├── authRoutes.js
    │   ├── customerRoutes.js
    │   ├── mechanicRoutes.js
    │   ├── adminRoutes.js
    │   ├── paymentRoutes.js
    │   ├── chatRoutes.js
    │   └── reviewRoutes.js
    │
    └── services/
        ├── emailService.js         Nodemailer HTML templates
        ├── notificationService.js  push / in-app alerts
        ├── otpService.js           OTP generation + send
        ├── socketService.js        Socket.IO event handlers
        └── uploadService.js        Cloudinary stream helper
```

---

## 🛠️ Installation & Setup

### **Prerequisites**
```bash
Node.js >= 16.x
MongoDB >= 5.x
Git
npm or yarn
```

### **Backend Setup**
```bash
# Clone repository
git clone <repository-url>
cd roadmate/backend

# Install dependencies
npm install

# Environment configuration
cp .env.example .env
# Edit .env with your configurations:
# - MongoDB URI
# - JWT secrets
# - Razorpay keys
# - Cloudinary config
# - Email service credentials

# Create demo users
node create-demo-users.js

# Start development server
npm run dev
```

### **Frontend Setup**
```bash
cd roadmate/frontend

# Install dependencies
npm install

# Start development server
npm start
```

### **Environment Variables**
```env
# Backend .env
NODE_ENV=development
PORT=4000
MONGODB_URI=mongodb://localhost:27017/roadmate
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret
CLOUDINARY_URL=your-cloudinary-url
EMAIL_SERVICE_API_KEY=your-email-key
GOOGLE_MAPS_API_KEY=your-maps-key
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
