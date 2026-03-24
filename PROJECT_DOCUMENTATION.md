# Hotel Booking System - Project Documentation

## 1. SYSTEM PROMPT / PROCESS DESCRIPTION

### Project Overview
**Project Name:** Hotel Booking Platform  
**Project Type:** Full-Stack Web Application  
**Description:** A comprehensive hotel booking system with three distinct user roles: User, Partner, and Admin. The platform enables users to browse hotels, book rooms, make payments, and leave reviews. Partners can manage their hotels and rooms, while administrators oversee the entire system.

### User Roles
1. **User (Customer)**
   - Register/Login
   - Browse hotels and search by location
   - View hotel details, amenities, and reviews
   - Book rooms with date selection
   - Apply coupon codes for discounts
   - Make payments via Razorpay
   - View booking history and status
   - Cancel bookings
   - Add hotels to favorites
   - Leave reviews and ratings
   - Submit feedback to admin

2. **Partner (Hotel Owner)**
   - Register/Login
   - Add new hotels with details and images
   - Manage hotel information
   - Add/manage rooms (types, pricing, availability)
   - View bookings for their hotels
   - Process cancellations
   - View earnings and commission reports
   - Manage payout requests
   - View feedback

3. **Admin**
   - Login to admin dashboard
   - Manage all users (view, block/unblock)
   - Approve/reject partner hotel listings
   - Manage all bookings
   - View all payments
   - Create and manage coupons
   - View feedback from users
   - Generate reports (bookings, payments, partners)
   - Manage commission settings

### Core Features
- **Authentication:** JWT-based authentication with role-based access control
- **Hotel Management:** CRUD operations for hotels and rooms
- **Booking System:** Date-based room availability checking, booking confirmation
- **Payment Integration:** Razorpay payment gateway integration
- **Coupon System:** Discount codes with percentage/fixed discounts
- **Review System:** User reviews and ratings for hotels
- **Commission Tracking:** Automatic commission calculation for partner earnings
- **Payout System:** Monthly payout processing for partners
- **Notifications:** Email notifications for booking reminders, confirmations
- **Feedback System:** User-to-admin communication

---

## 2. DATA FLOW DIAGRAM (DFD)

### Level 0: Context Diagram

```
+------------------------------------------------------------------+
|                      HOTEL BOOKING SYSTEM                         |
|                                                                   |
|  +----------+    +----------+    +----------+         +----------+|
|  |  USER    |    | PARTNER  |    |  ADMIN   |         | RAZORPAY ||
|  +----+-----+    +----+-----+    +----+-----+         +----+-----+|
|       |               |               |                    |       |
|       +---------------+---------------+--------------------+       |
|                                                                   |
|                       +-------------------+                    |
|                       |HOTEL BOOKING SYS  |                    |
|                       |                   |                    |
|                       | +---------------+ |                    |
|                       | |MongoDB Database| |                    |
|                       | +---------------+ |                    |
|                       +-------------------+                    |
+------------------------------------------------------------------+
```

### Level 1: Main Processes

```
+------------------------------------------------------------------+
|                           USER                                    |
|  +-------------+                                                  |
|  |  Login/     |                                                  |
|  |  Register   |                                                  |
|  +-----+-------+                                                  |
|        |                                                          |
|        v                                                          |
|  +----------------------------------------------------------------+
|  |                    HOTEL BOOKING SYSTEM                        |
|  |                                                                 |
|  |  +------------+  +------------+  +------------+  +------------+|
|  |  |  Auth      |  |  Hotel     |  |  Booking   |  |  Payment   ||
|  |  |  Service   |  |  Service   |  |  Service   |  |  Service   ||
|  |  +------+-----+  +------+-----+  +------+-----+  +------+-----+|
|  |         |               |               |               |       |
|  |         +---------------+---------------+---------------+       |
|  |                         |               |                       |
|  |                         v               v                       |
|  |                +-------------------+                            |
|  |                |   MongoDB Database |                            |
|  |                +-------------------+                            |
|  +----------------------------------------------------------------+
|        ^                                                          |
|        |                                                          |
|  +-----+-------+    +----------+    +----------+                  |
|  |  View       |    |  Manage  |    |  View    |                  |
|  |  Hotels     |    |  Hotels  |    |  Reports |                  |
|  +-------------+    +----------+    +----------+                  |
|       USER              PARTNER              ADMIN                 |
+------------------------------------------------------------------+
```

