# Cahier des charges — Développement Frontend ChopChop (Next.js)

> Ce document est un prompt destiné à une IA de développement. Deux images de référence seront fournies avec ce prompt : elles servent **uniquement de référence de design** (couleurs, typographies, dispositions, style des composants). Le contenu (textes, noms de produits, marques visibles sur les images) ne doit **jamais** être copié ni réutilisé — seul le style visuel doit être reproduit, adapté à l'identité **ChopChop**.

---

## 1. Contexte du projet

ChopChop est une plateforme SaaS multi-restaurants pour l'Afrique : chaque restaurant dispose d'un site vitrine + commande en ligne pour ses clients, et d'un espace de gestion (dashboard) pour son équipe (staff, manager) et pour le Super Admin de la plateforme.

Ce cahier des charges couvre le développement du **frontend complet**, en deux grands ensembles à construire avec des identités visuelles distinctes mais cohérentes entre elles :

1. **Pages publiques** (site vitrine + commande client) → design à baser sur l'**Image 1**
2. **Dashboard de gestion** (staff / manager / super admin) → design à baser sur l'**Image 2**

---

## 2. Stack technique imposée

- **Framework** : Next.js (App Router), en **TypeScript** (`.tsx`) exclusivement
- **Styling** : Tailwind CSS uniquement (pas de CSS-in-JS, pas de librairie de composants imposée type MUI)
- **Animations** : Anime.js, utilisées de façon ciblée pour capter l'attention sans nuire à la lisibilité (voir section 7)
- **Composants réutilisables et typés** : props typées, pas de `any`, architecture en composants atomiques (`components/ui`, `components/sections`, `components/dashboard`)
- **Responsive mobile-first obligatoire** sur toutes les pages publiques (la majorité du trafic client viendra du mobile)
- **Respect de `prefers-reduced-motion`** pour l'accessibilité
- Structure de dossiers claire séparant les routes publiques (`/`, `/menu`, `/restaurant/[slug]`, `/panier`, etc.) et les routes du dashboard (`/dashboard/...`), protégées par rôle

---

## 3. Design de référence — Pages publiques (Image 1)

L'image 1 montre un site vitrine de type fast-food/restaurant avec les caractéristiques suivantes à reproduire à l'identique en style (pas en contenu) :

### 3.1 Palette de couleurs
- Couleur d'accent dominante : **rouge vif** (boutons, blocs de mise en avant, titres soulignés)
- Fond principal : **blanc / crème très clair**
- Texte principal : **noir / anthracite** pour les titres, gris moyen pour le texte courant
- Utilisation de blocs pleins rouges comme "cartouches" pour mettre en valeur des sections entières (bloc statistiques, bloc témoignages)

### 3.2 Typographie
- Titres en **caractères gras, condensés, majuscules**, très impactants visuellement (style display/sans-serif épais), avec un mot-clé mis en couleur différente à l'intérieur du titre (ex. un mot en rouge dans un titre noir)
- Texte courant en sans-serif standard, lisible, poids normal

### 3.3 Structure de la page d'accueil à reproduire
1. **Header** : logo à gauche, navigation horizontale, icônes utilitaires (compte, panier) à droite, un bouton CTA plein à droite
2. **Hero** : gros titre accrocheur en 3 lignes avec un mot en couleur, sous-texte court, un ou deux boutons CTA, photo de produit en grand format à droite avec un visuel "explosé"/détouré
3. **Bloc statistique/mise en avant** : bandeau plein rouge avec un chiffre clé énorme (ex. "1.2M+", "90%") accompagné d'un texte descriptif court — à réutiliser pour des chiffres ChopChop (ex. nombre de restaurants, commandes livrées, note moyenne)
4. **Section "construit pour..."** avec grille de catégories/filtres visuels (icônes rondes + labels)
5. **Grille de produits/plats** : cartes avec photo carrée arrondie, nom du produit, prix, bouton "Ajouter au panier"
6. **Bloc témoignages clients** : fond rouge plein, cartes blanches avec avatar, nom, note, commentaire court, carrousel avec flèches de navigation
7. **Galerie "moments"** : mosaïque de photos en grille irrégulière
8. **Footer** : logo, colonnes de liens, réseaux sociaux, coordonnées

