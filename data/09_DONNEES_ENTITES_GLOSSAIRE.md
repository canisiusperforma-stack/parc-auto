---
title: "Données, entités et glossaire"
type: "data_dictionary_glossary"
language: "fr"
project: "gestion-location-voiture"
---

# Données, entités et glossaire

## 1. Entités principales (modèle de la plateforme)

### 1.1 Utilisateur (`users`) et rôle (`roles`)
- Rôles : `admin`, `manager`, `user`, `driver`.
- Champs clés : `id`, `first_name`, `last_name`, `email` (unique), `password_hash`, `phone`, `active`, `role_id`.

### 1.2 Catégorie de véhicule (`vehicle_categories`)
- Champs clés : `id`, `name` (unique), `description`.

### 1.3 Véhicule (`vehicles`)
- Champs clés : `id`, `registration` (unique), `brand`, `model`, `year`, `color`, `category_id`, `fuel_type`, `transmission`, `seats`, `mileage`, `daily_rate`, `insurance_expiry`, `technical_inspection_expiry`, `status`, `photo`, `description`.
- Statut affiché `reserved` calculé selon les réservations validées en cours.

### 1.4 Conducteur (`drivers`)
- Champs clés : `id`, `user_id` (optionnel, lien compte), `first_name`, `last_name`, `phone`, `email`, `license_number` (unique), `license_category`, `license_expiry`, `status`, `hire_date`.

### 1.5 Réservation (`reservations`)
- Champs clés : `id`, `user_id`, `vehicle_id`, `driver_id`, `driver_requested`, `start_at`, `end_at`, `destination`, `purpose`, `passengers`, `status`, `rejection_reason`, `mileage_start`, `mileage_end`, `decided_by`.
- Statuts : `pending`, `validated`, `in_progress`, `completed`, `rejected`, `cancelled`.

### 1.6 Entretien (`vehicle_maintenance`)
- Champs clés : `id`, `vehicle_id`, `type`, `maintenance_date`, `mileage`, `description`, `cost`, `garage`, `next_date`, `next_mileage`, `created_by`.

### 1.7 Relevé kilométrique (`vehicle_mileage`)
- Champs clés : `id`, `vehicle_id`, `reservation_id`, `mileage`, `context`, `recorded_at`.

### 1.8 Facturation (`invoices`, `payments`)
- **Facture** : `id`, `number` (unique), `reservation_id` (unique), `issue_date`, `days`, `unit_price`, `discount`, `total`, `paid_amount`, `status`, `notes`, `created_by`.
  - Statuts : `unpaid`, `partial`, `paid`, `cancelled`.
- **Paiement/Reçu** : `id`, `receipt_number` (unique), `invoice_id`, `amount`, `method`, `reference`, `paid_at`, `recorded_by`.
  - Méthodes : `especes`, `mobile_money`, `virement`, `cheque`, `carte`.

### 1.9 Contrat (`contracts`)
- Champs clés : `id`, `number` (unique), `reservation_id` (unique), `issued_at`, `signed_at`, `created_by`.

### 1.10 Paramètres (`settings`) et séquences (`document_sequences`)
- **Settings** : paires `setting_key` / `setting_value` (ex. informations d’organisation).
- **Séquences** : numérotation par `kind` (`invoice`, `receipt`, `contract`) et `year`.

### 1.11 Base de connaissances IA (`knowledge_documents`)
- Champs clés : `id`, `title`, `filename`, `mime`, `size`, `text`, `chunks` (segments indexés), `uploaded_by`, `created_at`.
- Utilisée par l’assistant pour le RAG local.

## 2. Relations (simplifiées)

- Un rôle a plusieurs utilisateurs ; un utilisateur a un rôle.
- Une catégorie peut être liée à plusieurs véhicules.
- Un véhicule peut avoir plusieurs réservations, entretiens et relevés kilométriques.
- Une réservation appartient à un utilisateur, peut concerner un véhicule et un conducteur, et peut donner lieu à un contrat et/ou une facture.
- Une facture appartient à une réservation et peut avoir plusieurs paiements/reçus.
- Un document de connaissance est importé par un utilisateur (personnel) et alimente l’assistant RAG.

## 3. Glossaire

| Terme | Définition |
|---|---|
| Parc automobile | Ensemble des véhicules gérés dans la plateforme. |
| Réservation | Demande d’utilisation d’un véhicule sur une période (destination, motif, passagers). |
| Créneau bloquant | Réservation `validated` ou `in_progress` empêchant un nouveau chevauchement. |
| Chevauchement | Conflit lorsque `début_A < fin_B` et `fin_A > début_B`. |
| Réservé (affiché) | Véhicule disponible couvert par une réservation validée en cours (calculé). |
| Contrat de mise à disposition | Document généré pour une réservation validée, pouvant être signé. |
| Facture | Document de facturation d’une réservation (jours × tarif − remise). |
| Reçu | Justificatif d’un paiement enregistré sur une facture. |
| Solde restant | Montant dû = total facture − paiements (si facture non annulée). |
| Alerte | Signal d’échéance ou de point d’attention (assurance, CT, permis, entretien, etc.). |
| Insight IA | Analyse/recommandation générée automatiquement à partir des données. |
| RAG | Recherche de passages pertinents dans des documents importés pour appuyer une réponse. |
| Chunk | Segment de texte extrait d’un document et indexé pour la recherche. |