### Level 2: Detailed Process Flow

```
+------------------------------------------------------------------+
|                     DETAILED DATA FLOW                            |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                    FRONTEND (React)                          |
|  |  +----------+  +----------+  +----------+  +----------+      |
|  |  |  Home    |  |  Hotel   |  |  Booking |  |  Admin   |      |
|  |  |  Page    |  |  Details |  |  Page    |  |  Panel   |      |
|  |  +----+-----+  +----+-----+  +----+-----+  +----+-----+      |
|  |       |             |             |             |             |
|  |       +-------------+-------------+-------------+             |
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    BACKEND API (Express.js)                  |
|  |  |                                                               |
|  |  |  +-----------------------------------------------------------+|
|  |  |  |                    ROUTES & CONTROLLERS                   ||
|  |  |  |                                                           ||
|  |  |  |  +----------+  +----------+  +----------+  +-----------+ ||
|  |  |  |  |  Auth    |  |  Hotel   |  |  Booking |  |  Payment  || ||
|  |  |  |  | Routes   |  | Routes   |  | Routes   |  | Routes    || ||
|  |  |  |  +----+-----+  +----+-----+  +----+-----+  +----+------+ ||
|  |  |  |       |            |            |            |            ||
|  |  |  |  +----+-----+  +----+-----+  +----+-----+  +----+------+ ||
|  |  |  |  |  Auth    |  |  Hotel   |  |  Booking |  |  Payment  || ||
|  |  |  |  |Controller|  |Controller|  |Controller|  |Controller || ||
|  |  |  |  +----+-----+  +----+-----+  +----+-----+  +----+------+ ||
|  |  |  |       |            |            |            |            ||
|  |  |  |       +------------+------------+------------+            ||
|  |  |  |                         |                             ||
|  |  |  |                         v                             ||
|  |  |  |               +-----------------+                   ||
|  |  |  |               |   Middleware    |                   ||
|  |  |  |               |  - Auth         |                   ||
|  |  |  |               |  - Admin        |                   ||
|  |  |  |               +--------+--------+                   ||
|  |  |  +-----------------------------------------------------------+|
|  |  |                         |                             ||
|  |  |                         v                             ||
|  |  |  +-----------------------------------------------------------+|
|  |  |  |                    MONGODB DATABASE                      ||
|  |  |  |                                                           ||
|  |  |  |  +----------+  +----------+  +----------+  +----------+ ||
|  |  |  |  |  User    |  |  Hotel   |  |  Room    |  |  Booking | ||
|  |  |  |  +----------+  +----------+  +----------+  +----------+ ||
|  |  |  +-----------------------------------------------------------+|
|  |  +---------------------------------------------------------------+
|  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

---

## 3. DATA DICTIONARY

### 3.1 User Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| name | String | Yes | User's full name (max 50 chars) |
| email | String | Yes | Unique email address |
| password | String | Yes | Hashed password (min 6 chars) |
| role | String | Yes | Enum: 'user', 'partner', 'admin' |
| phone | String | No | Contact number |
| bankDetails | Object | No | Bank account details for partners |
| isBlocked | Boolean | No | Account blocking status |
| favorites | Array | No | List of favorite hotel IDs |
| resetOtp | String | No | Password reset OTP |
| resetOtpExpiry | Date | No | OTP expiration time |
| createdAt | Date | No | Account creation timestamp |

### 3.2 Hotel Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| name | String | Yes | Hotel name (max 100 chars) |
| description | String | Yes | Hotel description |
| location | String | Yes | Hotel location |
| address | String | Yes | Full address |
| city | String | No | City |
| state | String | No | State |
| country | String | No | Country (default: India) |
| mapLink | String | No | Google Maps link |
| checkInTime | String | No | Check-in time (default: 10:00) |
| checkOutTime | String | No | Check-out time (default: 09:00) |
| images | Array | No | Hotel images URLs |
| amenities | Array | No | List of amenities |
| ownerId | ObjectId | Yes | Reference to User (partner) |
| email | String | Yes | Hotel contact email |
| rating | Number | No | Average rating (0-5) |
| reviewCount | Number | No | Number of reviews |
| isApproved | Boolean | No | Admin approval status |
| createdAt | Date | No | Creation timestamp |

### 3.3 Room Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| hotelId | ObjectId | Yes | Reference to Hotel |
| roomType | String | Yes | Enum: 'standard', 'deluxe', 'suite', 'presidential' |
| price | Number | Yes | Room price per night |
| capacity | Number | Yes | Guest capacity (default: 2) |
| images | Array | No | Room images |
| amenities | Array | No | Room amenities |
| totalRooms | Number | No | Total rooms available (min: 1) |
| availability | Boolean | No | Room availability status |
| createdAt | Date | No | Creation timestamp |

### 3.4 Booking Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| userId | ObjectId | Yes | Reference to User |
| hotelId | ObjectId | Yes | Reference to Hotel |
| roomId | ObjectId | Yes | Reference to Room |
| checkIn | Date | Yes | Check-in date |
| checkOut | Date | Yes | Check-out date |
| totalPrice | Number | Yes | Total booking price |
| numberOfGuests | Number | No | Number of guests |
| numberOfRooms | Number | No | Number of rooms booked |
| bookingStatus | String | No | Enum: 'confirmed', 'cancelled', 'completed' |
| paymentStatus | String | No | Enum: 'paid', 'refunded', 'pending' |
| razorpayOrderId | String | No | Razorpay order ID |
| razorpayPaymentId | String | No | Razorpay payment ID |
| razorpaySignature | String | No | Payment signature |
| refundAmount | Number | No | Refund amount |
| refundType | String | No | Enum: 'full', 'partial', 'none' |
| cancelledAt | Date | No | Cancellation timestamp |
| cancellationReason | String | No | Reason for cancellation |
| cancelledBy | String | No | Who cancelled: 'user', 'partner', 'admin' |
| guestDetails | Object | No | Guest contact information |
| couponCode | String | No | Applied coupon code |
| discountApplied | Number | No | Discount amount |
| originalPrice | Number | No | Price before discount |
| reminderSentAt | Date | No | Reminder sent timestamp |
| createdAt | Date | No | Booking creation timestamp |

### 3.5 Payment Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| bookingId | ObjectId | Yes | Reference to Booking |
| userId | ObjectId | Yes | Reference to User |
| hotelId | ObjectId | Yes | Reference to Hotel |
| orderId | String | Yes | Razorpay order ID |
| paymentId | String | No | Razorpay payment ID |
| amount | Number | Yes | Payment amount |
| currency | String | No | Currency (default: INR) |
| method | String | No | Payment method: 'card', 'upi', 'netbanking' |
| status | String | No | Enum: 'created', 'paid', 'failed', 'refunded' |
| refundAmount | Number | No | Refund amount |
| createdAt | Date | No | Payment creation timestamp |
| paidAt | Date | No | Payment completion timestamp |

### 3.6 Review Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| userId | ObjectId | Yes | Reference to User |
| hotelId | ObjectId | Yes | Reference to Hotel |
| bookingId | ObjectId | No | Reference to Booking |
| rating | Number | Yes | Rating (1-5) |
| comment | String | Yes | Review comment (max 500 chars) |
| isApproved | Boolean | No | Approval status |
| createdAt | Date | No | Review timestamp |

### 3.7 Feedback Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| senderId | ObjectId | No | Reference to User |
| senderName | String | No | Sender name (default: Anonymous) |
| senderEmail | String | No | Sender email |
| recipientRole | String | No | Recipient role (default: 'admin') |
| subject | String | Yes | Feedback subject (max 100 chars) |
| message | String | Yes | Feedback message (max 1000 chars) |
| isRead | Boolean | No | Read status |
| createdAt | Date | No | Feedback timestamp |

### 3.8 Coupon Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| code | String | Yes | Unique coupon code |
| description | String | Yes | Coupon description |
| discountType | String | Yes | Enum: 'percentage', 'fixed' |
| discountValue | Number | Yes | Discount value |
| minBookingAmount | Number | No | Minimum booking amount |
| maxDiscountAmount | Number | No | Maximum discount cap |
| validFrom | Date | No | Coupon valid from date |
| validUntil | Date | Yes | Coupon expiry date |
| usageLimit | Number | No | Total usage limit |
| usageCount | Number | No | Times used |
| perUserLimit | Number | No | Per-user usage limit |
| isActive | Boolean | No | Active status |
| applicableHotels | Array | No | Applicable hotel IDs |
| createdAt | Date | No | Creation timestamp |

### 3.9 CouponUsage Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| userId | ObjectId | Yes | Reference to User |
| couponId | ObjectId | Yes | Reference to Coupon |
| bookingId | ObjectId | No | Reference to Booking |
| discountApplied | Number | Yes | Discount amount applied |
| usedAt | Date | No | Usage timestamp |

### 3.10 Payout Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| partnerId | ObjectId | Yes | Reference to User (partner) |
| month | Number | Yes | Payout month (1-12) |
| year | Number | Yes | Payout year |
| totalEarnings | Number | Yes | Total earnings amount |
| ledgerIds | Array | No | Commission ledger references |
| status | String | No | Enum: 'pending', 'paid' |
| paidAt | Date | No | Payment timestamp |
| bankDetails | Object | No | Bank account details |
| createdAt | Date | No | Creation timestamp |

### 3.11 CommissionLedger Entity
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | Yes | Unique identifier |
| bookingId | ObjectId | Yes | Reference to Booking |
| paymentId | ObjectId | No | Reference to Payment |
| hotelId | ObjectId | Yes | Reference to Hotel |
| partnerId | ObjectId | Yes | Reference to User (partner) |
| userId | ObjectId | Yes | Reference to User |
| originalPrice | Number | Yes | Original booking price |
| discountAmount | Number | No | Discount applied |
| finalPaidAmount | Number | Yes | Final paid amount |
| commissionRate | Number | No | Commission percentage (default: 15%) |
| commissionAmount | Number | Yes | Platform commission |
| hotelEarnings | Number | Yes | Partner earnings |
| platformRevenue | Number | Yes | Platform revenue |
| couponCode | String | No | Coupon code used |
| paymentStatus | String | No | Enum: 'pending', 'paid_out', 'refunded' |
| payoutId | ObjectId | No | Reference to Payout |
| createdAt | Date | No | Creation timestamp |

---

## 4. ENTITY RELATIONSHIP DIAGRAM (ERD)

```
+------------------------------------------------------------------+
|                  HOTEL BOOKING SYSTEM - ERD                       |
|                                                                   |
|    +----------+         +----------+                              |
|    |  USER    |         |  USER    |                              |
|    |(Partner) |         | (Admin)  |                              |
|    +----+-----+         +----------+                              |
|         |                                                        |
|         | owns                                                  |
|         | 1:N                                                  |
|         v                                                      |
|    +----------+       1       +----------+                       |
|    |  HOTEL   |<-------------|   ROOM   |                       |
|    |          |              |          |                       |
|    | _id      |              | _id      |                       |
|    | name     |              | hotelId -+                       |
|    | ownerId -+              | roomType |                       |
|    | rating   |              | price    |                       |
|    +----+-----+              +----------+                       |
|         |                                                        |
|         | has                                                  |
|         | 1:N                                                  |
|         v                                                      |
|    +----------+         +----------+                             |
|    |  REVIEW  |         |  BOOKING |                             |
|    |          |         |          |                             |
|    | _id      |         | _id      |                             |
|    | hotelId -+         | userId --+                             |
|    | userId --+         | hotelId -+                             |
|    | rating   |         | roomId  -+                             |
|    +----------+         | checkIn  |                             |
|                         | checkOut |                             |
|                         +----+-----+                             |
|                               |                                  |
|                               | has                              |
|                               | 1:1                              |
|                               v                                  |
|                         +----------+                             |
|                         | PAYMENT  |                             |
|                         |          |                             |
|                         | _id      |                             |
|                         | bookingId-+                            |
|                         +----------+                             |
|                                                                   |
|    +----------+         +----------+         +----------+        |
|    |  COUPON  |         | COUPON   |         |  PAYOUT  |        |
|    |          |         |  USAGE   |         |          |        |
|    | _id      |         | _id      |         | _id      |        |
|    | code     |<--------| couponId |         | partnerId-+        |
|    | discount |         | userId   |         | month    |        |
|    +----+-----+         +----------+         | year     |        |
|         |                                    | status   |        |
|         | applicable                         +----+-----+        |
|         | N:M                                     |              |
|         v                                         | belongs      |
|    +----------+                                   | 1:N          |
|    |  HOTEL   |                                   v              |
|    +----------+                          +-------------+          |
|                                           |COMMISSION   |          |
|    +----------+         +----------+      |   LEDGER    |          |
|    |   USER   |         | FEEDBACK |      |             |          |
|    |          |         |          |      | _id         |          |
|    | _id      |         | _id      |      | bookingId   |          |
|    | name     |<--------| senderId |      | hotelId  ---+          |
|    | email    |         | subject  |      | partnerId ---+          |
|    +----------+         +----------+      +-------------+          |
+------------------------------------------------------------------+

