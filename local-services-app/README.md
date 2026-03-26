# LocalConnect - Contact & Local Services Management System

A complete frontend-only project built with HTML, CSS, and vanilla JavaScript.

## How to Run
Simply open `index.html` in any browser. No server needed!

## Demo Accounts
| Role   | Email            | Password |
|--------|------------------|----------|
| User   | user@test.com    | 123456   |
| Owner  | owner@test.com   | 123456   |
| Admin  | admin@test.com   | 123456   |

## Features
- 🔐 Authentication (Login/Signup with role selection)
- 👥 Role-based access (User, Owner, Admin)
- 🏥 Category pages (Hospitals, Beauticians, Schools)
- 🔍 Search & Filters (area, rating, type, 24x7)
- ⭐ Reviews & Ratings (dynamic average)
- 📋 Dashboard (overview, my listings, add listing, reviews)
- ✅ Admin: Approve/reject listings, manage users
- 🔖 Bookmark/favorite listings
- 📱 Fully responsive design
- 📄 Pagination

## Folder Structure
```
local-services-app/
├── index.html    # Main HTML with all pages
├── styles.css    # Complete styling
├── data.js       # Mock database (users, listings, reviews)
├── app.js        # Application logic
└── README.md     # This file
```

## API Routes (Conceptual)
If converted to full-stack:
- POST /api/auth/register
- POST /api/auth/login
- GET /api/listings?category=&area=&rating=
- POST /api/listings
- PUT /api/listings/:id/approve
- GET /api/reviews/:listingId
- POST /api/reviews
- GET /api/admin/users