### 3.4 Pages publiques ChopChop à livrer avec ce design
- `/` — Page d'accueil du restaurant (générée dynamiquement selon le restaurant, thème couleur personnalisable mais structure identique)
- `/menu` — Menu complet filtrable par catégorie
- `/produit/[slug]` — Fiche plat détaillée
- `/panier` — Panier + tunnel de commande (sur place / à emporter / livraison)
- `/a-propos` — Présentation du restaurant
- `/contact` — Formulaire + carte + horaires
- `/avis` — Page dédiée aux avis clients (optionnelle, réutilisable en section)

---

## 4. Design de référence — Dashboard de gestion (Image 2)

L'image 2 montre un dashboard de gestion de commandes de type food delivery, dont le style est à reproduire pour l'espace de gestion ChopChop :

### 4.1 Palette de couleurs
- Fond général : **blanc cassé / gris très clair**
- Couleur d'accent : **rouge/orange** pour les boutons d'action principaux et les badges actifs
- Cartes en **blanc pur** avec ombre légère et coins très arrondis, contrastant avec le fond gris clair
- Icônes et badges de statut en couleurs vives mais discrètes (petites pastilles colorées)

### 4.2 Typographie
- Titres de section en gras, taille moyenne, sans-serif
- Texte des cartes produits en poids normal, hiérarchie claire entre nom du plat / temps de préparation / prix

### 4.3 Structure de layout à reproduire
1. **Sidebar de navigation verticale à gauche**, fine, avec icônes uniquement (+ tooltip), item actif mis en évidence par une pastille de couleur/fond arrondi
2. **Zone centrale** : en-tête avec titre de page + barre de recherche arrondie avec icône, puis un rang de **filtres par catégorie** sous forme de bulles/icônes rondes horizontales (Tout, Pizza, Burger, Boisson, etc.)
3. **Grille de cartes produits** (2 à 3 colonnes) : photo circulaire ou carrée arrondie du plat, badge favori/like en coin, nom, tags rapides (temps de livraison, type), prix, bouton d'ajout rapide en forme de pastille "+"
4. **Panneau latéral droit fixe ("commande en cours")** : icônes utilitaires en haut (notifications, favoris, profil), titre "commande actuelle" avec numéro de table/commande, liste des articles de la commande avec miniature, sélecteur de quantité, sous-total, réduction, total, et boutons d'action ("Sur place" / "À emporter") en haut du panneau

### 4.4 Détail complet des pages par dashboard

Il existe **3 dashboards distincts**, tous construits avec le même design system (style Image 2 : sidebar fine à icônes, fond gris clair, cartes blanches arrondies, filtres en bulles, panneau latéral fixe). Seul le contenu de la sidebar et les pages accessibles changent selon le rôle connecté. Chaque page listée ci-dessous doit être développée comme une route Next.js à part entière (`/dashboard/...` pour staff/manager, `/admin/...` pour le Super Admin), avec ses propres composants.

---

#### A. Dashboard STAFF (accès restreint, usage terrain/comptoir)

Le staff a besoin d'un dashboard rapide, sans distraction, pensé pour être utilisé debout, au comptoir, en cuisine ou en salle.

