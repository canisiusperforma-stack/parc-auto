---
title: "Architecture technique"
type: "technical_architecture"
language: "fr"
project: "gestion-location-voiture"
---

# Architecture technique — Parc Auto

## 1. Vue d’ensemble

Application web en architecture client/serveur :
- **Frontend** : React (Vite, React Router, Axios)
- **Backend** : Node.js + Express 5 (API REST, JSON)
- **Base de données** : MongoDB (Mongoose)
- **Authentification** : JWT (Bearer)

## 2. Structure du projet

- `backend/` : API, modèles Mongoose, contrôleurs, services, middlewares, utilitaires, tests, seed
- `frontend/` : interface React (pages, composants, services API, styles)
- `data/` : documentation fonctionnelle/technique (utilisable pour le RAG)
- `database/` : schémas/migrations SQL d’origine (référence uniquement, non utilisés avec MongoDB)

## 3. Backend — organisation

- **Entrée** : `backend/server.js` (connexion MongoDB, démarrage HTTP), `backend/app.js` (middlewares globaux, montage `/api`)
- **Configuration** : `backend/config/db.js` (connexion Mongoose), variables d’environnement (`.env`)
- **Routes** : `backend/routes/index.js` (montage des endpoints et contrôles d’accès)
- **Contrôleurs** : logique HTTP par domaine (`auth`, `users`, `vehicles`, `categories`, `drivers`, `reservations`, `maintenance`, `dashboard`, `billing`, `settings`, `ai`, `knowledge`)
- **Services** : règles métier et utilitaires transverses (disponibilité, validation réservation, facturation/contrats/numérotation, paramètres, statut véhicule, IA/RAG)
- **Modèles** : `backend/models/*` (schémas Mongoose, compteur d’IDs numériques)
- **Middlewares** : authentification/autorisation, audit, gestion d’erreurs
- **Tests** : `backend/tests/api.test.js` (tests d’intégration, base `parc_auto_test` recréée)
- **Seed** : `backend/utils/seed.js` (données de référence et de démonstration)

## 4. API (principaux domaines)

Base : `/api` (JSON). Authentification requise sauf `POST /auth/login`.

- **Auth** : `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/password`
- **Dashboard** : `/dashboard`
- **Véhicules** : `/vehicles`, `/vehicles/available`, `/vehicles/:id`, `/vehicles/:id/history`
- **Catégories** : `/categories`, `/categories/:id`
- **Conducteurs** : `/drivers`, `/drivers/available`, `/drivers/:id`, `/drivers/:id/missions`
- **Réservations** : `/reservations`, `/reservations/:id`, `/reservations/:id/validate|reject|cancel|start|complete`
- **Entretiens** : `/maintenance`, `/maintenance/:id`
- **Utilisateurs** : `/users`, `/users/:id` (admin)
- **Facturation** : `/invoices`, `/invoices/:id`, `/reservations/:id/invoice`, `/invoices/:id/payments`
- **Reçus** : `/payments/:id`, `DELETE /payments/:id` (admin)
- **Contrats** : `/reservations/:id/contract`, `/contracts/:id/sign`
- **Paramètres** : `/settings`
- **IA** : `/ai/insights`, `/ai/recommend-vehicles`, `/ai/assistant`
- **Base de connaissances RAG** : `/ai/documents` (GET/POST/DELETE selon droits)

## 5. Fonctionnalités IA (implémentation locale)

- **Insights** : agrégation/analyse des données (réservations, flotte, échéances, facturation) pour produire recommandations et alertes.
- **Recommandation véhicules** : filtrage des véhicules disponibles sur créneau + scoring heuristique.
- **RAG local (sans API externe)** :
  - import de documents (upload multipart), extraction de texte (txt/md/csv/json/pdf), découpage en chunks ;
  - stockage des documents/chunks en MongoDB ;
  - retrieval lexical/scoring des passages pertinents à la question ;
  - composition d’une réponse ancrée avec sources, intégrée à l’assistant.

## 6. Sécurité et exploitation

- Hachage des mots de passe (`bcryptjs`), JWT, contrôles d’accès par rôle, validation des entrées.
- `helmet`, limitation de tentatives de connexion, CORS configurable.
- Journalisation des écritures (audit console).
- Variables d’environnement principales : `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`.

## 7. Déploiement (recommandations)

- Exécuter MongoDB et l’API dans un environnement sécurisé (authentification DB, réseau restreint, sauvegardes).
- Utiliser HTTPS en production, secrets forts, rotation des comptes de démonstration.
- Construire le frontend (`npm run build`) et servir les assets via un hébergeur statique ou un reverse proxy vers l’API.
- Surveiller les logs/erreurs et tester les restaurations de sauvegarde.
