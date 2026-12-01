---
title: "Scénarios fonctionnels et cas de test"
type: "test_scenarios"
language: "fr"
project: "gestion-location-voiture"
---

# Scénarios fonctionnels et cas de test — Parc Auto

Ces scénarios reflètent les comportements attendus de la plateforme (et sont couverts en grande partie par les tests d’intégration backend sur MongoDB).

## 1. Authentification et accès

- **AUTH-01 Connexion valide** : identifiants corrects → jeton et utilisateur retournés.
- **AUTH-02 Connexion invalide** : mauvais mot de passe ou email inconnu → refus (message générique, sans fuite d’existence).
- **AUTH-03 Routes protégées** : sans jeton → 401 ; jeton invalide → 401.
- **AUTH-04 Droits par rôle** : action non autorisée → 403 (ex. utilisateur créant un véhicule, non-admin listant les utilisateurs/conducteurs).
- **AUTH-05 Compte désactivé** : accès refusé immédiatement même avec un jeton précédemment obtenu.

## 2. Validation des données

- **VAL-01 Champs requis** : création véhicule sans immatriculation → 400.
- **VAL-02 Types/valeurs invalides** : données incohérentes (ex. année invalide) → 400.
- **VAL-03 Unicité** : doublon (ex. immatriculation) → 409.
- **VAL-04 Champs vides/valeurs par défaut** : certaines colonnes non nulles reçoivent des valeurs par défaut cohérentes sans erreur serveur.

## 3. Réservations (workflow)

- **RES-01 Période invalide** : dates inversées ou départ dans le passé → 400.
- **RES-02 Workflow complet** : `pending` → `validated` → `in_progress` → `completed` avec relevés kilométriques et mise à jour des statuts véhicule/conducteur.
- **RES-03 Permissions** : un utilisateur ne peut pas valider lui-même sa demande.
- **RES-04 Validation impossible** : validation sans véhicule affectable → refus.
- **RES-05 Refus** : motif obligatoire ; passage en `rejected`.
- **RES-06 Annulation** : libère le créneau ; statut `cancelled` selon règles.

## 4. Disponibilité et conflits

- **DISP-01 Chevauchement** : deux réservations bloquantes sur périodes qui se recoupent pour le même véhicule → conflit (409).
- **DISP-02 Bornes contiguës** : fin = début suivant → autorisé.
- **DISP-03 Recherche de disponibilité** : `/vehicles/available` reflète les conflits et exclusions.
- **DISP-04 Concurrence** : validations simultanées du même véhicule sur période conflictuelle → une seule réussite.
- **DISP-05 Maintenance/hors service** : véhicule non réservable.
- **DISP-06 Conducteur** : indisponible en cas de chevauchement ou permis expiré avant fin de mission.

## 5. Confidentialité

- **SEC-RES-01** : un utilisateur ne peut pas consulter/annuler les réservations d’un autre (accès masqué/refusé).
- **SEC-RES-02** : le personnel peut consulter l’ensemble des réservations.

## 6. Tableau de bord

- **DASH-01 Personnel** : vue flotte avec compteurs, prochaines réservations et alertes.
- **DASH-02 Utilisateur** : vue personnelle (pas d’alertes flotte globales).

## 7. Facturation, paiements, reçus et contrats

- **BILL-01 Contrat** : généré à la validation, consultable selon droits, non dupliqué (idempotence), génération refusée si réservation non éligible.
- **BILL-02 Signature contrat** : réservée au personnel, une seule fois.
- **BILL-03 Facture** : créée pour réservation éligible, montant cohérent (jours × tarif − remise), une seule facture par réservation, accès restreint au demandeur/personnel.
- **BILL-04 Paiements** : montants valides, paiements partiels, refus de dépassement du solde, reçus numérotés uniques, solde après paiement correct.
- **BILL-05 Concurrence paiements** : pas de dépassement de solde et numéros de reçus distincts.
- **BILL-06 Ajustement facture** : remise/modification contrôlée par rapport aux paiements déjà reçus.
- **BILL-07 Suppression paiement** : admin uniquement, recalcul du statut/solde.
- **BILL-08 Annulation réservation** : facture sans paiement annulée ; facture avec paiements conservée selon règle.
- **BILL-09 Numérotation** : séquences de documents continues et sans doublon.

## 8. Paramètres

- **SET-01** : lecture réservée au personnel, modification réservée à l’admin, validation des champs (ex. email), répercussion sur les documents.

## 9. IA et RAG

- **AI-01 Insights** : `GET /api/ai/insights` retourne des insights adaptés au rôle et aux données.
- **AI-02 Recommandations** : `GET /api/ai/recommend-vehicles` retourne des véhicules disponibles classés pour un créneau valide.
- **AI-03 Assistant** : `POST /api/ai/assistant` répond aux questions métier et, si pertinent, s’appuie sur les documents importés (RAG local) avec sources.
- **AI-04 Base de connaissances** : import/liste/suppression des documents via `/api/ai/documents` (droits personnel pour écriture), indexation et retrieval fonctionnels.
