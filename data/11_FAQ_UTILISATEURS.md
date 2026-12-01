---
title: "Foire aux questions"
type: "faq"
language: "fr"
project: "gestion-location-voiture"
---

# Foire aux questions — Parc Auto

## Comptes et accès

### Comment me connecter ?
Utilisez votre email et votre mot de passe sur la page de connexion. Si vos identifiants sont incorrects ou si votre compte est désactivé, l’accès est refusé.

### J’ai oublié mon mot de passe, que faire ?
Contactez un administrateur pour réinitialiser votre accès. Ne partagez jamais votre mot de passe.

### Pourquoi je ne vois pas certains menus ou données ?
L’affichage dépend de votre rôle (admin, gestionnaire, utilisateur, conducteur) et des permissions appliquées par l’API. Certaines données sont limitées à vos propres réservations/documents.

## Réservations

### Comment créer une réservation ?
Allez dans **Réservations** puis créez une nouvelle demande : renseignez dates de début/fin, destination, motif, nombre de passagers et, si souhaité, un véhicule. Le système peut proposer les véhicules disponibles et des recommandations IA.

### Ma demande est-elle confirmée immédiatement ?
Non. Une demande créée est en statut `pending` jusqu’à validation ou refus par le personnel.

### Quels sont les statuts possibles ?
`pending` (en attente), `validated` (validée), `in_progress` (en cours), `completed` (terminée), `rejected` (refusée), `cancelled` (annulée).

### Pourquoi une demande est refusée ou impossible ?
Causes fréquentes : véhicule/conducteur indisponible, chevauchement de période, véhicule en maintenance/hors service, capacité insuffisante, dates invalides, ou décision du gestionnaire (motif indiqué en cas de refus).

### Puis-je modifier ou annuler ma demande ?
- Une demande `pending` peut généralement être modifiée ou supprimée par son auteur (ou le personnel) selon les règles.
- Une réservation `validated` ou `pending` peut être annulée selon les droits ; une mission `in_progress` ne peut pas être supprimée.

### Comment se fait le départ et le retour ?
Le personnel démarre la mission (passage en `in_progress`, relevé du kilométrage de départ) puis la termine (passage en `completed`, relevé du kilométrage de retour). Le kilométrage de retour doit être cohérent avec le départ.

## Véhicules et conducteurs

### Comment voir les véhicules disponibles ?
Utilisez la consultation des véhicules et/ou le formulaire de réservation : les véhicules proposés tiennent compte de la période, des conflits et des contraintes (statut, places).

### Que signifie le statut “Réservé” ?
Un véhicule disponible peut être affiché comme réservé lorsqu’une réservation validée couvre la période en cours (statut calculé).

### Qui gère les conducteurs ?
La consultation et la gestion des conducteurs sont réservées au personnel (admin/gestionnaire).

## Facturation, reçus et contrats

### Quand une facture est-elle créée ?
Le personnel peut créer une facture pour une réservation validée/en cours/terminée. Le montant est basé sur la durée facturable, le tarif journalier du véhicule et une éventuelle remise.

### Puis-je payer en plusieurs fois ?
Oui, les paiements partiels sont possibles (selon solde restant). Un reçu est généré pour chaque paiement.

### Où trouver mon contrat ?
Le contrat est généré automatiquement à la validation d’une réservation. Le demandeur peut consulter ses contrats ; le conducteur affecté peut consulter le contrat de ses missions.

### Qui peut modifier les paramètres de facturation/organisation ?
La consultation des paramètres est réservée au personnel ; la modification est réservée à l’administrateur.

## Tableau de bord et alertes

### Que montre le tableau de bord ?
Une synthèse adaptée à votre rôle : compteurs de véhicules/réservations, prochaines réservations, alertes (échéances) pour le personnel, et informations personnelles pour les autres rôles, ainsi que des insights IA.

### Quelles alertes sont suivies ?
Selon les données renseignées : assurance/contrôle technique des véhicules, permis conducteur, entretiens à prévoir, etc.

## Assistant IA et RAG

### À quoi sert l’assistant IA ?
Il aide sur les questions courantes (réservations, disponibilité, factures, alertes, procédures) et peut répondre à partir des documents importés dans la base de connaissances (RAG local).

### Pourquoi l’assistant ne trouve pas de réponse dans mes documents ?
Vérifiez que les documents ont bien été importés/indexés dans **Base IA (RAG)** (personnel), que leur contenu est extractible (texte/PDF lisible) et que la question correspond au contenu. Réimportez après mise à jour.

### L’assistant utilise-t-il une API IA externe ?
Non, les fonctionnalités IA/RAG de la plateforme fonctionnent localement (sans API IA externe).

### L’assistant peut-il effectuer des actions à ma place ?
Non. Il fournit des informations, recommandations et procédures ; les actions (valider, créer une facture, etc.) doivent être réalisées via l’interface par un utilisateur autorisé.
