---
title: "Intelligence artificielle et aide à la décision"
type: "ai_features"
language: "fr"
project: "gestion-location-voiture"
---

# Intelligence artificielle — Parc Auto

## 1. Vue d’ensemble

La plateforme intègre des fonctionnalités d’aide intelligente **sans API IA externe** :
- **Insights intelligents** (analyse opérationnelle en temps réel)
- **Recommandation de véhicules** (aide au choix sur un créneau)
- **Assistant IA avec RAG local** (réponses métier + réponses fondées sur les documents importés)

## 2. Insights intelligents

- **Endpoint** : `GET /api/ai/insights`
- **But** : analyser les données accessibles selon le rôle et produire des insights actionnables (actions, risques, optimisation, finance, état stable), avec recommandations.
- **Exemples** : demandes en attente, tension de disponibilité à venir, véhicules sous/sur-utilisés, échéances assurance/CT/permis/entretien, factures et soldes à encaisser.
- **Affichage** : panneau “Insights intelligents” sur le tableau de bord.

## 3. Recommandation de véhicules

- **Endpoint** : `GET /api/ai/recommend-vehicles?start_at=...&end_at=...&passengers=...&destination=...&purpose=...`
- **But** : proposer les véhicules **disponibles** les mieux adaptés à une période et un besoin.
- **Critères (scoring)** : capacité (places), disponibilité, adéquation au besoin, coût/tarif, équilibrage d’utilisation de la flotte, et autres heuristiques selon les données.
- **Résultat** : liste classée avec score et raisons.
- **Affichage** : bloc “Recommandations IA” dans le formulaire de nouvelle réservation (sélection en un clic possible).

## 4. Assistant IA (RAG local)

- **Endpoint** : `POST /api/ai/assistant` (body `{ "message": "..." }`)
- **Capacités** :
  - réponses aux questions fréquentes/métier sur les réservations, véhicules/disponibilité (créneau type), factures/solde, alertes, état de flotte, aide à la création de réservation (selon rôle et données accessibles) ;
  - **RAG local** : recherche dans les documents importés (base de connaissances), extraction des passages pertinents et génération d’une réponse ancrée avec **sources**.
- **Sans API externe** : le traitement (extraction, découpage, recherche/scoring, composition de réponse) est effectué localement dans l’application.
- **Limites** : la qualité dépend des documents indexés et des données disponibles ; l’assistant ne doit pas inventer de faits, statuts ou disponibilités réelles non vérifiables.

## 5. Base de connaissances (documents RAG)

- **Page** : Base IA (RAG) `/knowledge` (personnel admin/manager).
- **Endpoints** :
  - `GET /api/ai/documents` : liste des documents
  - `POST /api/ai/documents` : import/indexation (multipart, champ `file`, `title` optionnel) — personnel
  - `DELETE /api/ai/documents/:id` : suppression — personnel
- **Formats supportés** : TXT, MD, CSV, JSON, PDF (et textes lisibles selon extraction). Taille maximale limitée (ex. 8 Mo).
- **Traitement** : extraction du texte, nettoyage, découpage en segments (chunks), stockage en base MongoDB, puis retrieval par pertinence lexicale lors des questions.

## 6. Bonnes pratiques

- Importer des documents utiles et à jour (procédures, règles internes, FAQ). Réimporter après mise à jour importante.
- Ne pas importer de mots de passe, jetons, secrets ou données sensibles inutiles.
- En cas de réponse incertaine ou absente des sources, vérifier dans l’application (écrans dédiés) ou auprès du responsable habilité.
