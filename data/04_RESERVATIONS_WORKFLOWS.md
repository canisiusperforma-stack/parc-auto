---
title: "Réservations et workflows"
type: "booking_workflow"
language: "fr"
project: "gestion-location-voiture"
---

# Réservations — workflow et fonctionnement

## 1. Principe

Une réservation représente une demande d’utilisation d’un véhicule sur une période, pour une destination et un motif donnés. Elle peut inclure un véhicule souhaité et une demande de conducteur. Le personnel (admin/gestionnaire) valide/refuse et pilote le départ et le retour.

## 2. Champs principaux d’une réservation

- Demandeur : `user_id`
- Véhicule : `vehicle_id` (souhaité puis affecté)
- Conducteur : `driver_id` (optionnel, selon besoin) et `driver_requested`
- Période : `start_at`, `end_at`
- Détails : `destination`, `purpose`, `passengers`
- Statut : `status`
- Décision : `rejection_reason`, `decided_by`
- Kilométrage mission : `mileage_start`, `mileage_end`
- Liens documents : `invoice_id`/statut facture, `contract_id` (selon enrichissement)

## 3. Statuts de réservation

- `pending` : demande en attente de décision
- `validated` : demande validée (véhicule/conducteur affectés si applicable)
- `in_progress` : mission en cours (véhicule sorti)
- `completed` : mission terminée (véhicule retourné)
- `rejected` : demande refusée (motif requis)
- `cancelled` : demande/réservation annulée

## 4. Cycle de vie

1. **Création (demande)** : l’utilisateur autorisé (admin/manager/user) crée une demande (`POST /api/reservations`). La date de départ ne peut pas être dans le passé et la fin doit être après le début.
2. **Validation** (`PUT /api/reservations/:id/validate`, personnel) : vérifie la cohérence, affecte un véhicule (et un conducteur si requis/demandé), contrôle la disponibilité et les conflits, puis passe en `validated`. Un **contrat** est généré automatiquement si absent.
3. **Départ** (`PUT /api/reservations/:id/start`, personnel) : possible si `validated` et véhicule disponible ; enregistre le kilométrage de départ, passe la réservation en `in_progress`, le véhicule en `in_mission` (et le conducteur en mission si applicable).
4. **Retour / fin** (`PUT /api/reservations/:id/complete`, personnel) : possible si `in_progress` ; enregistre `mileage_end` (>= `mileage_start`), passe en `completed`, met à jour le kilométrage et libère véhicule/conducteur.
5. **Refus** (`PUT /api/reservations/:id/reject`, personnel) : uniquement une demande `pending`, avec `reason` obligatoire.
6. **Annulation** (`PUT /api/reservations/:id/cancel`) : possible pour `pending` ou `validated` (selon droits). La facture sans paiement peut être annulée automatiquement ; si des paiements existent, la décision de gestion appartient au personnel.

## 5. Modification et suppression

- **Modification** (`PUT /api/reservations/:id`) : réservée aux demandes `pending` (par le demandeur ou le personnel). Les contrôles de période/disponibilité s’appliquent.
- **Suppression** (`DELETE /api/reservations/:id`) : interdite si `in_progress`. Hors personnel, le demandeur ne peut supprimer qu’une demande `pending` (sinon annulation).

## 6. Disponibilité, conflits et affectation

- **Créneaux bloquants** : réservations `validated` et `in_progress`.
- **Chevauchement** : deux périodes se chevauchent si `début_A < fin_B` et `fin_A > début_B`. Un départ exactement à l’heure de retour d’une autre réservation est autorisé.
- Une demande `pending` ne bloque pas de créneau par défaut.
- Lors de la validation, la disponibilité du véhicule et du conducteur est revérifiée (y compris en concurrence) avant confirmation.
- Un véhicule en `maintenance` ou `out_of_service` n’est pas réservable ; le nombre de passagers ne doit pas dépasser la capacité.

## 7. Consultation

- **Liste** : `GET /api/reservations` (filtres possibles : `status`, `vehicle_id`, `from`, `to`). Les utilisateurs non personnel voient leurs propres réservations (et missions attribuées si conducteur associé).
- **Détail** : `GET /api/reservations/:id` selon droits d’accès.
