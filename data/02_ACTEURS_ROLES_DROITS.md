---
title: "Acteurs, rôles et droits"
type: "roles_permissions"
language: "fr"
project: "gestion-location-voiture"
---

# Acteurs, rôles et droits

## 1. Rôles de la plateforme

La plateforme définit quatre rôles :
- **admin** (Administrateur)
- **manager** (Gestionnaire)
- **user** (Utilisateur/Demandeur)
- **driver** (Conducteur)

Les autorisations sont contrôlées par l’API. L’interface masque certaines actions/menus, mais l’accès effectif dépend des droits serveur.

## 2. Matrice des droits (synthèse)

| Fonctionnalité | Admin | Gestionnaire | Utilisateur | Conducteur |
|---|:---:|:---:|:---:|:---:|
| Gestion des utilisateurs (CRUD) | Oui | Non | Non | Non |
| Paramètres de l’organisation (lecture) | Oui | Oui | Non | Non |
| Paramètres de l’organisation (modification) | Oui | Non | Non | Non |
| Véhicules (consultation) | Oui | Oui | Oui | Oui |
| Véhicules/catégories (création, modification, suppression) | Oui | Oui | Non | Non |
| Historique véhicule | Oui | Oui | Non | Non |
| Conducteurs (consultation/gestion) | Oui | Oui | Non | Non |
| Réservations (créer une demande) | Oui | Oui | Oui | Non |
| Réservations (consulter) | Toutes | Toutes | Les siennes (+ missions liées si conducteur associé) | Missions attribuées / accès lié |
| Réservations (modifier/supprimer selon règles) | Oui (selon statut/règles) | Oui (selon statut/règles) | Ses demandes (selon statut/règles) | Non |
| Réservations (valider, refuser, démarrer, terminer) | Oui | Oui | Non | Non |
| Réservations (annuler) | Oui (selon règles) | Oui (selon règles) | Ses réservations (selon règles) | Non |
| Entretiens (consultation/gestion) | Oui | Oui | Non | Non |
| Factures (liste/consultation) | Toutes | Toutes | Les siennes | Non |
| Factures (création/modification) | Oui | Oui | Non | Non |
| Paiements (enregistrer) | Oui | Oui | Non | Non |
| Paiements/Reçus (consultation) | Oui | Oui | Les siens | Non |
| Paiement (suppression/correction) | Oui | Non | Non | Non |
| Contrats (générer) | Oui | Oui | Non | Non |
| Contrats (consulter) | Oui | Oui | Les siens | Contrat de ses missions attribuées |
| Contrats (signer) | Oui | Oui | Non | Non |
| Tableau de bord | Vue flotte | Vue flotte | Vue personnelle | Vue personnelle |
| IA (insights, recommandations, assistant) | Oui | Oui | Oui | Oui (selon accès aux données) |
| Base de connaissances RAG (consulter documents) | Oui | Oui | Oui (authentifié) | Oui (authentifié) |
| Base de connaissances RAG (importer/supprimer) | Oui | Oui | Non | Non |

## 3. Règles d’accès importantes

- **Confidentialité des réservations** : un utilisateur non personnel ne voit que ses propres réservations (et un conducteur peut accéder aux missions qui lui sont attribuées). Une ressource non autorisée renvoie généralement une erreur “introuvable” pour éviter la fuite d’information.
- **Conducteurs** : la liste et la gestion des conducteurs sont réservées au personnel (admin/manager).
- **Facturation** : accessible au personnel et aux utilisateurs pour leurs propres documents ; le conducteur n’a pas accès au module facturation (sauf contrat de mission).
- **Actions sensibles** : validation/refus/départ/retour, création/édition de factures et encaissements, génération/signature de contrat, gestion des utilisateurs et suppression de paiement sont réservées aux rôles habilités.

## 4. Comptes désactivés

Un compte désactivé (`active = false`) ne peut plus accéder aux endpoints protégés : l’authentification est revalidée à partir de la base à chaque requête. Une suppression de compte n’est pas possible pour son propre compte (admin), et un admin ne peut pas retirer ses propres droits ni se désactiver.
