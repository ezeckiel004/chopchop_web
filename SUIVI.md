# 📋 CHOPCHOP — Suivi d'implémentation (Business Plan & CDC)

> Analyse croisée détaillée du **Business Plan** et du **Cahier des Charges Frontend** (Next.js, TypeScript, Tailwind v4).
> Mise à jour : 11 juillet 2026

---

## 🎯 1. FONCTIONNALITÉS PAR TYPE D'UTILISATEUR (Business Plan)

Voici la liste exhaustive des fonctionnalités mentionnées dans le Business Plan, triées par type d'utilisateur, avec leur état d'avancement sur le frontend actuel.

### 👤 Pour le Client Final (Acheteur)

| Fonctionnalité | Source | Statut | Détail / Route |
|----------------|--------|--------|----------------|
| **Site vitrine du restaurant** | BP §1 | ✅ Fait | Accueil (`/`), À propos (`/a-propos`), Contact (`/contact`) |
| **Menu numérique interactif** | BP §1 | ✅ Fait | `/menu` (filtres, catégories, recherche) |
| **Commande en ligne (Panier)** | BP §1 | ✅ Fait | `/panier` (Sur place, Emporter, Livraison) |
| **Fiche produit détaillée** | CDC §3.4 | ✅ Fait | `/produit/[slug]` avec choix quantités |
| **Avis clients** | CDC §3.4 | ✅ Fait | `/avis` |
| **Authentification client obligatoire avant commande** | BP §3 | ✅ Fait | `AuthModal` déclenché au clic "Commander" sur `/[slug]/panier` et `/panier` |
| **Inscription client (téléphone, nom, prénom, MDP)** | BP §3 | ✅ Fait | Formulaire dans `AuthModal` + demande permission GPS |
| **Dashboard client** | BP §3 | ✅ Fait | `/compte` — Sidebar + bottom nav mobile, protégé CLIENT |
| **Suivi de commande client en temps réel** | BP §4.4 | ✅ Fait | `/compte/commandes` — Tracker animé 4 étapes, polling 15s |
| **Bot de commande WhatsApp** | BP V2 | 🟡 Non fait | Prévu en Roadmap V2 |
| **Programme de fidélité** | BP V2 | 🟡 Non fait | Prévu en Roadmap V2 |
| **Mode hors-ligne / PWA** | BP V3 | 🟡 Non fait | Prévu en Roadmap V3 |
| **Commande via USSD / SMS** | BP V3 | 🟡 Non fait | Prévu en Roadmap V3 |
| **Marketplace multi-restaurants** | BP V4 | 🟡 Non fait | Prévu en Roadmap V4 |

---

### 🏪 Pour le Restaurant (Manager & Staff)

| Fonctionnalité | Source | Statut | Détail / Route |
|----------------|--------|--------|----------------|
| **Authentification sécurisée** | BP §6.5 | ✅ Fait | `/login` avec redirection selon rôle |
| **Gestion des commandes en direct** | BP §1 | ✅ Fait | `/dashboard/commandes` |
| **Suivi en direct avec statuts 1 clic** | BP §4.4 | ✅ Fait | `/dashboard/suivi` — Polling, alertes sonores/visuelles |
| **Historique des commandes** | CDC §4.4 | ✅ Fait | `/dashboard/commandes/historique` — Filtres avancés, impression |
| **Gestion du Menu (produits/prix)** | BP §1 | ✅ Fait | `/dashboard/menu` |
| **Générateur QR Code Table** | Demande Client | ✅ Fait | `/dashboard/menu` (Modal impression) |
| **Création de Promotions** | CDC §4.4 | ✅ Fait | `/dashboard/promotions` (Pourcentages, réductions fixes) |
| **Actualités & Posts (WhatsApp)** | CDC §4.4 | ✅ Fait | `/dashboard/posts` (Export simulé) |
| **Configuration Fidélité** | BP V2 | ✅ Fait | `/dashboard/fidelite` (Règles, KPIs) |
| **Statistiques de vente** | BP §1 | ✅ Fait | `/dashboard/statistiques` |
| **Gestion de l'équipe** | BP §1 | ✅ Fait | `/dashboard/equipe` |
| **Gestion des Établissements (Multi)** | BP V4 | ✅ Fait | `/dashboard/etablissements` (Sélecteur rapide) |
| **Suivi Abonnement & Factures** | CDC §4.4 | ✅ Fait | `/dashboard/abonnement` |
| **Centre de Notifications** | CDC §4.4 | ✅ Fait | `/dashboard/notifications` |
| **Paramètres du restaurant** | CDC §4.4 | ✅ Fait | `/dashboard/settings` |

