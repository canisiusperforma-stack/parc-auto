---
title: "Présentation de la plateforme"
type: "project_overview"
language: "fr"
project: "gestion-location-voiture"
---

# Présentation de la plateforme Parc Auto

## 1. Définition

**Parc Auto** est une application web de **gestion et de réservation d’un parc automobile**. Elle centralise les véhicules, les conducteurs, les demandes/réservations, les entretiens, la facturation (factures, paiements/reçus) et les contrats de mise à disposition, avec un tableau de bord, des alertes et des fonctionnalités d’aide intelligente (insights, recommandations, assistant RAG).

## 2. Objectifs

- Disposer d’une vue centralisée du parc (véhicules, statuts, disponibilités).
- Gérer les demandes de réservation et éviter les conflits de planning.
- Suivre le cycle d’utilisation (validation, départ, retour, kilométrage).
- Suivre les entretiens et les échéances (assurance, contrôle technique, maintenance).
- Gérer la facturation liée aux réservations (facture, paiements partiels, reçus) et les contrats.
- Fournir des indicateurs, alertes et une assistance intelligente aux utilisateurs.

## 3. Modules fonctionnels

### 3.1 Authentification et profil
Connexion JWT, consultation/mise à jour du profil, changement de mot de passe, déconnexion. Les droits sont appliqués par l’API.

### 3.2 Véhicules et catégories
Gestion des catégories et des véhicules (création, consultation, modification, suppression par le personnel), recherche/filtres, disponibilité sur période, fiche et historique du véhicule.

### 3.3 Conducteurs
Gestion des conducteurs (personnel), disponibilité sur période, consultation des missions d’un conducteur.

### 3.4 Réservations
Création de demandes, consultation (selon droits), modification/suppression selon statut et rôle, validation/refus/démarrage/terminaison par le personnel, annulation, contrôle des chevauchements et des règles de disponibilité.

### 3.5 Entretiens
Enregistrement et suivi des entretiens/maintenances, mise à jour du kilométrage véhicule si pertinent, mise en maintenance possible.

### 3.6 Facturation, reçus et contrats
- **Contrat** : généré automatiquement à la validation d’une réservation (numéro `CTR-AAAA-0001`), consultable selon droits, signable par le personnel.
- **Facture** : créée par le personnel pour une réservation validée/en cours/terminée (numéro `FAC-AAAA-0001`), montants calculés (jours × tarif journalier − remise), ajustables.
- **Paiements/Reçus** : paiements partiels acceptés (espèces, mobile money, virement, chèque, carte), un reçu par paiement (`REC-AAAA-0001`), statut de facture mis à jour (impayée/partielle/payée/annulée).

### 3.7 Tableau de bord et alertes
Vue synthétique selon le rôle (flotte/personnel ou personnelle), compteurs, prochaines réservations, alertes (assurance, contrôle technique, permis conducteur, entretien à prévoir) et indicateurs de facturation.

### 3.8 Intelligence artificielle
- **Insights intelligents** : recommandations/alertes/actionnables (opérations, risques, optimisation, finance).
- **Recommandation de véhicules** : classement des véhicules disponibles sur un créneau avec score et raisons.
- **Assistant IA (RAG local)** : réponses aux questions métier et réponses fondées sur les documents importés dans la base de connaissances (sans API IA externe).

### 3.9 Base de connaissances (RAG)
Import, indexation, consultation et suppression de documents (personnel) pour alimenter l’assistant (ex. procédures, FAQ internes, PDF/TXT).

### 3.10 Administration et paramètres
Gestion des utilisateurs (admin), paramètres d’organisation (en-tête des documents).

## 4. Stack technique

- **Frontend** : React, Vite, React Router, Axios.
- **Backend** : Node.js, Express 5, Mongoose.
- **Base de données** : MongoDB.
- **Authentification** : JWT (Bearer token).
- **Sécurité** : bcryptjs (mots de passe), helmet, limitation des tentatives de connexion, contrôles d’accès côté API, validation des entrées.

## 5. Accès par défaut (démo, après seed)

- Administrateur : `admin@parc.mg` / `Parc2026!`
- Gestionnaire : `gestionnaire@parc.mg` / `Parc2026!`
- Utilisateurs : `jean.rakoto@parc.mg`, `lala.rasoa@parc.mg` / `Parc2026!`
- Conducteur : `faly.andria@parc.mg` / `Parc2026!`

Ces comptes sont destinés à un environnement de démonstration/local et doivent être modifiés avant tout usage réel.
