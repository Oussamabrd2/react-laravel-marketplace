# Marketplace — Plateforme d’achat et de vente

Application web full-stack permettant à des vendeurs de publier leurs produits et à des acheteurs de les découvrir puis de communiquer directement avec eux grâce à une messagerie intégrée.

## Fonctionnalités

| Module | Fonctionnalités |
|---|---|
| Authentification | Inscription, connexion et déconnexion sécurisées |
| Profils | Consultation, modification et ajout d’une photo de profil |
| Produits | Publication, consultation, modification et suppression |
| Espace vendeur | Gestion des produits appartenant au vendeur connecté |
| Catalogue | Consultation des produits et informations du vendeur |
| Messagerie | Création de conversations entre acheteurs et vendeurs |
| Messages | Consultation et envoi de messages dans une conversation privée |
| Autorisations | Protection des actions et vérification du propriétaire des produits |

## Rôles

- **Acheteur** : consulte les produits et contacte les vendeurs.
- **Vendeur** : publie et gère ses propres produits, puis échange avec les acheteurs.

## Technologies

### Frontend

- React 18
- React Router 6
- Vite 5
- Bootstrap 5
- Axios

### Backend

- PHP 8.2+
- Laravel 12
- Laravel Sanctum
- Eloquent ORM
- SQLite par défaut

## Architecture

```text
marketplace/
├── app/                    # Modèles et logique métier Laravel
├── routes/api.php          # Routes de l’API REST
├── database/               # Migrations, factories et seeders
├── frontend/               # Application React
│   ├── src/
│   └── .env.example
├── .env.example
└── README.md
```

## Installation locale

### Prérequis

- PHP 8.2 ou version ultérieure
- Composer
- Node.js et npm

### 1. Cloner le dépôt

```bash
git clone https://github.com/Oussamabrd2/react-laravel-marketplace.git
cd marketplace
```

### 2. Configurer le backend

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Créez la base SQLite puis exécutez les migrations :

```bash
touch database/database.sqlite
php artisan migrate
php artisan storage:link
php artisan serve
```

Sous Windows PowerShell, utilisez cette commande pour créer la base :

```powershell
New-Item database/database.sqlite -ItemType File
```

L’API est disponible par défaut sur `http://localhost:8000/api`.

### 3. Configurer le frontend

Dans un second terminal :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Sous Windows PowerShell :

```powershell
Copy-Item .env.example .env
```

## Routes principales de l’API

Toutes les routes métier nécessitent un token Laravel Sanctum, sauf l’inscription et la connexion.

```text
POST   /api/register
POST   /api/login
POST   /api/logout
GET    /api/profile
PUT    /api/profile
POST   /api/profile/image
GET    /api/products
POST   /api/products
PUT    /api/products/{id}
DELETE /api/products/{id}
GET    /api/seller/products
GET    /api/conversations
POST   /api/conversations
GET    /api/conversations/{id}/messages
POST   /api/messages
```

## Sécurité

- authentification par tokens avec Laravel Sanctum ;
- mots de passe hachés ;
- validation des données côté serveur ;
- contrôle du rôle vendeur ;
- vérification de la propriété avant modification ou suppression ;
- accès aux conversations limité à leurs participants ;
- fichiers sensibles exclus du suivi Git.

> Ne publiez jamais les fichiers `.env`. Utilisez uniquement les fichiers `.env.example` comme modèles.

## Tests

```bash
php artisan test
```

## Contexte

Projet académique réalisé dans le cadre de la formation en **Développement d’Applications Web et Mobile**.

## Auteur

**Oussama Baghdadi**  
Développeur web et mobile

## Licence

Ce projet est présenté à des fins académiques et de démonstration. Tous droits réservés.
