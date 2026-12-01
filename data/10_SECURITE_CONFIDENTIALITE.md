---
title: "Sécurité et confidentialité"
type: "security_privacy"
language: "fr"
project: "gestion-location-voiture"
---

# Sécurité et confidentialité

## 1. Authentification et sessions

- **Connexion** : `POST /api/auth/login` (email + mot de passe). Réponse avec jeton JWT et informations utilisateur.
- **Jetons** : authentification par `Authorization: Bearer <jwt>` sur les routes protégées.
- **Revalidation** : l’utilisateur est rechargé depuis la base à chaque requête authentifiée ; un compte désactivé perd l’accès immédiatement.
- **Limitation** : limitation des tentatives de connexion (rate limiting) pour réduire les attaques par force brute.
- **Déconnexion** : côté client, suppression du jeton (le JWT est sans état côté serveur).

## 2. Autorisation et contrôle d’accès

- Les permissions sont appliquées **côté API** (rôles admin/manager/user/driver).
- Les données sensibles (conducteurs, certaines réservations, documents de facturation/contrats, opérations de gestion) sont restreintes selon le rôle et la relation à la ressource.
- Pour limiter la fuite d’information, certaines ressources non autorisées peuvent être renvoyées comme introuvables.

## 3. Protection des données et des entrées

- **Mots de passe** : hachés avec `bcryptjs` (jamais stockés en clair).
- **Validation** : entrées contrôlées/filtrées côté serveur (schémas de validation, listes blanches selon les cas).
- **Base de données** : accès via Mongoose/MongoDB (requêtes paramétrées par le driver/ODM).
- **En-têtes de sécurité** : `helmet` activé.
- **CORS** : origine(s) configurables.
- **Audit** : journalisation des opérations d’écriture (console) incluant l’utilisateur (ou anonyme) et le statut de réponse.

## 4. Données personnelles et confidentialité

- Les informations de réservation (destination, motif, horaires) et les données conducteur/client peuvent être sensibles : l’accès est limité selon les rôles et le besoin fonctionnel.
- La facturation et les documents (factures, reçus, contrats) ne doivent être consultés que par les personnes autorisées.

## 5. IA, RAG et base de connaissances

- L’assistant IA et le RAG fonctionnent **localement** dans l’application (sans API IA externe).
- Les documents importés dans la base de connaissances sont stockés en base (texte extrait/segments). Ne pas importer de secrets (mots de passe, jetons, clés, `.env`), ni de données personnelles non nécessaires.
- Les réponses RAG doivent s’appuyer sur les passages retrouvés et citer/indiquer les sources disponibles ; en l’absence de source pertinente, l’assistant doit l’indiquer.
- Les contrôles d’accès de l’application s’appliquent aux fonctionnalités IA (authentification requise ; import/suppression de documents réservé au personnel).

## 6. Bonnes pratiques de déploiement

- Utiliser un `JWT_SECRET` fort et unique, et des identifiants de base de données sécurisés.
- Servir l’application en **HTTPS** en production.
- Protéger l’accès à MongoDB (réseau, authentification, sauvegardes).
- Changer les mots de passe de démonstration avant tout usage réel.
- Mettre en place des sauvegardes/restaurations et une politique de rétention adaptée.
