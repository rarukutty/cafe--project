# Cafe POS System

A complete, hackathon-grade Cafe POS ecosystem inspired by Square POS, Toast POS, and modern restaurant management systems.

## Features

### Core Modules
- **Authentication** - Signup and login with JWT tokens
- **POS Terminal** - Product grid, cart management, table selection
- **Kitchen Display System (KDS)** - Real-time order tracking with status updates
- **QR Self Ordering** - Mobile-first customer ordering interface
- **Customer Display** - Order status tracking and payment QR
- **Dashboard & Analytics** - Revenue, orders, top products, sales trends
- **Table Management** - Table status tracking and QR code generation
- **Product Management** - Full CRUD for products with categories
- **Category Management** - Custom categories with colors
- **Coupons & Promotions** - Percentage and fixed discounts
- **Payment Methods** - Cash, Card, and UPI QR payments
- **Realtime Synchronization** - Polling-based live updates

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript, TailwindCSS
- **Backend**: Node.js, Express
- **Database**: JSON-based storage (hackathon-friendly)
- **Realtime**: Polling (2-second intervals)

## Getting Started

### Prerequisites
- Node.js installed

### Installation
```bash
npm install
```

### Start Server
```bash
npm start
```

The server will run on `http://localhost:3000`

## Access Points

- **Home**: http://localhost:3000/
- **Login**: http://localhost:3000/login
- **Signup**: http://localhost:3000/signup
- **POS Terminal**: http://localhost:3000/pos
- **Kitchen Display**: http://localhost:3000/kitchen
- **Dashboard**: http://localhost:3000/dashboard
- **QR Ordering**: http://localhost:3000/s/{QR_CODE}
- **Customer Display**: http://localhost:3000/customer/{ORDER_ID}

## Complete Workflow

1. **Employee Authentication**
   - Sign up or login at `/login`
   - Redirected to POS terminal

2. **Place Order (POS)**
   - Select table from dropdown
   - Browse products by category
   - Add items to cart
   - Apply coupon codes
   - Choose payment method (Cash/Card/UPI QR)
   - Order sent to kitchen

3. **Kitchen Operations**
   - View orders in real-time at `/kitchen`
   - Filter by status (Pending/Preparing/Completed)
   - Click to advance order status
   - Mark individual items as complete

4. **Customer QR Ordering**
   - Scan table QR code
   - Opens mobile ordering interface
   - Browse and add products
   - Place order
   - Kitchen receives order instantly

5. **Customer Tracking**
   - View order status at `/customer/{ORDER_ID}`
   - Real-time status updates
   - Payment QR when order completes
   - Thank you message on completion

6. **Analytics Dashboard**
   - View revenue, orders, average order value
   - Sales trend chart
   - Top products and categories
   - Recent orders list

## Design System

- **Background**: #F8FAFC
- **Card**: #FFFFFF
- **Primary Text**: #0F172A
- **Secondary Text**: #64748B
- **Border**: #E2E8F0
- **Accent**: #F97316 (Orange)
- **Success**: #22C55E
- **Warning**: #F59E0B
- **Danger**: #EF4444

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Tables
- `GET /api/tables` - List all tables
- `GET /api/tables/:id` - Get single table
- `GET /api/tables/qr/:code` - Get table by QR code
- `POST /api/tables` - Create table
- `PUT /api/tables/:id` - Update table
- `DELETE /api/tables/:id` - Delete table

### Orders
- `GET /api/orders` - List all orders
- `GET /api/orders/:id` - Get single order
- `GET /api/orders/table/:tableId` - Get orders by table
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/payment` - Update payment
- `DELETE /api/orders/:id` - Delete order

### Coupons
- `GET /api/coupons` - List all coupons
- `GET /api/coupons/validate/:code` - Validate coupon
- `POST /api/coupons` - Create coupon
- `PUT /api/coupons/:id` - Update coupon
- `DELETE /api/coupons/:id` - Delete coupon

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/sales-trend` - Get sales trend data

## Sample QR Codes

Table QR codes for testing:
- Table 1: `/s/ABCD123`
- Table 2: `/s/EFGH456`
- Table 3: `/s/IJKL789`
- Table 4: `/s/MNOP012`
- Table 5: `/s/QRST345`
- Table 6: `/s/UVWX678`

## Sample Coupons

- `WELCOME10` - 10% off (min order ₹200)
- `FLAT50` - ₹50 off (min order ₹300)

## Products Included

**Coffee**
- Cappuccino - ₹180
- Latte - ₹160
- Espresso - ₹120

**Cold Drinks**
- Cold Coffee - ₹150
- Iced Americano - ₹140
- Fresh Orange Juice - ₹100

**Food**
- Classic Burger - ₹250
- Cheese Burger - ₹280
- French Fries - ₹120
- Club Sandwich - ₹220

**Desserts**
- Chocolate Cake - ₹180
- Cheesecake - ₹200

## Realtime Features

- Kitchen display polls every 2 seconds
- Customer display polls every 2 seconds
- Dashboard polls every 5 seconds
- Orders update instantly across all screens

## Architecture

```
cafe-pos/
├── backend/
│   ├── models/
│   │   └── db.js          # Database helper
│   ├── routes/
│   │   ├── auth.js        # Authentication routes
│   │   ├── products.js    # Product routes
│   │   ├── categories.js  # Category routes
│   │   ├── tables.js      # Table routes
│   │   ├── orders.js      # Order routes
│   │   ├── coupons.js     # Coupon routes
│   │   └── dashboard.js   # Dashboard routes
│   └── server.js          # Express server
├── frontend/
│   ├── css/
│   │   └── style.css      # TailwindCSS + custom styles
│   ├── js/
│   │   ├── auth.js        # Authentication logic
│   │   ├── pos.js         # POS terminal logic
│   │   ├── kitchen.js     # Kitchen display logic
│   │   ├── qr-order.js    # QR ordering logic
│   │   ├── customer-display.js # Customer display logic
│   │   └── dashboard.js   # Dashboard logic
│   ├── images/            # Product images
│   ├── index.html         # Landing page
│   ├── login.html         # Login page
│   ├── signup.html        # Signup page
│   ├── pos.html           # POS terminal
│   ├── kitchen.html       # Kitchen display
│   ├── qr-order.html      # QR ordering
│   ├── customer-display.html # Customer display
│   └── dashboard.html     # Dashboard
├── database/
│   ├── users.json         # User data
│   ├── products.json      # Product data
│   ├── categories.json    # Category data
│   ├── tables.json        # Table data
│   ├── orders.json        # Order data
│   └── coupons.json       # Coupon data
└── package.json
```

## License

MIT