---

### 👑 Pour ChopChop Interne (Super Admin)

| Fonctionnalité | Source | Statut | Détail / Route |
|----------------|--------|--------|----------------|
| **Authentification Super Admin** | BP §6.5 | ✅ Fait | `/login` |
| **Gestion globale des restaurants** | BP §6 | ✅ Fait | `/admin/restaurants` |
| **Suivi des abonnements SaaS** | BP §8.1 | ✅ Fait | `/admin/abonnements` |
| **Analytics Globales (MRR, GMV)** | BP §10 | ✅ Fait | `/admin/statistiques` |
| **Gestion de l'équipe ChopChop** | BP §6.5 | ✅ Fait | `/admin/equipe` |
| **Modération des contenus** | BP §6.6 | ✅ Fait | `/admin/moderation` |
| **Support & Tickets Clients** | CDC §4.4 | ✅ Fait | `/admin/support` (Assignation, suivi) |
| **Gestion Intégrations (MoMo, APIs)** | CDC §4.4 | ✅ Fait | `/admin/integrations` |
| **Monitoring Sécurité & Uptime** | CDC §4.4 | ✅ Fait | `/admin/securite` |
| **Paramètres Globaux Plateforme** | CDC §4.4 | ✅ Fait | `/admin/parametres` |
| **Roadmap Interne** | CDC §4.4 | ✅ Fait | `/admin/roadmap` |

---

## 🎨 2. COMPOSANTS TECHNIQUES & DESIGN (Cahier des Charges)

| Élément | Statut | Détail |
|---------|--------|--------|
| Design System complet (Tailwind v4) | ✅ Fait | Respect des images de référence, couleurs #E8181B |
| Typographies (Barlow Condensed + Inter) | ✅ Fait | Polices Google importées et configurées |
| Composants UI atomiques | ✅ Fait | Boutons, Cartes, Barre de recherche, Bulles filtres |
| Composant UI: `Toast` (Notifications) | ✅ Fait | `components/ui/Toast.tsx` |
| Composant UI: `Modal` (Confirmations) | ✅ Fait | `components/ui/Modal.tsx` |
| Animations au scroll (Reveal) | ✅ Fait | CSS natif / Intersection Observer |
| Responsive mobile-first | ✅ Fait | Grilles fluides, menus burgers |
| Protection des routes côté client | ✅ Fait | `ProtectedRoute.tsx` (Zustand auth store) |
| **Migration vers Anime.js** | ✅ Fait | Implémenté sur la HeroSection et autres sections |
| **Mode Sombre / Clair (Dark Mode)** | ✅ Fait | Déployé sur les pages publiques et les Dashboards |

---

## 🔴 3. PROCHAINE IMPLÉMENTATION — Espace Client & Commande Authentifiée

> **Contexte** : Actuellement, un client peut parcourir le menu et ajouter au panier sans être connecté. La prochaine étape est de rendre la commande conditionnelle à une authentification client légère.

### 3.1 Flux de commande authentifiée

```
Client sur /[slug] ou /menu ou /panier
    │
    └─► Clic sur "Commander" ou "Valider le panier"
            │
            ├─► [Si connecté comme CLIENT] → Validation directe de la commande
            │
            └─► [Si non connecté] → Modal "Connexion / Créer un compte"
                    │
                    ├─► Onglet CONNEXION
                    │       Champ : Téléphone + Mot de passe
                    │       → Login → Retour au panier
                    │
                    └─► Onglet INSCRIPTION
                            Champ 1 : Téléphone (obligatoire, principal)
                            Champ 2 : Prénom
                            Champ 3 : Nom
                            Champ 4 : Mot de passe
                            + Permission localisation GPS (optionnel mais demandé)
                            → Inscription → Connexion auto → Retour au panier
```