Legend:
---->  One-to-One (1:1)
-----  One-to-Many (1:N)
<----  Many-to-One (N:1)
---->  Many-to-Many (N:M)
```

### Relationship Summary

| Entity 1 | Relationship | Entity 2 | Type |
|----------|--------------|----------|------|
| User (Partner) | owns | Hotel | 1:N |
| Hotel | has | Room | 1:N |
| Hotel | has | Review | 1:N |
| Hotel | has | Booking | 1:N |
| Hotel | has | CommissionLedger | 1:N |
| User | makes | Booking | 1:N |
| User | writes | Review | 1:N |
| User | sends | Feedback | 1:N |
| User | uses | Coupon (CouponUsage) | 1:N |
| User (Partner) | receives | Payout | 1:N |
| Booking | has | Payment | 1:1 |
| Booking | has | CommissionLedger | 1:1 |
| Booking | uses | Coupon (CouponUsage) | 1:N |
| Coupon | applicable to | Hotel | N:M |
| Payout | contains | CommissionLedger | 1:N |

---

## 5. SYSTEM ARCHITECTURE

### Technology Stack
- **Frontend:** React.js, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Payment Gateway:** Razorpay
- **File Storage:** Cloudinary (optional) / Local storage
- **Email Service:** Nodemailer

### API Endpoints Overview

| Module | Endpoints |
|--------|-----------|
| Auth | /api/auth/register, /api/auth/login, /api/auth/forgot-password |
| Hotels | /api/hotels (CRUD), /api/hotels/search, /api/hotels/:id |
| Rooms | /api/rooms (CRUD), /api/rooms/hotel/:hotelId |
| Bookings | /api/bookings (CRUD), /api/bookings/user/:userId |
| Payments | /api/payments/create, /api/payments/verify |
| Reviews | /api/reviews (CRUD), /api/reviews/hotel/:hotelId |
| Coupons | /api/coupons (CRUD), /api/coupons/validate |
| Feedback | /api/feedback (CRUD), /api/feedback/admin |
| Payouts | /api/payouts (CRUD), /api/payouts/partner/:partnerId |
| Admin | /api/admin/users, /api/admin/hotels/approve, /api/admin/reports |

---

## 6. USER PANEL DIAGRAMS

### 6.1 User Panel - Use Case Diagram

```
+------------------------------------------------------------------+
|                    USER PANEL - USE CASE DIAGRAM                  |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                         USER                                  |
|  |  +-------------+  +-------------+  +-------------+            |
|  |  |   Login/    |  |   Browse    |  |   Search    |            |
|  |  |   Register  |  |   Hotels    |  |   Hotels    |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |  +------+------+  +------+------+  +------+------+            |
|  |  |   View      |  |   Filter    |  |   Sort      |            |
|  |  |   Reviews   |  |   by Price  |  |   by Rating |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |         +----------------+----------------+                    |
|  |                         |                |                    |
|  |                         v                v                    |
|  |  +---------------------------------------------------------------+
|  |  |                    HOTEL BOOKING SYSTEM                      |
|  |  |                                                               |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   Book      |  |   Apply     |  |   Make      |            |
|  |  |  |   Room      |  |   Coupon    |  |   Payment   |            |
|  |  |  +------+------+  +------+------+  +------+------+            |
|  |  |         |                |                |                    |
|  |  |         +----------------+----------------+                    |
|  |  |                         |                |                    |
|  |  |                         v                v                    |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   View      |  |   Add to    |  |   Leave     |            |
|  |  |  |   Bookings  |  |   Favorites |  |   Review    |            |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  +---------------------------------------------------------------+
|  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 6.2 User Panel - Data Flow Diagram (Level 1)

