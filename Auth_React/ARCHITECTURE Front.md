# Architecture et Logique du Projet - Front Auth React

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture technique](#architecture-technique)
3. [Structure du projet](#structure-du-projet)
4. [Flux de données](#flux-de-données)
5. [Composants principaux](#composants-principaux)
6. [Services API](#services-api)
7. [Gestion de l'authentification](#gestion-de-lauthentification)
8. [Fonctionnalités astrologiques](#fonctionnalités-astrologiques)
9. [Nettoyage et formatage des données](#nettoyage-et-formatage-des-données)
10. [Routing](#routing)

---

## 🎯 Vue d'ensemble

Ce projet est une application React de gestion d'authentification avec des fonctionnalités astrologiques avancées. L'application permet aux utilisateurs de :
- S'inscrire et se connecter
- Consulter leur profil utilisateur
- Obtenir leur horoscope du jour
- Consulter leur profil astrologique détaillé (positions planétaires)
- Recevoir des conseils de mood basés sur leur horoscope

**Stack technique :**
- **Frontend :** React 19.2.0, React Router DOM 7.9.6
- **Build tool :** Vite 7.2.4
- **Styling :** CSS avec variables CSS pour le thème néon/spatial
- **API :** Communication REST avec backend Node.js

---

## 🏗️ Architecture technique

### Architecture générale

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend React                         │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Routing    │  │  Components  │  │   Services   │  │
│  │  (Router)    │  │  (UI/Logic)  │  │    (API)     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                        │
                        │ HTTP Requests
                        │ (Bearer Token)
                        ▼
┌─────────────────────────────────────────────────────────┐
│              Backend API (Node.js)                      │
│  - Authentication                                       │
│  - User Management                                      │
│  - AI Horoscope Services                                │
└─────────────────────────────────────────────────────────┘
```

### Principes d'architecture

1. **Séparation des responsabilités**
   - Composants UI dans `/components`
   - Logique API dans `/services`
   - Styles dans des fichiers CSS dédiés

2. **Gestion d'état**
   - État local avec `useState` pour chaque composant
   - `localStorage` pour la persistance du token et des données utilisateur
   - Pas de state management global (Redux, Context) - architecture simple

3. **Communication API**
   - Service centralisé dans `api.jsx`
   - Gestion uniforme des erreurs
   - Authentification via Bearer Token

---

## 📁 Structure du projet

```
Auth_React/
├── public/                 # Assets statiques
│   └── vite.svg
├── src/
│   ├── assets/            # Images et ressources
│   │   └── react.svg
│   ├── components/        # Composants React
│   │   ├── horoscope/     # Composants astrologiques
│   │   │   ├── astro.jsx           # Horoscope du jour
│   │   │   ├── profilAstro.jsx     # Profil astrologique détaillé
│   │   │   ├── mood.jsx            # Conseils de mood
│   │   │   ├── horoscope.css       # Styles partagés
│   │   │   └── mood.css            # Styles mood
│   │   ├── loginForm.jsx          # Formulaire de connexion
│   │   ├── registerForm.jsx       # Formulaire d'inscription
│   │   └── Profil.jsx             # Page profil utilisateur
│   ├── services/         # Services API
│   │   └── api.jsx       # Toutes les fonctions API
│   ├── App.jsx           # Composant racine + routing
│   ├── App.css           # Styles globaux
│   ├── index.css         # Styles de base
│   └── main.jsx          # Point d'entrée
├── package.json
├── vite.config.js
└── ARCHITECTURE.md       # Ce fichier
```

---

## 🔄 Flux de données

### Flux d'authentification

```
1. Inscription
   RegisterForm → api.register() → POST /api/auth/register
   → Token stocké dans localStorage
   → Redirection vers /profil/:id

2. Connexion
   LoginForm → api.login() → POST /api/auth/login
   → Token stocké dans localStorage
   → Données utilisateur stockées dans localStorage
   → Redirection vers /profil/:id

3. Accès au profil
   Profil → Vérification token → api.getUserProfile()
   → Affichage des données utilisateur
   → Chargement des composants astrologiques
```

### Flux des données astrologiques

```
1. Horoscope du jour
   Astro → api.getDailyHoroscope() → GET /api/ai/horoscope/daily
   → Nettoyage et formatage du texte
   → Affichage en paragraphes

2. Profil astrologique
   ProfilAstro → api.getHoroscope() → GET /api/ai/horoscope
   → Transformation des données (Lune, Mars, Mercure, etc.)
   → Affichage des descriptions planétaires

3. Conseils de mood
   Mood → Saisie utilisateur → api.getMoodTips(mood) → POST /api/ai/mood-tips
   → Nettoyage des réponses
   → Affichage des conseils
```

---

## 🧩 Composants principaux

### 1. App.jsx
**Rôle :** Composant racine et configuration du routing

**Fonctionnalités :**
- Configuration de React Router
- Définition des routes :
  - `/` → LoginForm (route par défaut)
  - `/login` → LoginForm
  - `/register` → RegisterForm
  - `/profil/:id` → Profil (avec ID)
  - `/profil` → Profil (sans ID)
- Éléments de fond spatial (planètes animées)

### 2. LoginForm.jsx
**Rôle :** Formulaire de connexion

**Logique :**
- Gestion de l'état : email, password, message, loading
- Validation des champs
- Appel à `api.login()`
- Stockage du token et des données utilisateur
- Redirection vers le profil après connexion réussie

### 3. RegisterForm.jsx
**Rôle :** Formulaire d'inscription

**Logique :**
- Gestion de l'état : email, password, birthdate, bornLocation, gender
- Validation du format de date (YYYY-MM-DD HH:mm:ss)
- Appel à `api.register()`
- Gestion des erreurs d'inscription

### 4. Profil.jsx
**Rôle :** Page principale du profil utilisateur

**Logique :**
- Récupération de l'ID depuis l'URL ou localStorage
- Vérification de l'authentification (token)
- Chargement des données utilisateur via `api.getUserProfile()`
- Affichage des informations utilisateur dans un tableau
- Gestion de la déconnexion
- Intégration des composants astrologiques :
  - `<Astro />` - Horoscope du jour
  - `<Mood />` - Conseils de mood
  - `<ProfilAstro />` - Profil astrologique détaillé

**Fonctions utilitaires :**
- `formatFieldName()` - Formatage des noms de champs
- `formatValue()` - Formatage des valeurs selon le type
- `getUserFields()` - Extraction et tri des champs utilisateur

---

## 🔮 Composants astrologiques

### 1. Astro.jsx - Horoscope du jour
**Endpoint :** `GET /api/ai/horoscope/daily`

**Fonctionnalités :**
- Récupération automatique de l'horoscope du jour au chargement
- Affichage du signe zodiacal et de la date
- Nettoyage et formatage du texte en paragraphes

**Fonctions :**
- `cleanAndFormatText()` - Nettoyage des caractères spéciaux et séparation en paragraphes
- `getHoroscopeText()` - Extraction du texte depuis différentes structures de données
- `cleanString()` - Nettoyage simple des strings (sign, date)

**Formatage :**
- Suppression des caractères spéciaux (sauf apostrophes)
- Séparation intelligente en paragraphes
- Gestion des phrases longues

### 2. ProfilAstro.jsx - Profil astrologique
**Endpoint :** `GET /api/ai/horoscope`

**Fonctionnalités :**
- Affichage des positions planétaires :
  - 🌙 Signe lunaire
  - ☿ Mercure
  - ♀ Vénus
  - ♂ Mars
  - 🌅 Ascendant

**Structure des données :**
Chaque élément contient :
- `symbol` - Emoji de la planète
- `name` - Nom de l'élément
- `value` - Description calculée (description principale)
- `description` - Explication de ce que représente la planète
- `meaning` - Signification pour la personne
- `signeAstrologique` - Signe astrologique principal

**Fonctions :**
- `cleanString()` - Nettoyage de tous les champs textuels

### 3. Mood.jsx - Conseils de mood
**Endpoint :** `POST /api/ai/mood-tips`

**Fonctionnalités :**
- Formulaire de saisie du mood par l'utilisateur
- Envoi du mood au backend
- Affichage des conseils personnalisés

**Logique :**
- Saisie manuelle du mood (textarea)
- Validation : bouton désactivé si champ vide
- Nettoyage des réponses avant affichage
- Gestion de différents formats de réponse (string, array, object)

**Fonctions :**
- `cleanString()` - Nettoyage des conseils reçus

---

## 🔌 Services API

### Fichier : `services/api.jsx`

**Configuration :**
```javascript
const API_URL = import.meta.env.VITE_API_URL || 
                (import.meta.env.DEV ? '' : 'http://localhost:3000');
```

### Fonctions disponibles

#### 1. `register(email, password, birthdate, bornLocation, gender)`
- **Endpoint :** `POST /api/auth/register`
- **Body :** { email, password, birthdate, bornLocation, gender }
- **Retour :** Données utilisateur avec token
- **Validation :** Format de date "YYYY-MM-DD HH:mm:ss"

#### 2. `login(email, password)`
- **Endpoint :** `POST /api/auth/login`
- **Body :** { email, password }
- **Retour :** Token et données utilisateur
- **Stockage :** Token et user dans localStorage

#### 3. `getUserProfile(userId = null)`
- **Endpoint :** `GET /api/user/:id`
- **Headers :** Authorization Bearer Token
- **Retour :** Données complètes de l'utilisateur
- **Gestion :** Récupération automatique de l'ID depuis token si non fourni

#### 4. `getHoroscope()`
- **Endpoint :** `GET /api/ai/horoscope`
- **Headers :** Authorization Bearer Token
- **Retour :** Tableau d'éléments astrologiques transformés
- **Transformation :** Mapping des données backend vers format frontend

#### 5. `getDailyHoroscope()`
- **Endpoint :** `GET /api/ai/horoscope/daily`
- **Headers :** Authorization Bearer Token
- **Retour :** Horoscope du jour (texte ou objet)
- **Utilisation :** Composant Astro

#### 6. `getMoodTips(mood = '')`
- **Endpoint :** `POST /api/ai/mood-tips`
- **Headers :** Authorization Bearer Token
- **Body :** { mood: string }
- **Retour :** Conseils de mood (string, array, ou object)
- **Utilisation :** Composant Mood

#### 7. `logout()`
- **Endpoint :** `POST /api/auth/logout` (optionnel)
- **Headers :** Authorization Bearer Token
- **Action :** Suppression du token et des données utilisateur du localStorage

### Fonction utilitaire : `getUserId()`
- Extraction de l'ID utilisateur depuis :
  1. localStorage (user.id)
  2. Token JWT décodé (decoded.id, decoded.userId, decoded.sub)

### Gestion des erreurs
Toutes les fonctions API gèrent :
- Erreurs réseau (TypeError)
- Erreurs HTTP (401, 403, 404, 400)
- Réponses non-JSON
- Session expirée (suppression automatique du token)

---

## 🔐 Gestion de l'authentification

### Stockage
- **Token :** `localStorage.getItem('token')`
- **User :** `localStorage.getItem('user')` (JSON stringifié)

### Vérification
Chaque composant protégé vérifie :
1. Présence du token dans localStorage
2. Validité du token (via réponse API)
3. Redirection vers `/login` si token absent ou invalide

### Headers API
```javascript
headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
}
```

### Gestion de session expirée
- Détection automatique (401, 403)
- Suppression du token et des données utilisateur
- Redirection vers `/login`
- Message d'erreur explicite

---

## ✨ Fonctionnalités astrologiques

### 1. Horoscope du jour
- **Source :** Calcul basé sur la date de naissance de l'utilisateur
- **Format :** Texte formaté en paragraphes
- **Affichage :** Signe zodiacal, date, texte de l'horoscope

### 2. Profil astrologique
- **Source :** Calculs astrologiques basés sur :
  - Date de naissance
  - Heure de naissance
  - Lieu de naissance
- **Données :** Positions de la Lune, Mercure, Vénus, Mars, Ascendant
- **Affichage :** Descriptions détaillées pour chaque planète

### 3. Conseils de mood
- **Source :** IA générant des conseils basés sur :
  - L'horoscope du jour
  - Le mood saisi par l'utilisateur
- **Format :** Liste de conseils ou texte formaté

---

## 🧹 Nettoyage et formatage des données

### Fonction `cleanString(text)`
Utilisée dans tous les composants astrologiques pour nettoyer les réponses du backend.

**Actions :**
1. Conversion en string si nécessaire
2. Suppression des caractères spéciaux (sauf `'`)
3. Conservation des caractères :
   - Lettres (a-z, A-Z)
   - Chiffres (0-9)
   - Apostrophes (`'`)
   - Espaces
   - Ponctuation de base (`.`, `,`, `!`, `?`, `;`, `:`)
   - Caractères accentués français (à, é, è, etc.)
4. Normalisation des espaces multiples → un seul espace
5. Normalisation des sauts de ligne → espaces
6. Trim des espaces en début/fin

### Fonction `cleanAndFormatText(text)` (Astro.jsx)
Version avancée pour l'horoscope du jour :
- Nettoyage de base
- Séparation intelligente en paragraphes
- Détection des phrases
- Regroupement des paragraphes courts
- Formatage pour un affichage optimal

---

## 🛣️ Routing

### Routes définies

| Route | Composant | Description |
|-------|-----------|-------------|
| `/` | LoginForm | Route par défaut (redirection vers login) |
| `/login` | LoginForm | Page de connexion |
| `/register` | RegisterForm | Page d'inscription |
| `/profil/:id` | Profil | Profil utilisateur avec ID dans l'URL |
| `/profil` | Profil | Profil utilisateur sans ID (récupération depuis localStorage) |

### Navigation
- Utilisation de `react-router-dom` v7.9.6
- `useNavigate()` pour la navigation programmatique
- `useParams()` pour récupérer les paramètres d'URL
- Redirections automatiques selon l'état d'authentification

### Protection des routes
- Vérification du token avant d'afficher le profil
- Redirection automatique vers `/login` si non authentifié
- Gestion des IDs manquants avec fallback sur localStorage

---

## 🎨 Styling

### Thème
- **Style :** Néon/spatial avec effet glassmorphism
- **Couleurs principales :**
  - `--neon-blue` : Bleu néon principal
  - `--neon-purple` : Violet néon
  - `--neon-red` : Rouge pour les erreurs
  - `--star-white` : Blanc étoilé
  - `--glass-border` : Bordure glassmorphism

### Structure CSS
- **Variables CSS** pour la cohérence des couleurs
- **Fichiers CSS par composant** ou groupe de composants
- **Animations** : scan lines, pulse, hover effects
- **Responsive** : Media queries pour mobile

### Effets visuels
- Backdrop blur (glassmorphism)
- Box shadows avec effets néon
- Animations de scan lines
- Transitions smooth
- Hover effects interactifs

---

## 🔄 Flux de données détaillé

### Inscription
```
1. Utilisateur remplit le formulaire
2. Validation côté client
3. Appel API register()
4. Backend crée l'utilisateur
5. Retour du token
6. Stockage dans localStorage
7. Redirection vers /profil/:id
```

### Connexion
```
1. Utilisateur saisit email/password
2. Appel API login()
3. Backend vérifie les credentials
4. Retour du token + données utilisateur
5. Stockage dans localStorage
6. Redirection vers /profil/:id
```

### Chargement du profil
```
1. Vérification du token
2. Récupération de l'ID (URL ou localStorage)
3. Appel API getUserProfile()
4. Affichage des données utilisateur
5. Chargement parallèle des composants astrologiques :
   - Astro (horoscope du jour)
   - ProfilAstro (profil astrologique)
   - Mood (conseils - nécessite action utilisateur)
```

### Horoscope du jour
```
1. Composant Astro se monte
2. Appel API getDailyHoroscope()
3. Réception des données
4. Extraction du texte (getHoroscopeText())
5. Nettoyage et formatage (cleanAndFormatText())
6. Affichage en paragraphes
```

### Profil astrologique
```
1. Composant ProfilAstro se monte
2. Appel API getHoroscope()
3. Réception du tableau d'éléments
4. Transformation des données (déjà fait dans api.jsx)
5. Nettoyage de chaque champ (cleanString())
6. Affichage des éléments planétaires
```

### Conseils de mood
```
1. Utilisateur saisit son mood
2. Clic sur "Obtenir des conseils"
3. Appel API getMoodTips(mood)
4. Réception des conseils
5. Nettoyage des strings (cleanString())
6. Affichage formaté
```

---

## 🛠️ Technologies et dépendances

### Dépendances principales
- **react** (^19.2.0) : Bibliothèque UI
- **react-dom** (^19.2.0) : Rendu React
- **react-router-dom** (^7.9.6) : Routing

### Outils de développement
- **vite** (^7.2.4) : Build tool et dev server
- **eslint** (^9.39.1) : Linter
- **@vitejs/plugin-react** : Plugin React pour Vite

### Scripts disponibles
- `npm run dev` : Démarrage du serveur de développement
- `npm run build` : Build de production
- `npm run lint` : Vérification du code
- `npm run preview` : Prévisualisation du build

---

## 📝 Notes importantes

### Format de date
- **Format attendu :** `YYYY-MM-DD HH:mm:ss`
- **Validation :** Vérification du format avant envoi
- **Utilisation :** Calculs astrologiques précis

### Gestion des erreurs
- Toutes les fonctions API gèrent les erreurs de manière uniforme
- Messages d'erreur explicites pour l'utilisateur
- Logs console pour le débogage
- Gestion des cas limites (réponses vides, formats inattendus)

### Performance
- Chargement parallèle des composants astrologiques
- Pas de re-renders inutiles
- Utilisation de `useEffect` avec dépendances appropriées
- Nettoyage des données côté client avant affichage

### Sécurité
- Token stocké dans localStorage (à considérer pour production)
- Validation côté client ET serveur
- Pas d'exposition de données sensibles dans les logs
- Headers sécurisés pour les requêtes API

---

## 🚀 Améliorations possibles

1. **State Management**
   - Ajouter Context API ou Redux pour un state global
   - Centraliser la gestion de l'authentification

2. **Gestion des erreurs**
   - Créer un composant ErrorBoundary
   - Système de notifications toast

3. **Performance**
   - Lazy loading des composants
   - Memoization des calculs coûteux
   - Pagination pour les grandes listes

4. **Sécurité**
   - Utiliser httpOnly cookies pour le token
   - Implémenter refresh tokens
   - Validation plus stricte côté client

5. **Tests**
   - Tests unitaires des composants
   - Tests d'intégration des flux
   - Tests E2E avec Cypress

6. **Accessibilité**
   - Ajouter les attributs ARIA
   - Navigation au clavier
   - Support des lecteurs d'écran

---

## 📞 Endpoints API utilisés

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/logout` | Déconnexion |
| GET | `/api/user/:id` | Profil utilisateur |
| GET | `/api/ai/horoscope` | Profil astrologique |
| GET | `/api/ai/horoscope/daily` | Horoscope du jour |
| POST | `/api/ai/mood-tips` | Conseils de mood |

---

**Version du projet :** 0.0.0
**Dernière mise à jour :** 2024

