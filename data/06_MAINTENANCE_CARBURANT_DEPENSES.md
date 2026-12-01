---
title: "Maintenance, kilométrage et coûts"
type: "fleet_operations"
language: "fr"
project: "gestion-location-voiture"
---

# Maintenance, kilométrage et coûts (état actuel de la plateforme)

## 1. Périmètre actuel

La plateforme Parc Auto intègre actuellement :
- un **module d’entretiens/maintenance** des véhicules ;
- le suivi du **kilométrage** (véhicule, départ/retour de mission, relevés en entretien) ;
- un **module de facturation** lié aux réservations (factures, paiements/reçus, tarifs journaliers).

Les modules dédiés suivants ne sont **pas encore implémentés** comme écrans/API complets : suivi détaillé du carburant (pleins, consommation), gestion des pannes/réparations comme workflow dédié, gestion des dépenses générales du parc et pièces justificatives véhicule.

## 2. Entretiens (maintenance)

### 2.1 Types d’entretien supportés
`vidange`, `pneus`, `freinage`, `batterie`, `revision`, `reparation`, `controle_technique`.

### 2.2 Informations enregistrées
Un entretien peut inclure : véhicule, type, date (`maintenance_date`), kilométrage relevé, description, coût, garage/prestataire, prochaine échéance (`next_date`, `next_mileage`), auteur de création.

### 2.3 Effets métier
- Si un kilométrage est renseigné et supérieur à celui du véhicule, le kilométrage véhicule peut être mis à jour.
- L’entretien peut, selon l’option choisie, placer le véhicule en statut `maintenance` (non réservable). Cette mise en maintenance est refusée si le véhicule est en mission.
- Les entretiens et leurs échéances alimentent les alertes du tableau de bord (échéances proches/expirées).

### 2.4 Accès
La consultation et la gestion des entretiens sont réservées au personnel (admin/manager).

## 3. Kilométrage

- Le kilométrage est stocké sur la fiche véhicule.
- Au **départ** d’une réservation : le kilométrage de départ est enregistré.
- Au **retour** : le kilométrage de fin est enregistré (doit être ≥ au départ) et le kilométrage véhicule est mis à jour si nécessaire.
- Les relevés de kilométrage sont historisés avec un contexte (ex. départ/retour de réservation, entretien selon cas).

## 4. Coûts et facturation (liés aux réservations)

- Chaque véhicule peut avoir un **tarif journalier** (`daily_rate`) utilisé comme base de facturation.
- La facture d’une réservation calcule un total à partir des jours facturables, du tarif et d’une remise éventuelle.
- Les paiements (avec reçus) permettent de suivre l’encaissement et le solde restant.

**Remarque** : ces éléments concernent la facturation client/réservation et ne remplacent pas un module complet de suivi des dépenses d’exploitation du parc (carburant, achats, réparations détaillées, etc.), qui reste à implémenter.

## 5. Échéances et alertes associées

Le tableau de bord peut signaler notamment :
- assurance véhicule expirée ou proche de l’échéance ;
- contrôle technique expiré ou proche de l’échéance ;
- permis conducteur expiré ou proche de l’échéance ;
- entretien à prévoir (échéance atteinte/proche selon les données disponibles).

Les seuils d’alerte sont basés sur les dates renseignées (alerte anticipée configurée dans l’application, ex. fenêtre de 30 jours).
