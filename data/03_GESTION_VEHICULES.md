---
title: "Gestion des véhicules"
type: "vehicle_management"
language: "fr"
project: "gestion-location-voiture"
---

# Gestion des véhicules et catégories

## 1. Catégories de véhicules

Les véhicules peuvent être rattachés à une catégorie (ex. Berline, SUV, 4x4, Minibus, Camion, Utilitaire). Les catégories sont consultables par les utilisateurs authentifiés ; la création, modification et suppression sont réservées au personnel (admin/manager).

- Une catégorie possède notamment : `name`, `description`.
- La suppression d’une catégorie peut laisser des véhicules sans catégorie.

## 2. Fiche véhicule (champs principaux)

Un véhicule comprend notamment :
- Identification : `registration` (immatriculation, unique), `brand`, `model`, `year`, `color`
- Catégorie : `category_id` / `category_name`
- Caractéristiques : `fuel_type` (`diesel`, `essence`, `hybride`, `electrique`), `transmission` (`manuelle`, `automatique`), `seats`
- Exploitation : `mileage` (kilométrage), `daily_rate` (tarif journalier, base de facturation)
- Dates administratives : `first_registration_date`, `insurance_company`, `insurance_expiry`, `technical_inspection_expiry`
- Statut opérationnel stocké : `status` (`available`, `in_mission`, `maintenance`, `out_of_service`)
- Divers : `photo`, `description`

## 3. Statuts et disponibilité

### 3.1 Statuts stockés
- `available` : disponible
- `in_mission` : en mission (véhicule sorti)
- `maintenance` : en maintenance
- `out_of_service` : hors service

### 3.2 Statut affiché `reserved`
Le statut **Réservé** (`reserved`) n’est pas stocké en base : il est calculé. Un véhicule `available` est affiché comme `reserved` s’il existe une réservation `validated` couvrant l’instant présent.

### 3.3 Réservabilité
Un véhicule n’est pas réservable s’il est en `maintenance` ou `out_of_service`. Pour une période donnée, il doit aussi être libre (aucune réservation bloquante en chevauchement) et avoir un nombre de places suffisant.

## 4. Recherche, filtres et disponibilité

- **Liste/consultation** : `GET /api/vehicles` (filtres possibles : `q`, `category_id`, `status`, `fuel_type`, `brand`). Le filtre `status` s’applique au statut affiché (y compris `reserved`).
- **Disponibilité sur période** : `GET /api/vehicles/available?start_at=...&end_at=...&seats=...&category_id=...`
  - Exclut les véhicules en maintenance/hors service.
  - Exclut les véhicules ayant un conflit sur la période.
  - Filtre sur les places (`seats >=`) et éventuellement la catégorie.
- **Détail** : `GET /api/vehicles/:id`
- **Historique** (personnel) : `GET /api/vehicles/:id/history` (réservations pertinentes et entretiens).

## 5. Création, modification, suppression

Réservé au personnel (admin/manager) :
- Création : `POST /api/vehicles`
- Modification : `PUT /api/vehicles/:id`
- Suppression : `DELETE /api/vehicles/:id` (peut être refusée si le véhicule est référencé/utilisé ; dans ce cas, privilégier le statut `out_of_service` pour conserver l’historique)

## 6. Kilométrage

- Le kilométrage véhicule est mis à jour lors des relevés de mission (départ/retour) et peut être actualisé lors d’un entretien si le kilométrage renseigné est supérieur.
- Des relevés de kilométrage sont enregistrés dans l’historique de kilométrage (contexte départ/retour, etc.).