```
+------------------------------------------------------------------+
|                  USER PANEL - DATA FLOW DIAGRAM                  |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                      USER INTERFACE                          |
|  |                                                               |
|  |  +----------+  +----------+  +----------+  +----------+      |
|  |  |  Home    |  |  Hotel   |  |  Booking |  |  User    |      |
|  |  |  Page    |  |  Details |  |  Page    |  |Dashboard |      |
|  |  +----+-----+  +----+-----+  +----+-----+  +----+-----+      |
|  |       |             |             |             |             |
|  |       +-------------+-------------+-------------+             |
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    FRONTEND SERVICES                        |
|  |  |                                                               |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  |  | authService  |  |hotelService  |  |bookingService|       |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |         |                 |                 |               |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |  |paymentService|  |reviewService |  |couponService |       |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    API GATEWAY                             |
|  |  |              (Express.js Routes)                           |
|  |  |                                                           |
|  |  |  /api/auth/*  /api/hotels/*  /api/bookings/*              |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 CONTROLLER LAYER                           |
|  |  |                                                           |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  |  |authController|  |hotelController| |bookingController|   |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 DATABASE LAYER                             |
|  |  |                 (MongoDB)                                  |
|  |  |                                                           |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  |  |  User    |  | Hotel    |  |  Room    |  | Booking  |   |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 6.3 User Panel - Module Hierarchy

```
USER PANEL MODULES
|
+-- Public Pages
|   +-- HomePage (Landing page with featured hotels)
|   +-- LoginPage (User authentication)
|   +-- SignupPage (User registration)
|   +-- HotelsPage (Hotel listing with filters)
|   +-- HotelDetailsPage (Hotel information, rooms, reviews)
|   +-- BookingPage (Room selection, date picker, payment)
|   +-- DealsPage (Special offers and coupons)
|   +-- AboutPage (About the platform)
|   +-- ContactPage (Contact form)
|   +-- ForgotPasswordPage (Password reset)
|
+-- User Protected Routes (/user/*)
|   +-- UserLayout
|       +-- UserDashboard (Overview, recent bookings)
|       +-- UserBookings (Booking history, cancellations)
|       +-- UserPayments (Payment history)
|       +-- UserFavorites (Saved hotels)
|       +-- UserProfile (Profile management)
|       +-- UserFeedback (Submit feedback to admin)
```

---

## 7. PARTNER PANEL DIAGRAMS

### 7.1 Partner Panel - Use Case Diagram

```
+------------------------------------------------------------------+
|                  PARTNER PANEL - USE CASE DIAGRAM                 |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                        PARTNER                                |
|  |  +-------------+  +-------------+  +-------------+            |
|  |  |   Login     |  |   Add       |  |   Manage    |            |
|  |  |             |  |   Hotel     |  |   Hotel     |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |  +------+------+  +------+------+  +------+------+            |
|  |  |   View      |  |   Upload    |  |   Update    |            |
|  |  |   Dashboard |  |   Images    |  |   Details   |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |         +----------------+----------------+                    |
|  |                         |                |                    |
|  |                         v                v                    |
|  |  +---------------------------------------------------------------+
|  |  |                    HOTEL BOOKING SYSTEM                      |
|  |  |                                                               |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   View      |  |   Process   |  |   View      |            |
|  |  |  |   Bookings  |  |   Cancel    |  |   Earnings  |            |
|  |  |  +------+------+  +------+------+  +------+------+            |
|  |  |         |                |                |                    |
|  |  |         +----------------+----------------+                    |
|  |  |                         |                |                    |
|  |  |                         v                v                    |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   View      |  |   View      |  |   Update    |            |
|  |  |  |   Reports   |  |   Reviews   |  |   Profile   |            |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  +---------------------------------------------------------------+
|  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 7.2 Partner Panel - Data Flow Diagram (Level 1)

```
+------------------------------------------------------------------+
|                PARTNER PANEL - DATA FLOW DIAGRAM                  |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                     PARTNER INTERFACE                         |
|  |                                                               |
|  |  +----------+  +----------+  +----------+  +----------+      |
|  |  | Partner  |  |  Add     |  |  Manage  |  |  Room    |      |
|  |  |Dashboard |  |  Hotel   |  |  Hotels  |  |  Mgmt    |      |
|  |  +----+-----+  +----+-----+  +----+-----+  +----+-----+      |
|  |       |             |             |             |             |
|  |       +-------------+-------------+-------------+             |
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    FRONTEND SERVICES                        |
|  |  |                                                               |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  |  | adminService |  |hotelService  |  |bookingService|       |
|  |  |  | (shared)     |  |              |  |              |       |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |         |                 |                 |               |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |  |payoutService |  |roomService   |  |reviewService |       |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    API GATEWAY                             |
|  |  |              (Express.js Routes)                           |
|  |  |                                                           |
|  |  |  /api/hotels/*  /api/rooms/*  /api/bookings/*             |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 CONTROLLER LAYER                           |
|  |  |                                                           |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  |  |hotelController| |roomController|  |payoutController|    |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 DATABASE LAYER                             |
|  |  |                 (MongoDB)                                  |
|  |  |                                                           |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  |  | Hotel    |  |  Room    |  | Booking  |  |  Payout  |   |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 7.3 Partner Panel - Module Hierarchy

```
PARTNER PANEL MODULES
|
+-- Partner Protected Routes (/partner/*)
|   +-- PartnerLayout
|       +-- PartnerDashboard (Earnings overview, recent bookings)
|       +-- AddHotel (Add new hotel with details & images)
|       +-- PartnerHotels (List of partner's hotels)
|       +-- PartnerRooms (Manage rooms for each hotel)
|       +-- PartnerBookings (View bookings, process cancellations)
|       +-- PartnerPayments (Payment history, earnings)
|       +-- PartnerReports (Monthly reports, commission details)
|       +-- PartnerPayouts (Payout requests, bank details)
|       +-- PartnerFeedback (View feedback)
|       +-- PartnerUsers (View customers who booked)
|       +-- PartnerProfile (Profile management)
```

---

## 8. ADMIN PANEL DIAGRAMS

### 8.1 Admin Panel - Use Case Diagram

```
+------------------------------------------------------------------+
|                   ADMIN PANEL - USE CASE DIAGRAM                  |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                         ADMIN                                 |
|  |  +-------------+  +-------------+  +-------------+            |
|  |  |   Login     |  |   Manage    |  |   Approve   |            |
|  |  |             |  |   Users     |  |   Hotels    |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |  +------+------+  +------+------+  +------+------+            |
|  |  |   Block/    |  |   View      |  |   Reject    |            |
|  |  |   Unblock   |  |   Partners  |  |   Hotels    |            |
|  |  +------+------+  +------+------+  +------+------+            |
|  |         |                |                |                    |
|  |         +----------------+----------------+                    |
|  |                         |                |                    |
|  |                         v                v                    |
|  |  +---------------------------------------------------------------+
|  |  |                    HOTEL BOOKING SYSTEM                      |
|  |  |                                                               |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   Create    |  |   View      |  |   Generate  |            |
|  |  |  |   Coupons   |  |   Reviews   |  |   Reports   |            |
|  |  |  +------+------+  +------+------+  +------+------+            |
|  |  |         |                |                |                    |
|  |  |         +----------------+----------------+                    |
|  |  |                         |                |                    |
|  |  |                         v                v                    |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  |  |   Manage    |  |   View      |  |   Process   |            |
|  |  |  |   Commission|  |   Payouts   |  |   Refunds   |            |
|  |  |  +-------------+  +-------------+  +-------------+            |
|  |  +---------------------------------------------------------------+
|  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 8.2 Admin Panel - Data Flow Diagram (Level 1)

```
+------------------------------------------------------------------+
|                 ADMIN PANEL - DATA FLOW DIAGRAM                   |
|                                                                   |
|  +---------------------------------------------------------------+
|  |                      ADMIN INTERFACE                          |
|  |                                                               |
|  |  +----------+  +----------+  +----------+  +----------+      |
|  |  |  Admin   |  |  Manage  |  |  Manage  |  |  View    |      |
|  |  |Dashboard |  |  Users   |  |  Hotels  |  |  Reports |      |
|  |  +----+-----+  +----+-----+  +----+-----+  +----+-----+      |
|  |       |             |             |             |             |
|  |       +-------------+-------------+-------------+             |
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    FRONTEND SERVICES                        |
|  |  |                                                               |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  |  | adminService |  |hotelService  |  |bookingService|       |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |         |                 |                 |               |
|  |  |  +------+-------+  +------+-------+  +------+-------+       |
|  |  |  |couponService |  |paymentService|  |feedbackService|      |
|  |  |  +--------------+  +--------------+  +--------------+       |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                    API GATEWAY                             |
|  |  |              (Express.js Routes)                           |
|  |  |                                                           |
|  |  |  /api/admin/*  /api/hotels/*  /api/bookings/*             |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 CONTROLLER LAYER                           |
|  |  |                                                           |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  |  |adminController| |hotelController| |couponController|    |
|  |  |  +--------------+  +--------------+  +--------------+      |
|  |  +---------------------------------------------------------------+
|  |                         |                                   |
|  |                         v                                   |
|  |  +---------------------------------------------------------------+
|  |  |                 DATABASE LAYER                             |
|  |  |                 (MongoDB)                                  |
|  |  |                                                           |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  |  |  User    |  | Hotel    |  | Booking  |  | Coupon   |   |
|  |  |  +----------+  +----------+  +----------+  +----------+   |
|  |  +---------------------------------------------------------------+
+------------------------------------------------------------------+
```

### 8.3 Admin Panel - Module Hierarchy

```
ADMIN PANEL MODULES
|
+-- Admin Protected Routes (/admin/*)
|   +-- AdminLayout
|       +-- AdminDashboard (System overview, statistics)
|       +-- AdminUsers (Manage all users, block/unblock)
|       +-- AdminPartners (View partner details, manage partners)
|       +-- AdminHotels (Approve/reject hotel listings)
|       +-- AdminRooms (Manage all rooms)
|       +-- AdminBookings (View all bookings)
|       +-- AdminPayments (View all payments, refunds)
|       +-- AdminReviews (Manage reviews)
|       +-- AdminCoupons (Create/manage coupons)
|       +-- AdminFeedback (View user feedback)
|       +-- AdminReports (Generate reports)
|       +-- AdminProfile (Admin profile)
```

---

*Document generated for TY BCA Project - Hotel Booking System*
