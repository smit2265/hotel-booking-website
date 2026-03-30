
# Project Directory Structure

This document provides a clear overview of the main folders and files in your hotel booking project (as of March 30, 2026):

---

## Root Directory

- `DFD-IMAGE-PROMPTS-UPDATED.txt`
- `HOW-TO-GENERATE-DFD-IMAGES.txt`
- `package.json`
- `PROJECT_DOCUMENTATION.md`
- `README.md`
- `TODO.md`

## backend/

- `package.json`
- `server.js`
- **config/**
    - `db.js`
- **controllers/**
    - `adminController.js`
    - `authController.js`
    - `billController.js`
    - `bookingController.js`
    - `couponController.js`
    - `favoritesController.js`
    - `feedbackController.js`
    - `hotelController.js`
    - `notificationController.js`
    - `partnerReportController.js`
    - `paymentController.js`
    - `payoutController.js`
    - `reviewController.js`
    - `roomController.js`
- **middleware/**
    - `admin.js`
    - `auth.js`
    - `multerConfig.js`
- **models/**
    - `Booking.js`
    - `CommissionLedger.js`
    - `Coupon.js`
    - `CouponUsage.js`
    - `Feedback.js`
    - `Hotel.js`
    - `Notification.js`
    - `Payment.js`
    - `Payout.js`
    - `PayoutRequest.js`
    - `Review.js`
    - `Room.js`
    - `User.js`
- **routes/**
    - `adminCouponRoutes.js`
    - `adminRoutes.js`
    - `authRoutes.js`
    - `bookingRoutes.js`
    - `couponRoutes.js`
    - `favoritesRoutes.js`
    - `feedbackRoutes.js`
    - `hotelRoutes.js`
    - `notificationRoutes.js`
    - `paymentRoutes.js`
    - `payoutRoutes.js`
    - `reviewRoutes.js`
    - `roomRoutes.js`
- **uploads/**
    - `images-*.avif`
- **utils/**
    - `commission.js`
    - `email.js`
    - `pdfBill.js`
    - `reminderCron.js`
    - `syncLedger.js`
    - `warningEmail.js`

## dfd image/

## dfd level 1-0/

- `ALL-DFD-PROMPTS.txt`
- `dfd-admin-panel.html`
- `dfd-image-prompts.txt`
- `dfd-level0-context.html`
- `dfd-partner-panel.html`
- `dfd-user-panel.html`

## dfd-level2-important/

- `01-authentication-flow.html`
- `02-hotel-search-booking.html`
- `03-payment-commission.html`
- `04-cancellation-refund.html`
- `05-partner-hotel-room-mgmt.html`
- `06-payout-commission.html`
- `dfd-level2-image-prompts.txt`

## frontend/

- `eslint.config.js`
- `index.html`
- `jsconfig.json`
- `package.json`
- `postcss.config.js`
- `tailwind.config.js`
- `vite.config.js`
- **src/**
    - `App.jsx`
    - `index.css`
    - `main.jsx`
    - **components/**
        - `AnimatedCard.jsx`
        - `AnimatedCounter.jsx`
        - ...
    - **context/**
        - ...
    - **data/**
        - ...
    - **hooks/**
    - **layouts/**
    - **pages/**
    - **routes/**
    - **services/**

---

> **Note:** Update this file as your project structure changes.