1. **`/dashboard/connexion`** — Écran de connexion simplifié (code PIN ou identifiant court, pensé pour un usage rapide multi-utilisateur sur un même appareil partagé au comptoir)
2. **`/dashboard/commandes`** (page d'accueil du staff) — Vue principale reprenant le layout de l'Image 2 :
   - Sidebar fine avec 3-4 icônes seulement (Commandes, Nouvelle commande, Historique du jour, Profil)
   - Zone centrale en **vue Kanban** avec colonnes par statut : *Nouvelle / En préparation / Prête / En livraison ou à récupérer*
   - Chaque carte commande affiche : numéro de commande, mode (sur place/emporter/livraison), articles résumés, heure de réception, minuteur écoulé
   - Alerte sonore + animation d'entrée (slide-in) sur toute nouvelle commande entrante
   - Changement de statut par glisser-déposer ou bouton rapide sur la carte
3. **`/dashboard/commandes/nouvelle`** — Prise de commande manuelle (client au comptoir ou par téléphone) :
   - Grille de plats filtrable par catégorie (bulles horizontales, identique à l'Image 2)
   - Panneau latéral droit fixe "commande en cours" (fidèle à l'Image 2) : liste des articles ajoutés, sélecteur de quantité, sous-total, choix du mode (sur place/à emporter), bouton "Valider la commande"
4. **`/dashboard/commandes/historique`** — Historique **limité au jour même** (lecture seule, pas de filtres avancés ni d'export — réservés au manager)
5. **`/dashboard/profil`** — Changement de code PIN/mot de passe, déconnexion

---

#### B. Dashboard MANAGER / PROPRIÉTAIRE (par restaurant)

Le manager a accès à l'intégralité de la gestion de son (ou ses) restaurant(s). Sidebar complète avec toutes les icônes de section.

1. **`/dashboard`** — **Vue d'ensemble (Overview)** :
   - Rangée de cartes KPI en haut (style carte blanche arrondie) : CA du jour, nombre de commandes du jour, panier moyen, note moyenne client — avec animation count-up à l'ouverture
   - Graphique d'évolution du CA sur 7/30 jours
   - Liste des dernières commandes en attente d'action avec accès rapide
   - Bloc alertes : plats en rupture de stock, avis clients récents à modérer, abonnement arrivant à échéance
2. **`/dashboard/commandes`** — Même vue Kanban temps réel que le staff, mais avec droits complets (annulation, modification, remboursement)
3. **`/dashboard/commandes/nouvelle`** — Prise de commande manuelle (identique au staff)
4. **`/dashboard/commandes/historique`** — Historique complet avec :
   - Filtres avancés : période personnalisée, statut, mode de commande, montant min/max, membre du staff ayant traité la commande
   - Export CSV/Excel
   - Vue détaillée de chaque commande (ticket complet, historique des changements de statut)
5. **`/dashboard/menu`** — **Gestion du menu** :
   - Grille de cartes plats (style Image 2) avec recherche + filtres par catégorie
   - Actions rapides sur chaque carte : activer/désactiver (rupture de stock), modifier, dupliquer, supprimer
   - Formulaire d'ajout/édition de plat : nom, description, prix, photo, catégorie, variantes (taille, suppléments), disponibilité par créneau horaire
   - Sous-page `/dashboard/menu/categories` — gestion des catégories (ordre d'affichage, activation)
6. **`/dashboard/promotions`** — Création/gestion des réductions et offres (pourcentage ou prix fixe, dates de validité, plats concernés)
7. **`/dashboard/posts`** — Publication d'actualités/annonces affichées sur le site public, avec statut brouillon/publié, programmation de date de publication, et bouton d'export vers Facebook/Instagram/WhatsApp Status
8. **`/dashboard/equipe`** — **Gestion d'équipe** :
   - Liste des comptes staff/manager avec statut actif/inactif
   - Création de compte avec attribution du rôle (Manager ou Staff) et des permissions
   - Journal d'activité (log) : qui a fait quoi et quand (modification menu, annulation commande, changement de statut)
9. **`/dashboard/statistiques`** — **Analytics du restaurant** :
   - Cartes KPI (CA période, nb commandes, panier moyen, taux d'annulation)
   - Graphique CA par jour/semaine/mois
   - Classement des plats les plus vendus / les moins vendus
   - Répartition des commandes par heure/jour (heatmap heures de pointe)
   - Répartition par mode de commande (sur place / emporter / livraison)
   - Export CSV/Excel + abonnement à un rapport hebdomadaire par email
10. **`/dashboard/etablissements`** *(visible uniquement si le compte gère plusieurs restaurants/franchises)* :
    - Liste des établissements avec sélecteur rapide pour basculer de l'un à l'autre
    - Tableau comparateur de performance entre établissements (CA, nb commandes, note moyenne)
11. **`/dashboard/fidelite`** — Configuration du programme de fidélité (règles de points, seuils de réduction débloqués, historique d'utilisation par client)
12. **`/dashboard/parametres`** — **Paramètres du restaurant** :
    - Informations générales (nom, logo, adresse, coordonnées GPS, description)
    - Horaires d'ouverture (avec gestion des horaires spéciaux/jours fériés)
    - Modes de service activés (sur place/emporter/livraison) et zones/frais de livraison
    - Moyens de paiement acceptés (Mobile Money par opérateur, paiement à la livraison, carte)
    - Choix du thème visuel du site vitrine public (couleurs, style parmi les thèmes proposés)
    - Connexion du bot WhatsApp (numéro, message d'accueil automatique)
13. **`/dashboard/abonnement`** — Plan actuel (Starter/Croissance/Business), historique de facturation, factures téléchargeables, changement de plan
14. **`/dashboard/notifications`** — Centre de notifications (nouvelles commandes manquées, avis clients, alertes système, rappels d'abonnement)

---

#### C. Dashboard SUPER ADMIN (toi, Kantchi — pilotage global de la plateforme)

Sidebar dédiée, complètement distincte de celle des restaurants, avec une identité visuelle légèrement différenciée (ex. un badge "Super Admin" toujours visible) pour éviter toute confusion avec un compte restaurant.

1. **`/admin`** — **Vue d'ensemble globale** :
   - Cartes KPI plateforme avec count-up : nombre de restaurants actifs, MRR, ARR, GMV total, taux de churn du mois
   - Graphique de croissance du nombre de restaurants inscrits dans le temps
   - Carte/liste de répartition géographique des restaurants actifs par ville/pays
   - Flux des derniers événements plateforme (nouvelles inscriptions, résiliations, tickets support ouverts)
2. **`/admin/restaurants`** — **Gestion des restaurants** :
   - Tableau de tous les restaurants inscrits (nom, ville/pays, plan, statut, date d'inscription, CA généré)
   - Filtres par statut (en attente de validation / actif / suspendu), pays, plan tarifaire
   - File d'attente de validation des nouvelles inscriptions avec fiche de vérification (infos soumises, documents si applicable) et boutons Valider/Refuser
   - Fiche détail d'un restaurant : informations complètes, historique de commandes, accès en **mode support (lecture seule)** à son dashboard pour l'assister, bouton Suspendre/Réactiver le compte
3. **`/admin/abonnements`** — **Facturation globale** :
   - Suivi de tous les abonnements actifs, en retard de paiement, ou résiliés
   - Historique des transactions et commissions perçues sur les commandes en ligne
   - Gestion des plans tarifaires globaux et des promotions plateforme (ex. offre de lancement dans une nouvelle ville)
4. **`/admin/statistiques`** — **Analytics plateforme avancées** :
   - MRR/ARR détaillés avec courbe de croissance
   - GMV (volume d'affaires total) par pays/ville
   - Taux de rétention/churn par cohorte d'inscription
   - Comparateur de performance entre villes/pays pour orienter la stratégie d'expansion
   - Export des rapports pour présentation aux investisseurs
5. **`/admin/equipe`** — **Gestion de l'équipe interne ChopChop** :
   - Comptes internes (support client, commercial, technique) avec rôles et permissions dédiés, distincts des comptes restaurants
   - Attribution des zones/portefeuilles de restaurants par membre de l'équipe commerciale
6. **`/admin/support`** — **Centre de support/tickets** :
   - File d'attente des tickets ouverts par les restaurants, avec priorité et statut
   - Attribution d'un ticket à un membre de l'équipe support
   - Historique de résolution et temps de réponse moyen
7. **`/admin/moderation`** — **Modération de contenu** :
   - File des contenus signalés ou à valider (photos de plats, posts/actualités, descriptions de restaurant)
   - Actions rapides : approuver, rejeter, masquer, avertir le restaurant concerné
8. **`/admin/integrations`** — **Configuration des intégrations plateforme** :
   - Gestion des opérateurs Mobile Money actifs par pays (MTN MoMo, Moov Money, Orange Money, Wave, Airtel Money...)
   - Configuration de l'API WhatsApp Business et de la passerelle SMS
   - Activation/désactivation de fonctionnalités par pays lors du déploiement progressif (feature flags géographiques)
9. **`/admin/securite`** — **Supervision technique et sécurité** :
   - Monitoring de disponibilité (uptime) et des performances de la plateforme
   - État des sauvegardes automatiques
   - Journal des connexions et actions sensibles (logs d'audit globaux)
10. **`/admin/parametres`** — **Paramètres globaux de la plateforme** :
    - Langues actives et pays/devises activés
    - Paramètres généraux de la marque ChopChop (thèmes disponibles pour les restaurants, mentions légales globales)
11. **`/admin/roadmap`** — Suivi interne de la roadmap produit et changelog des nouvelles fonctionnalités déployées (communication interne à l'équipe et potentiellement affichée aux restaurants sous forme de "nouveautés")

---

La sidebar du dashboard doit donc proposer dynamiquement, selon le rôle connecté, uniquement les entrées correspondant à la liste ci-dessus (Staff : 5 entrées max ; Manager : jusqu'à 14 entrées organisées en groupes ; Super Admin : 11 entrées organisées en groupes), tout en gardant strictement le même langage visuel défini en section 4.1 à 4.3.

---

## 5. Cohérence entre les deux univers

Bien que les deux designs soient différents (public = impactant/marketing, dashboard = fonctionnel/dense), ils doivent partager :
- La même couleur d'accent rouge/orange comme fil rouge de la marque ChopChop
- La même famille de typographie de base
- Le même rayon d'arrondi sur les boutons et cartes (cohérence de "personnalité" visuelle de la marque)

---

## 6. Composants transverses à construire

- Système de boutons (primaire plein, secondaire outline, icône seule) avec variantes de taille
- Cartes produit (version publique grande + version dashboard compacte)
- Système de badges de statut de commande (couleur par statut)
- Barre de recherche arrondie réutilisable
- Filtres par catégorie en bulles horizontales scrollables (mobile-friendly)
- Panneau latéral "commande en cours" en composant réutilisable
- Système de notifications toast pour les actions du dashboard
- Modales de confirmation (suppression, changement de statut)

---

## 7. Directives d'animation (Anime.js)

Utiliser Anime.js de façon ciblée sur les éléments suivants, avec un objectif de mise en valeur sans surcharge :
- Apparition en cascade (stagger) du hero à l'arrivée sur la page d'accueil publique
- Micro-interaction hover sur les boutons CTA et les cartes produits (scale léger + ombre)
- Apparition au scroll des sections et de la grille de plats (fade + translateY, déclenchée une seule fois par bloc)
- "Pop" du badge panier lors de l'ajout d'un article
- Transition douce (crossfade) lors du changement de statut d'une commande dans le dashboard
- Count-up animé des chiffres clés (bloc statistique public, KPI du dashboard)

Éviter les animations en boucle agressives, les effets lourds qui ralentissent le mobile, et tout ce qui retarde l'accès aux actions principales.

---

## 8. Livrables attendus de l'IA

1. Proposer d'abord l'arborescence des routes Next.js et la liste des composants avant de coder
2. Construire d'abord le design system (couleurs Tailwind personnalisées, typographies, composants de base boutons/cartes) commun aux deux univers
3. Construire ensuite les pages publiques en s'appuyant sur l'Image 1
4. Construire ensuite le dashboard en s'appuyant sur l'Image 2
5. Poser des questions si des informations manquent avant de se lancer dans un développement massif (ex. contenu réel du menu, nombre de rôles à gérer dans un premier temps)

**Rappel important à respecter par l'IA réceptrice de ce prompt** : reproduire fidèlement les couleurs, polices, dispositions et style des composants des deux images fournies, sans jamais copier le contenu textuel, les noms de marque ou les visuels affichés dessus — uniquement le langage visuel doit être repris et adapté à l'identité ChopChop.