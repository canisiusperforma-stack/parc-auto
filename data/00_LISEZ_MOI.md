---
title: "Base documentaire RAG — Parc Auto (plateforme de gestion et réservation de parc automobile)"
type: "guide"
language: "fr"
version: "2.0"
project: "gestion-location-voiture"
---

# Base documentaire RAG — Parc Auto

## 1. Objet

Cette base documentaire décrit le fonctionnement réel de la plateforme **Parc Auto** (gestion et réservation de parc automobile). Elle est destinée à être utilisée par l’assistant IA (RAG local) pour répondre aux questions des utilisateurs à partir de documents importés et de la documentation du projet.

## 2. Contenu et périmètre

La documentation couvre :
- la présentation de la plateforme et ses modules ;
- les acteurs, rôles et droits d’accès ;
- la gestion des véhicules, catégories, conducteurs et entretiens ;
- le workflow des réservations (demande, validation, départ, retour, refus, annulation) ;
- les règles métier (disponibilité, chevauchements, statuts, contrôles) ;
- la facturation, les paiements/reçus et les contrats de mise à disposition ;
- le tableau de bord, les alertes et les indicateurs ;
- les fonctionnalités IA (insights, recommandation de véhicules, assistant RAG, base de connaissances) ;
- le modèle de données (entités), la sécurité, la FAQ, les scénarios de test et l’architecture technique.

## 3. Fichiers

| Fichier | Contenu |
|---|---|
| `00_LISEZ_MOI.md` | Présentation de la base documentaire |
| `01_PRESENTATION_PLATEFORME.md` | Contexte, objectifs, modules et stack |
| `02_ACTEURS_ROLES_DROITS.md` | Rôles, permissions et accès |
| `03_GESTION_VEHICULES.md` | Véhicules, catégories et statuts |
| `04_RESERVATIONS_WORKFLOWS.md` | Réservations, affectations et cycle de vie |
| `05_REGLES_METIER.md` | Règles de gestion et contraintes |
| `06_MAINTENANCE_CARBURANT_DEPENSES.md` | Entretiens, kilométrage et coûts (état actuel) |
| `07_TABLEAU_DE_BORD_RAPPORTS.md` | Tableau de bord, alertes et indicateurs |
| `08_INTELLIGENCE_ARTIFICIELLE.md` | IA, assistant RAG et base de connaissances |
| `09_DONNEES_ENTITES_GLOSSAIRE.md` | Entités, champs et glossaire |
| `10_SECURITE_CONFIDENTIALITE.md` | Sécurité, confidentialité et audit |
| `11_FAQ_UTILISATEURS.md` | Questions fréquentes |
| `12_GUIDE_ASSISTANT_RAG.md` | Comportement attendu de l’assistant |
| `13_SCENARIOS_TESTS.md` | Scénarios fonctionnels et tests |
| `14_ARCHITECTURE_TECHNIQUE.md` | Architecture, API et déploiement |

## 4. Recommandations d’utilisation avec le RAG

- Importer ces fichiers dans **Base IA (RAG)** (`/knowledge`, personnel admin/gestionnaire) pour que l’assistant réponde à partir de la documentation.
- Lors d’une évolution fonctionnelle, mettre à jour les documents correspondants puis réimporter/réindexer la base.
- Ne pas importer de secrets (mots de passe, JWT, clés) ni de données personnelles inutiles.
- En cas de contradiction, la source de vérité opérationnelle reste l’application (API/base de données) et le code. L’assistant doit signaler les informations non confirmées.
