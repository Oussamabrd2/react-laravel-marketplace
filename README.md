# Marketplace Application

A complete full-stack marketplace application built with Laravel 12 (API) and React (Vite).

## Features

### Backend (Laravel API)
- ✅ User Authentication with Laravel Sanctum (Token-based)
- ✅ User Roles (Buyer & Seller)
- ✅ Product CRUD (Seller only)
- ✅ Shopping Cart functionality
- ✅ RESTful API endpoints
- ✅ Image upload for products

### Frontend (React)
- ✅ User Registration & Login
- ✅ Product Listing (Dashboard)
- ✅ Seller Dashboard (Manage Products)
- ✅ Shopping Cart
- ✅ Protected Routes
- ✅ Bootstrap 5 UI
- ✅ Responsive Design

## Tech Stack

**Backend:**
- Laravel 12
- Laravel Sanctum
- MySQL
- REST API

**Frontend:**
- React 18
- React Router DOM
- Vite
- Bootstrap 5
- Axios

## Project Structure

```
marketplace/
├── app/
│   ├── Http/Controllers/Api/
│   │   ├── AuthController.php
│   │   ├── ProductController.php
│   │   └── CartController.php
│   └── Models/
│       ├── User.php
│       ├── Product.php
│       └── Cart.php
├── database/migrations/
│   ├── 0001_01_01_000000_create_users_table.php
│   ├── 2024_01_01_000001_create_products_table.php
│   └── 2024_01_01_000002_create_carts_table.php
├── routes/
│   └── api.php
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## Installation & Setup

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL
- XAMPP (or similar)

### Backend Setup (Laravel)

1. **Install Dependencies**
   ```bash
   composer install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. **Update `.env` file:**
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=marketplace
   DB_USERNAME=root
   DB_PASSWORD=
   
   SANCTUM_STATEFUL_DOMAINS=localhost:3000
   SESSION_DOMAIN=localhost
   ```

4. **Run Migrations**
   ```bash
   php artisan migrate
   ```

5. **Create Storage Link (for images)**
   ```bash
   php artisan storage:link
   ```

6. **Start Laravel Server**
   ```bash
   php artisan serve
   ```
   Server will run on: `http://localhost:8000`

### Frontend Setup (React)

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file (optional)**
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Frontend will run on: `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user (Protected)

### Products
- `GET /api/products` - Get all products (Protected)
- `GET /api/products/{id}` - Get single product (Protected)
- `POST /api/products` - Create product (Seller only)
- `PUT /api/products/{id}` - Update product (Seller only, own products)
- `DELETE /api/products/{id}` - Delete product (Seller only, own products)
- `GET /api/products/my/list` - Get seller's products (Seller only)

### Cart
- `GET /api/cart` - Get user's cart (Protected)
- `POST /api/cart/add` - Add product to cart (Protected)
- `DELETE /api/cart/remove/{id}` - Remove item from cart (Protected)
- `PUT /api/cart/update/{id}` - Update cart item quantity (Protected)

## Usage

1. **Register a User**
   - Go to `/register`
   - Choose role: Buyer or Seller
   - Fill in details and register

2. **Login**
   - Go to `/login`
   - Enter credentials

3. **As a Buyer:**
   - Browse products on Dashboard
   - Add products to cart
   - View and manage cart

4. **As a Seller:**
   - Access Seller Dashboard
   - Add/Edit/Delete products
   - Upload product images

## Default Routes

- `/` - Products Dashboard
- `/login` - Login Page
- `/register` - Register Page
- `/seller` - Seller Dashboard (Seller only)
- `/cart` - Shopping Cart

## Notes

- All API routes (except register/login) require authentication token
- Token is stored in localStorage
- Images are stored in `storage/app/public/products`
- Make sure to run `php artisan storage:link` to create symbolic link

## Troubleshooting

1. **CORS Issues:**
   - Make sure `SANCTUM_STATEFUL_DOMAINS` is set in `.env`
   - Check `config/cors.php` if exists

2. **Image Upload Issues:**
   - Run `php artisan storage:link`
   - Check `storage/app/public` permissions

3. **Database Issues:**
   - Make sure MySQL is running
   - Check database credentials in `.env`
   - Run migrations: `php artisan migrate:fresh`

## License

MIT