### 3.2 Fichiers à créer / modifier

#### Nouveaux composants
| Fichier | Description |
|---------|-------------|
| `components/public/AuthModal.tsx` | Modal login/register client déclenchée au moment de commander. Deux onglets : Connexion (tel + mdp) et Inscription (tel, prénom, nom, mdp + demande permission GPS). Design premium, non intrusif. |
| `components/client/ClientLayout.tsx` | Layout du dashboard client avec sidebar/bottom nav : Mes commandes, Mon profil, Mes points fidélité. |
| `components/client/MesCommandesContent.tsx` | Suivi des commandes en temps réel pour le client (polling sur ses propres commandes, affichage du statut). |
| `components/client/MonProfilContent.tsx` | Formulaire de profil client : téléphone, nom, prénom, avatar, localisation enregistrée. |

#### Nouvelles pages (App Router)
| Route | Description |
|-------|-------------|
| `app/compte/page.tsx` | Redirection vers `/compte/commandes` |
| `app/compte/layout.tsx` | Layout client protégé (role: CLIENT) avec ClientLayout |
| `app/compte/commandes/page.tsx` | Liste et suivi des commandes du client connecté |
| `app/compte/profil/page.tsx` | Profil et paramètres du compte client |

#### Fichiers à modifier
| Fichier | Modification |
|---------|-------------|
| `app/panier/page.tsx` ou le composant panier | Intercepter le clic "Valider" → vérifier auth → ouvrir AuthModal si nécessaire |
| `store/auth.ts` | S'assurer que la localisation GPS est stockée lors de l'inscription |
| `components/auth/ProtectedRoute.tsx` | Ajouter support du rôle `CLIENT` |

### 3.3 Comportement de la demande de localisation

- Au moment de l'inscription (dans `AuthModal`), après soumission du formulaire, déclencher `navigator.geolocation.getCurrentPosition()`
- Si l'utilisateur accepte : stocker `{ lat, lng }` dans le profil via l'API (`PATCH /auth/profile` ou équivalent)
- Si l'utilisateur refuse : continuer normalement, la localisation reste null
- Afficher un message clair : *"Votre position nous aide à estimer les délais de livraison"*

### 3.4 Dashboard client — Contenu minimal V1

| Section | Contenu |
|---------|---------|
| **Mes commandes** | Liste des commandes passées + commande en cours avec statut live (📥 Reçue → 🍳 En préparation → ✅ Prête → 🛵 En livraison) |
| **Mon profil** | Téléphone, Nom, Prénom, modification du mot de passe, localisation |
| **Mes points** | Solde de points de fidélité (si programme activé par le restaurant) |

### 3.5 API Backend nécessaires (à vérifier/créer)

| Route | Méthode | Description |
|-------|---------|-------------|
| `GET /client/orders` | GET | Commandes du client connecté |
| `GET /client/orders/:id` | GET | Détail + statut en temps réel d'une commande |
| `PATCH /client/profile` | PATCH | Mise à jour nom, prénom, localisation |
| `POST /orders` | POST | Créer une commande (déjà existant côté client) |

---

## 📊 SYNTHÈSE D'ACHÈVEMENT

- **Design System & UI** : 100%
- **Pages Publiques (Client)** : 100% ✅
- **Dashboard Restaurant** : 100%
- **Espace Super Admin** : 100%
- **Authentification & Rôles** : 100% ✅
- **Espace Client (Dashboard)** : ✅ 100% — **Implémenté**

> 🚀 **Conclusion** : Toutes les fonctionnalités V1 sont implémentées. L'espace client complet (AuthModal, dashboard `/compte`, suivi commandes temps réel, profil) est opérationnel. Prochaines étapes : Roadmap V2 (WhatsApp, Fidélité, WebSockets).
