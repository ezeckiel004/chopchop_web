# Cahier des Charges Exhaustif — Développement Backend ChopChop

Ce document définit les spécifications techniques et l'architecture complète de la base de données pour le backend de la plateforme ChopChop. Il a été rédigé suite à une **analyse complète du Business Plan et du code source de l'intégralité des tableaux de bord (Dashboard Restaurants & Admin Plateforme)** pour garantir que chaque champ, statut et logique métier y soit parfaitement modélisé.

---

## 1. Stack Technique Recommandée

- **Environnement** : Node.js (v20+ LTS)
- **Framework** : **NestJS** (Obligatoire pour maintenir un code propre sur un SaaS multi-tenant et multi-rôles).
- **Langage** : TypeScript strict.
- **ORM** : **Prisma** (recommandé pour la sécurité du typage) ou **TypeORM**.
- **SGBD** : **PostgreSQL** (obligatoire pour gérer l'intégrité financière et le JSONB pour les configurations dynamiques).
- **Temps réel** : **Socket.io** ou **Redis Pub/Sub** (Notifications de nouvelles commandes, changements de statuts).
- **Stockage Fichiers** : AWS S3, Cloudinary ou Supabase Storage (Logos des restaurants, photos des plats, avatars du staff).

---

## 2. Architecture et Sécurité Multi-Tenant

La plateforme ChopChop est un SaaS isolant les données de multiples restaurants. 
**Règle d'or backend** : À l'exception du Super Admin, toutes les requêtes (GET, POST, PATCH, DELETE) doivent inclure un contrôle strict : `restaurant_id` de la ressource demandée = `restaurant_id` de l'utilisateur authentifié (via son token JWT).

---

## 3. Modélisation Exhaustive de la Base de Données

Toutes les entités ci-dessous doivent comporter par défaut des champs `created_at`, `updated_at`, et `deleted_at` (pour le Soft Delete, **obligatoire** pour ne jamais casser l'historique des commandes et factures).

### 3.1. Gestion des Utilisateurs & Rôles

**Table : `users`** (Authentification globale)
- `id` (UUID, PK)
- `email` (String, Unique, Nullable pour invités)
- `phone` (String, Unique)
- `password_hash` (String, Nullable si Auth via OTP)
- `first_name` (String)
- `last_name` (String)
- `avatar_url` (String, Nullable) — Utilisé dans le dashboard équipe
- `role` (Enum: `CLIENT`, `STAFF`, `MANAGER`, `SUPERADMIN`)
- `status` (Enum: `ACTIVE`, `INACTIVE`, `SUSPENDED`)

**Table : `restaurants`** (L'entité centrale du SaaS)
- `id` (UUID, PK)
- `owner_id` (UUID, FK -> `users.id`)
- `name` (String)
- `slug` (String, Unique) — Ex: "le-bon-coin-abidjan"
- `description` (Text)
- `city` (String)
- `country` (String) — Code pays (ex: CI, SN, BJ)
- `address` (String)
- `latitude` (Float)
- `longitude` (Float)
- `logo_url` (String)
- `status` (Enum: `PENDING`, `ACTIVE`, `SUSPENDED`) — Géré par le Super Admin
- `current_plan` (Enum: `STARTER`, `CROISSANCE`, `BUSINESS`)
- `mrr_contribution` (Decimal) — Calculé pour le dashboard Admin
- `average_rating` (Float) — Note moyenne calculée à partir des avis

**Table : `restaurant_team`** (Liaison Multi-Etablissement & Rôles Spécifiques)
- `id` (UUID, PK)
- `user_id` (UUID, FK -> `users.id`)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `role` (Enum: `MANAGER`, `STAFF`, `CASHIER`) — "Caissière" mentionnée dans `EquipeContent.tsx`
- `pin_code` (String, Nullable) — Pour connexion rapide au comptoir

### 3.2. Catalogue (Menu, Catégories, Produits)

**Table : `categories`**
- `id` (UUID, PK)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `name` (String) — Ex: "Burgers", "Boissons"
- `icon` (String, Nullable) — Émoji ou URL
- `display_order` (Int)

**Table : `products` (Plats)**
- `id` (UUID, PK)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `category_id` (UUID, FK -> `categories.id`)
- `name` (String)
- `description` (Text)
- `base_price` (Decimal)
- `image_url` (String)
- `preparation_time_minutes` (Int) — Ex: 15 (Utilisé dans `CommandesContent.tsx`)
- `tags` (JSONB) — Tableau de chaînes (Ex: `["BURGER", "BŒUF", "ÉPICÉ"]`)
- `is_active` (Boolean) — Switch On/Off
- `stock_quantity` (Int, Nullable) — Utilisé dans `MenuDashContent.tsx` (Ex: `stock: 24`)

### 3.3. Commandes & Panier

**Table : `orders`**
- `id` (UUID, PK)
- `order_number` (String, Unique) — Ex: "#1023"
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `customer_id` (UUID, FK -> `users.id`, Nullable)
- `customer_name` (String)
- `order_mode` (Enum: `DINE_IN` (Sur place), `TAKEAWAY` (À emporter), `DELIVERY` (Livraison))
- `status` (Enum: `PENDING` (En attente), `PREPARING` (En préparation), `READY` (Prêt), `DELIVERED` (Livré), `CANCELLED` (Annulé))
- `total_amount` (Decimal)
- `discount_amount` (Decimal)
- `payment_method` (String) — Ex: "Wave", "MTN MoMo", "Espèces"
- `payment_status` (Enum: `PENDING`, `PAID`, `FAILED`)
- `created_at` (Timestamp) — Date & Heure de la commande

**Table : `order_items`**
- `id` (UUID, PK)
- `order_id` (UUID, FK -> `orders.id`)
- `product_id` (UUID, FK -> `products.id`)
- `product_name_snapshot` (String)
- `quantity` (Int)
- `unit_price_snapshot` (Decimal)

### 3.4. Marketing : Promotions & Fidélité

**Table : `promotions`** (Conforme à `PromotionsContent.tsx`)
- `id` (UUID, PK)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `name` (String) — Ex: "Promo Été"
- `discount_type` (Enum: `PERCENTAGE`, `FIXED`)
- `discount_value` (Decimal)
- `start_date` (Date)
- `end_date` (Date)
- `applicable_items` (JSONB) — IDs des plats ou catégories concernées
- `is_active` (Boolean)

**Table : `loyalty_settings`** (Conforme à `FideliteContent.tsx`)
- `id` (UUID, PK)
- `restaurant_id` (UUID, Unique, FK -> `restaurants.id`)
- `is_active` (Boolean)
- `points_per_currency` (Int) — Points gagnés par Euro/FCFA dépensé (ex: 10)
- `min_order_amount` (Decimal) — Montant minimum pour gagner des points (ex: 15)
- `points_to_discount` (Int) — Seuil de points pour récompense (ex: 500)
- `discount_value` (Decimal) — Valeur de la réduction accordée (ex: 5)

**Table : `customer_loyalty`**
- `id` (UUID, PK)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `customer_id` (UUID, FK -> `users.id`)
- `total_points` (Int)

### 3.5. Monétisation & Abonnements (SaaS)

**Table : `subscription_transactions`** (Conforme à `AbonnementsContent.tsx` / Admin)
- `id` (UUID, PK) — Ex: "TRX-1092"
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `plan_name` (Enum: `STARTER`, `CROISSANCE`, `BUSINESS`)
- `amount` (Decimal)
- `payment_method` (String)
- `status` (Enum: `SUCCESS`, `PENDING`, `FAILED`)
- `transaction_date` (Timestamp)

**Table : `restaurant_invoices`** (Conforme à `AbonnementContent.tsx` / Manager)
- `id` (String, PK) — Ex: "INV-2026-07"
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `amount` (Decimal)
- `status` (Enum: `PAID`, `PENDING`)
- `invoice_date` (Date)
- `pdf_url` (String)

### 3.6. Paramètres Restaurant

**Table : `restaurant_settings`** (Conforme à `ParametresContent.tsx`)
- `restaurant_id` (UUID, PK, FK -> `restaurants.id`)
- `business_hours` (JSONB) — Format attendu : `[{ day: "Lundi", open: "08:00", close: "22:00", active: true }, ...]`
- `payment_methods` (JSONB) — Format attendu : `[{ name: "Wave", active: true }, { name: "Espèces", active: false }]`

### 3.7. Administration Plateforme (Super Admin)

**Table : `platform_integrations`**
- `id` (UUID, PK)
- `provider` (String) — Ex: "MTN MoMo", "WhatsApp API"
- `country` (String) — Code pays (ex: "CI")
- `is_active` (Boolean)
- `credentials` (JSONB, Encrypted)

**Table : `moderation_logs`**
- `id` (UUID, PK)
- `restaurant_id` (UUID, FK -> `restaurants.id`)
- `action_type` (Enum: `APPROVED`, `REJECTED`, `SUSPENDED`)
- `reason` (Text)
- `admin_id` (UUID, FK -> `users.id`)

---

## 4. API & Logique Métier Backend (Les "Must-Have")

### 4.1. Webhooks & Paiements
Le backend doit exposer des routes publiques `/api/webhooks/payments` pour écouter les callbacks asynchrones des agrégateurs de paiement (Wave, MoMo). Ces routes doivent valider les signatures cryptographiques pour sécuriser les mises à jour de statuts (`PENDING` -> `PAID`).

### 4.2. Génération des KPIs (Dashboard)
Les statistiques (`StatistiquesContent.tsx`) telles que le CA hebdomadaire, les plats les plus vendus et les notes moyennes ne doivent pas être calculées à la volée sur des bases de données volumineuses.
**Recommandation** : Mettre en place des **Vues Matérialisées** (PostgreSQL) ou des **Tâches Cron** (via `@nestjs/schedule`) qui agrègent les données de la veille chaque nuit.

### 4.3. Gestion du Menu (QR Code)
Dans `MenuDashContent.tsx`, il y a un bouton "Générer QR Code". Le backend doit fournir un endpoint `/api/restaurants/:slug/qrcode` qui génère dynamiquement une image QR (via une librairie Node.js comme `qrcode`) pointant vers le sous-domaine public du restaurant (ex: `https://[slug].chopchop.africa`).

### 4.4. Temps Réel
Lorsqu'un client passe une commande sur le site public :
1. Insertion en base de données (`status: PENDING`).
2. Émission d'un événement WebSocket `NEW_ORDER` sur la Room du `restaurant_id`.
3. Le dashboard Staff (connecté à cette Room) reçoit l'événement et joue l'alerte sonore sans recharger la page.

---
*Ce document technique est finalisé, prêt à être transmis à n'importe quelle équipe backend ou IA spécialisée backend pour entamer le développement de l'architecture.*
