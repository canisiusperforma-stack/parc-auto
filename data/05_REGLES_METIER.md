---
title: "Règles métier"
type: "business_rules"
language: "fr"
project: "gestion-location-voiture"
---

# Règles métier — Parc Auto

## 1. Comptes et accès

- Chaque utilisateur possède un rôle : `admin`, `manager`, `user`, `driver`.
- L’authentification utilise un jeton JWT ; les contrôles d’accès sont appliqués côté API.
- Un compte désactivé ne peut pas accéder aux fonctionnalités protégées.
- Un administrateur ne peut pas supprimer son propre compte, ni retirer ses propres droits d’admin, ni se désactiver.

## 2. Véhicules

- L’immatriculation (`registration`) est unique.
- Statuts stockés : `available`, `in_mission`, `maintenance`, `out_of_service`.
- **Réservé** (`reserved`) est un statut affiché calculé (véhicule `available` couvert par une réservation `validated` en cours).
- Un véhicule `maintenance` ou `out_of_service` n’est pas réservable.
- Le nombre de passagers d’une réservation ne peut pas dépasser le nombre de places du véhicule.

## 3. Conducteurs

- Le numéro de permis (`license_number`) est unique.
- Un conducteur indisponible (`unavailable`) ne peut pas être affecté.
- Le permis doit être valide jusqu’à la fin de la mission (date de fin).
- Un conducteur ne peut pas être affecté à deux missions bloquantes qui se chevauchent.

## 4. Réservations

- Statuts : `pending`, `validated`, `in_progress`, `completed`, `rejected`, `cancelled`.
- La date/heure de fin doit être strictement postérieure à la date/heure de début.
- Une demande créée ne peut pas démarrer dans le passé.
- **Créneaux bloquants** : `validated` et `in_progress` (une demande `pending` ne bloque pas).
- **Chevauchement** : conflit si `début_A < fin_B` et `fin_A > début_B` (bornes égales autorisées).
- La validation affecte le véhicule (obligatoire) et, si requis/demandé, un conducteur ; elle revérifie la disponibilité et les conflits avant confirmation.
- Un refus nécessite un motif. Une réservation `in_progress` ne peut pas être supprimée.
- Annulation possible pour `pending`/`validated` selon les droits ; conséquences sur la facturation gérées selon l’existence de paiements.

## 5. Départ et retour (mission)

- **Départ** : réservation `validated` → `in_progress`, véhicule passe `in_mission`, kilométrage de départ relevé, conducteur passe en mission si applicable.
- **Retour** : réservation `in_progress` → `completed`, kilométrage de fin enregistré (doit être ≥ kilométrage de départ), véhicule et conducteur libérés (si état compatible), kilométrage véhicule mis à jour.

## 6. Entretiens

- Un entretien est lié à un véhicule, avec type, date, coût et informations associées.
- L’enregistrement d’un entretien peut mettre à jour le kilométrage du véhicule (si supérieur) et, si demandé, le passer en `maintenance` (interdit si le véhicule est en mission).

## 7. Facturation, paiements et contrats

- Documents et numérotation : facture `FAC-AAAA-0001`, reçu `REC-AAAA-0001`, contrat `CTR-AAAA-0001` (séquences par type et par année).
- **Contrat** : disponible pour une réservation validée/en cours/terminée ; généré automatiquement à la validation si absent ; peut être signé par le personnel.
- **Facture** : une par réservation, créée par le personnel pour une réservation `validated`/`in_progress`/`completed`. Montant = `max(0, jours × tarif_journalier − remise)` ; jours = durée arrondie au jour supérieur (minimum 1).
- **Paiements** : montants > 0, méthodes supportées (espèces, mobile money, virement, chèque, carte), ne peuvent pas dépasser le solde restant ; la facture passe `unpaid` → `partial` → `paid`. Une facture annulée n’accepte pas de paiement.
- Le total d’une facture ne peut pas être réduit en dessous des montants déjà payés. La suppression d’un paiement est réservée à l’administrateur (correction d’erreur) et recalcule le statut/solde.
- En cas d’annulation de réservation : facture annulée si aucun paiement ; conservée (à gérer) si des paiements existent.

## 8. Traçabilité et cohérence

- Les opérations d’écriture sont journalisées côté serveur (audit en console).
- Les contrôles de cohérence (périodes, disponibilité, statuts, montants) sont effectués côté API.
- Les validations concurrentes sur une même ressource ne doivent pas produire de double affectation ; la numérotation documentaire doit rester unique. (En environnement MongoDB sans transactions réplicaset, certaines opérations utilisent des contrôles atomiques/compensations pour préserver la cohérence.)
