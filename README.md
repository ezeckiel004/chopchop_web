# ChopChop Frontend (Application Web)

Ce projet est l'interface utilisateur de la plateforme ChopChop, construit avec **Next.js (App Router)**, **Tailwind CSS**, et **Zustand**.

## 📌 État Actuel (Ce qui a été fait)
- **Design System Premium** : UI/UX très moderne (Gradients, animations légères au survol, mode sombre natif, typographie).
- **Architecture App Router** : Routage côté serveur et côté client géré proprement via Next.js 14+.
- **Gestion d'État (Zustand)** : Store d'authentification (`useAuthStore`) avec persistance dans le `localStorage` gérant la réhydratation pour éviter les erreurs de redirection intempestives (Hydration mismatch/Redirect loops corrigés).
- **Pages d'Authentification Intégrées à l'API** :
  - `Login` : Totalement fonctionnel avec redirection automatique en fonction du rôle (`SUPERADMIN` -> `/admin/restaurants`, `MANAGER` -> `/dashboard/commandes`).
  - `Register` : Connecté.
  - `Forgot Password` & `Reset Password` : Fonctionnels, sécurisés et intégrés.
- **Protection des Routes (`ProtectedRoute`)** : Gère les accès sécurisés en attendant de manière fiable la fin de l'hydratation.

## 🚀 Ce qu'il reste à faire côté Frontend & Intégration

### 1. Tableau de Bord Restaurant (Manager/Staff)
- **Commandes (`/dashboard/commandes`)** : Finaliser l'interface pour voir et changer le statut des commandes en temps réel. Intégrer les données de l'API.
- **Menu** : Créer l'interface de gestion (CRUD) pour l'ajout et la modification des plats du restaurant.
- **Historique/Stats** : Afficher les revenus et les statistiques générales.

### 2. Espace SuperAdmin (`/admin`)
- Créer l'interface pour le SuperAdmin permettant de valider, suspendre ou supprimer des restaurants inscrits sur la plateforme.

### 3. Application Côté Client (Publique)
- Lier la liste des restaurants de l'API à la page d'accueil.
- Implémenter le système de panier (Cart Store avec Zustand) pour que les clients puissent accumuler des plats.
- Créer la page de Checkout (Paiement/Validation de commande).

### 4. Temps Réel (WebSockets)
- Implémenter l'écoute des WebSockets sur le tableau de bord Manager pour déclencher une notification sonore et visuelle à l'arrivée d'une nouvelle commande (sans rafraîchir la page).

### 5. Gestion des Erreurs et UX Globale
- Ajouter un système de Toast Notifications global (ex: `react-hot-toast` ou `sonner`) pour informer l'utilisateur de la réussite ou de l'échec de ses actions (connexion, création de plat, etc.).

## 🛠 Lancement

```bash
# Installer les dépendances
npm install

# Lancer le serveur (dev)
npm run dev
```
