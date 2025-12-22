# Step-by-Step Setup Instructions

## Backend (Laravel) Setup

### Step 1: Install Composer Dependencies
```bash
composer install
```

### Step 2: Install Laravel Sanctum
```bash
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

### Step 3: Configure Environment
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Generate application key:
   ```bash
   php artisan key:generate
   ```

3. Edit `.env` file and set:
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

### Step 4: Create Database
1. Open phpMyAdmin or MySQL command line
2. Create a new database named `marketplace`

### Step 5: Run Migrations
```bash
php artisan migrate
```

### Step 6: Create Storage Link
```bash
php artisan storage:link
```

### Step 7: Start Laravel Server
```bash
php artisan serve
```
Backend will be available at: `http://localhost:8000`

---

## Frontend (React) Setup

### Step 1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Environment File (Optional)
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:8000/api
```

### Step 4: Start Development Server
```bash
npm run dev
```
Frontend will be available at: `http://localhost:3000`

---

## Testing the Application

### 1. Register a User
- Go to `http://localhost:3000/register`
- Fill in:
  - Name: John Doe
  - Email: john@example.com
  - Role: Buyer (or Seller)
  - Password: password123
- Click Register

### 2. Login
- Go to `http://localhost:3000/login`
- Enter your credentials
- Click Login

### 3. As a Buyer:
- Browse products on the Dashboard
- Click "Add to Cart" on any product
- Go to Cart page to view items

### 4. As a Seller:
- Register with role "Seller"
- Go to "My Products" in navbar
- Click "Add New Product"
- Fill in product details and upload image
- Your products will appear on the main Dashboard

---

## Common Issues & Solutions

### Issue: CORS Error
**Solution:**
- Make sure `SANCTUM_STATEFUL_DOMAINS=localhost:3000` is in `.env`
- Restart Laravel server after changing `.env`

### Issue: Images Not Displaying
**Solution:**
- Run: `php artisan storage:link`
- Check `storage/app/public/products` folder exists
- Verify file permissions

### Issue: Database Connection Error
**Solution:**
- Check MySQL is running (XAMPP Control Panel)
- Verify database credentials in `.env`
- Make sure database `marketplace` exists

### Issue: Token Not Working
**Solution:**
- Clear browser localStorage
- Login again
- Check browser console for errors

### Issue: Modal Not Working
**Solution:**
- Make sure Bootstrap JS is loaded (check `index.html`)
- Check browser console for JavaScript errors

---

## Production Build

### Frontend Build
```bash
cd frontend
npm run build
```
Output will be in `frontend/dist/`

### Backend Optimization
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## API Testing with Postman

### Register
```
POST http://localhost:8000/api/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "buyer"
}
```

### Login
```
POST http://localhost:8000/api/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### Get Products (Protected)
```
GET http://localhost:8000/api/products
Authorization: Bearer {your_token}
```

---

## File Structure Summary

```
marketplace/
├── app/
│   ├── Http/Controllers/Api/
│   │   ├── AuthController.php      # Authentication
│   │   ├── ProductController.php   # Product CRUD
│   │   └── CartController.php      # Cart operations
│   └── Models/
│       ├── User.php                 # User model with Sanctum
│       ├── Product.php              # Product model
│       └── Cart.php                 # Cart model
├── database/migrations/
│   ├── 0001_01_01_000000_create_users_table.php    # Users + role
│   ├── 2024_01_01_000001_create_products_table.php  # Products
│   └── 2024_01_01_000002_create_carts_table.php    # Cart items
├── routes/
│   └── api.php                      # API routes
└── frontend/
    └── src/
        ├── components/              # React components
        ├── pages/                   # Page components
        ├── services/
        │   └── api.js               # Axios configuration
        ├── App.jsx                  # Main app component
        └── main.jsx                 # Entry point
```

---

## Next Steps

1. ✅ Backend and Frontend are running
2. ✅ Database is set up
3. ✅ Test registration and login
4. ✅ Test product creation (as seller)
5. ✅ Test cart functionality (as buyer)

Enjoy your Marketplace application! 🎉
