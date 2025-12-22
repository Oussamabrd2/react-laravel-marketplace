# Quick Start Guide

## 🚀 Fast Setup (5 minutes)

### 1. Backend Setup
```bash
# Install dependencies
composer install

# Install Sanctum
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Configure .env (edit manually)
# Set DB_DATABASE=marketplace
# Set SANCTUM_STATEFUL_DOMAINS=localhost:3000

# Generate key
php artisan key:generate

# Create database (via phpMyAdmin or MySQL)
# Database name: marketplace

# Run migrations
php artisan migrate

# Create storage link
php artisan storage:link

# Start server
php artisan serve
```

### 2. Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### 3. Access Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api

## 📝 First Steps

1. **Register** a user at http://localhost:3000/register
   - Choose role: Buyer or Seller
   
2. **Login** at http://localhost:3000/login

3. **As Seller:**
   - Go to "My Products"
   - Add products with images
   
4. **As Buyer:**
   - Browse products
   - Add to cart
   - View cart

## ✅ Checklist

- [ ] Composer dependencies installed
- [ ] Laravel Sanctum installed
- [ ] Database created and migrated
- [ ] Storage link created
- [ ] Laravel server running (port 8000)
- [ ] NPM dependencies installed
- [ ] React dev server running (port 3000)
- [ ] User registered successfully
- [ ] Can login
- [ ] Can view products
- [ ] Can add to cart (buyer)
- [ ] Can manage products (seller)

## 🔧 Troubleshooting

**CORS Error?**
- Check `.env` has `SANCTUM_STATEFUL_DOMAINS=localhost:3000`
- Restart Laravel server

**Images not showing?**
- Run `php artisan storage:link`
- Check `storage/app/public/products` exists

**Database error?**
- Check MySQL is running
- Verify database name in `.env`
- Run `php artisan migrate:fresh` (WARNING: deletes all data)

**Token issues?**
- Clear browser localStorage
- Login again

---

For detailed instructions, see `SETUP_INSTRUCTIONS.md`
