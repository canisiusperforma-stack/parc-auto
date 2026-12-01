---
title: "Tableau de bord et rapports"
type: "analytics_reporting"
language: "fr"
project: "gestion-location-voiture"
---

# Tableau de bord, alertes et indicateurs

## 1. Rôle du tableau de bord

Le tableau de bord (`/api/dashboard`, page d’accueil après connexion) fournit une synthèse opérationnelle adaptée au rôle de l’utilisateur :
- **Personnel (admin, manager)** : vue flotte globale.
- **Utilisateur / Conducteur** : vue personnelle (réservations liées à l’utilisateur et, le cas échéant, missions attribuées).

## 2. Vue flotte (personnel)

### 2.1 Véhicules
Compteurs par statut affiché : `available`, `reserved`, `in_mission`, `maintenance`, `out_of_service`, ainsi que le total. Le statut `reserved` est calculé (véhicule disponible couvert par une réservation validée en cours).

### 2.2 Réservations
Compteurs par statut : `pending`, `validated`, `rejected`, `cancelled`, `in_progress`, `completed` (et total). La liste des prochaines réservations pertinentes (validées/en cours à venir) est affichée.

### 2.3 Facturation
Synthèse des factures (hors annulées selon contexte d’affichage) : montants facturés, encaissés, reste à encaisser, nombre de factures à régler.

### 2.4 Alertes
Alertes générées à partir des données disponibles, notamment :
- **Assurance véhicule** expirée ou à échéance proche
- **Contrôle technique** expiré ou à échéance proche
- **Permis conducteur** expiré ou à échéance proche
- **Entretien à prévoir** (échéance dépassée ou proche)

Chaque alerte indique le type, l’élément concerné, la date d’échéance et la sévérité (`expired` ou `soon`).

## 3. Vue personnelle (utilisateur / conducteur)

- Compteurs et prochaines réservations liés à l’utilisateur (demandes, réservations à venir/en cours).
- Synthèse des factures personnelles pour les rôles autorisés à la facturation (le conducteur n’accède pas au module facturation).
- Les alertes globales de flotte ne sont pas exposées dans la vue personnelle.

## 4. Insights intelligents (IA)

Le tableau de bord intègre un panneau **Insights intelligents** (`/api/ai/insights`) qui analyse les données en temps réel pour proposer :
- actions à traiter (ex. demandes en attente),
- risques (tension de disponibilité, échéances/conformité),
- optimisations (sous/sur-utilisation),
- points finance (soldes à encaisser),
- recommandations textuelles.

Le contenu et le niveau de détail dépendent du rôle et des données accessibles.

## 5. Rapports et exports

- Les indicateurs sont calculés à partir des données de l’application (véhicules, réservations, factures, entretiens, conducteurs).
- Les documents **factures, reçus et contrats** sont consultables et imprimables/exportables en PDF via l’impression du navigateur.
- Les exports analytiques dédiés (PDF/Excel/CSV de rapports statistiques avancés) ne sont pas fournis comme module séparé à ce stade.

## 6. Interprétation

Les indicateurs dépendent des données saisies, des filtres, des droits d’accès et de la période observée. Une évolution doit être interprétée en tenant compte du périmètre (flotte ou personnel) et de l’actualité des informations enregistrées.
