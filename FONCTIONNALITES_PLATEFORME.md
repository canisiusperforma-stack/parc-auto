# Fonctionnalités de la plateforme — Gestion de parc automobile (ParcAuto)

Ce document décrit l’ensemble des fonctionnalités actuellement disponibles dans la plateforme, leur fonctionnement, les règles métier appliquées, les rôles/permissions, ainsi que les automatisations et composants IA intégrés.

---

## 1. Vue d’ensemble

**ParcAuto** est une application web de gestion et de réservation de parc automobile comprenant :
- Un **site vitrine public** (page d’accueil) pour consulter les services.
- Un **espace applicatif sécurisé** (après connexion) pour gérer les véhicules, conducteurs, réservations, entretiens, facturation, documents, utilisateurs, paramètres, notifications et outils d’aide à la décision (IA/analytiques).

**Stack technique (indicatif)** : Frontend React + Vite, Backend Node.js/Express, base MongoDB (Mongoose), authentification JWT, génération/envoi d’emails via Nodemailer, graphiques via Recharts.

**Formats/locale** : interface et messages en français, dates/heures et montants affichés au format local (ex. Ariary « Ar » pour la facturation).

---

## 2. Accès, rôles et sécurité

### 2.1 Rôles utilisateurs
La plateforme gère plusieurs rôles (avec restrictions d’accès côté interface et, surtout, côté API) :
- **Administrateur (`admin`)** : accès complet, gestion des utilisateurs et des paramètres de l’organisation, suppression de paiements, etc.
- **Gestionnaire (`manager`)** : gestion opérationnelle (véhicules, conducteurs, réservations, entretiens, facturation/documents, base IA/RAG, analytiques, rappels), sans administration système complète.
- **Utilisateur (`user`)** : accès à ses propres demandes/réservations et informations/facturation associées selon les règles ; peut créer des réservations.
- **Conducteur (`driver`)** : profil/contexte conducteur et consultation des éléments liés à ses missions (ex. contrat de mission affectée) selon les règles en vigueur.

> Les contrôles d’interface sont un confort ; l’**API fait autorité** pour les autorisations.

### 2.2 Authentification et session
- **Connexion** (`POST /api/auth/login`, page `/login`) : email + mot de passe. Retourne un jeton JWT et les informations utilisateur.
  - Refus si identifiants invalides.
  - Refus si **compte non vérifié** (message dédié invitant à saisir le code reçu par email) avec redirection côté interface vers la vérification.
  - Refus si **compte désactivé**.
- **Jeton/session** : stocké côté client et envoyé en `Authorization: Bearer <token>` ; expiration/invalidation gérée (déconnexion/expiration côté client).
- **Déconnexion** (`POST /api/auth/logout`).
- **Profil courant** (`GET /api/auth/me`), **mise à jour profil** (`PUT /api/auth/me`), **changement de mot de passe** (`PUT /api/auth/password`).
- **Protection des routes** : les routes applicatives `/app/**` exigent une session valide (utilisateur authentifié, actif et vérifié). Les routes sensibles sont restreintes par rôle.

### 2.3 Création de compte, vérification email et validation
Fonctionnement de l’inscription publique (auto-inscription) :
1. **Inscription** (`POST /api/auth/register`, page `/register`) : l’utilisateur renseigne prénom, nom, email, téléphone (optionnel) et mot de passe.
   - Le compte est créé avec le rôle par défaut **`user`**, en état **non vérifié et non actif**.
   - Un **code de vérification à 6 chiffres** est généré, valable **15 minutes**, et envoyé par email.
   - Si une inscription non vérifiée existe déjà pour le même email, les informations sont mises à jour et un **nouveau code** est renvoyé.
   - Limitation de débit (rate limiting) pour prévenir les abus.
2. **Vérification** (`POST /api/auth/verify-email`, page `/verify-email`) : saisie de l’email + code à 6 chiffres.
   - Si le code est correct et non expiré, le compte devient **vérifié et actif** (compte validé) ; le code est invalidé.
   - La vérification réussie **connecte automatiquement** l’utilisateur (retour d’un jeton + profil).
   - Gestion des erreurs : code incorrect, code expiré, compte déjà vérifié, etc.
3. **Renvoi du code** (`POST /api/auth/resend-verification`) : génération/envoi d’un nouveau code (avec réponse neutre si le compte n’existe pas, pour limiter l’énumération).
4. **Après validation** : l’utilisateur peut se connecter et accéder à l’espace client. Un **administrateur peut ensuite affecter/modifier son rôle** depuis la gestion des utilisateurs.

### 2.4 Gestion des comptes par l’administrateur
- Création, consultation, modification et suppression d’utilisateurs (`/api/users`, réservé admin, écran `/app/users`).
- Attribution/changement de **rôle** (admin/manager/user/driver) et gestion du statut **actif/désactivé**.
- Visualisation de l’état de **vérification email** (vérifié / non vérifié) et des informations de base.
- Les comptes créés directement par un administrateur sont créés **vérifiés et actifs**.
- Protections : un utilisateur ne peut pas retirer ses propres droits admin ni désactiver/supprimer son propre compte via les opérations interdites prévues.

---

## 3. Site public (vitrine)

- **Page d’accueil** (`/`, `frontend/src/pages/Landing/Landing.jsx`) : site vitrine de type présentation de services.
  - Présentation de l’offre : location de véhicules, mise à disposition avec chauffeur, réservation en ligne, facturation & contrats, flotte entretenue/sécurisée, pilotage intelligent (IA).
  - Sections : en-tête/navigation, hero (proposition de valeur + CTA), services, fonctionnement en étapes, avantages, contact, pied de page.
  - Accès rapides vers **connexion** (`/login`) et **création de compte** (`/register`) ; si l’utilisateur est déjà connecté, redirection vers l’espace applicatif (`/app`).
  - Design responsive, compatible thème clair/sombre.

---

## 4. Espace applicatif — modules fonctionnels

### 4.1 Tableau de bord
- **Page** : `/app` (`Dashboard`).
- **Fonctions** : vue de synthèse de l’activité (indicateurs/statuts, raccourcis d’action, réservations récentes/à traiter selon profil, etc.).
- **Widgets & graphiques** : cartes/KPI et visualisations (via Recharts, `frontend/src/components/Charts.jsx`) intégrés au tableau de bord et/ou au panneau opérationnel (ex. évolution revenus/réservations, répartition/état de la flotte, utilisation).
- **Panneau opérationnel avancé** (`AdvancedOps`) : KPIs/analytiques enrichis et actions (ex. déclenchement des rappels intelligents) selon les droits.

### 4.2 Véhicules et catégories
- **Véhicules** (`/app/vehicles`, `/app/vehicles/:id`, API `/api/vehicles`) :
  - Liste/consultation, création, modification, suppression (selon rôle, personnel).
  - Fiche détail véhicule (informations, historique/données associées selon accès).
  - Consultation des véhicules disponibles (`/api/vehicles/available`) selon critères/période pour la réservation.
  - **États gérés** (ex. disponible, réservé, en mission, en maintenance, hors service) avec règles de cohérence.
- **Catégories de véhicules** (`/api/categories`, gestion via l’interface véhicules) : création, modification, suppression, association aux véhicules.
- **Règles métier (cohérence & intégrité)** :
  - Empêche les changements manuels de statut incohérents avec des missions/réservations actives (pas de forçage indû en mission/réservé).
  - Mise en maintenance bloquée si des réservations validées/en cours l’interdisent.
  - Suppression bloquée lorsqu’elle casserait l’historique ou des références (réservations, documents, facturation, etc. liés).

### 4.3 Conducteurs
- **Module** (`/app/drivers`, API `/api/drivers`, accès personnel/gestionnaire-admin).
- Fonctions : liste/consultation, création, modification, suppression (avec protections d’intégrité), consultation des disponibilités et des missions d’un conducteur.
- Suivi d’informations clés (ex. permis/catégorie, échéances, statut de disponibilité).
- **Règles métier** : cohérence des statuts conducteur avec les missions/réservations actives ; blocage des suppressions rompant l’historique/références.

### 4.4 Réservations (cycle de vie complet)
- **Module** (`/app/reservations`, API `/api/reservations`).
- **Création** : demande de réservation (dates/période, destination/motif, passagers, véhicule, demande de conducteur selon cas) par les profils autorisés, avec contrôles de disponibilité/règles métier.
- **Consultation & mise à jour** : selon droits (propriétaire de la demande, personnel, conducteur affecté pour certains éléments).
- **Workflow / statuts** (selon règles implémentées) : en attente, validée, refusée, annulée, en cours, terminée.
  - **Validation** (personnel) : confirmation de la réservation, affectations/contrôles associés.
  - **Refus** (personnel) : refus avec motif.
  - **Annulation** : selon droits/état.
  - **Démarrage** de mission : contrôles renforcés avant départ (cohérence véhicule/conducteur, état, etc.).
  - **Clôture/fin** de mission : finalisation (ex. relevés/km selon flux) et mise à jour des états.
- **Documents liés** : accès au **contrat** de mise à disposition associé à la réservation (génération/consultation/signature selon droits et état).
- **Règles métier & intégrité** :
  - Vérification de disponibilité véhicule/conducteur sur la période.
  - Cohérence des statuts et transitions ; interdiction d’opérations invalides.
  - Suppression de réservation bloquée si des références critiques existent (ex. facture/contrat ou historique requis).
- **Déclencheurs automatiques** : événements du cycle de réservation déclenchent notifications/emails et, selon configuration, la génération de facture à la validation (voir sections Automatisation et Facturation).

### 4.5 Entretiens / maintenance
- **Module** (`/app/maintenance`, API `/api/maintenance`, accès personnel).
- Fonctions : enregistrement, consultation, modification et suppression d’interventions d’entretien (type, date, kilométrage, coût, garage, prochaines échéances date/km, véhicule concerné, etc.).
- **Alertes/échéances** : calcul des entretiens à prévoir/alertes basé sur le **dernier entretien par véhicule et par type** (logique de cohérence corrigée).
- **Règle de cohérence** : passage/mise en maintenance d’un véhicule contrôlé (bloqué si incompatible avec des réservations validées/en cours).

### 4.6 Facturation, paiements et reçus
- **Module** (`/app/invoices`, vues facture/reçu, API facturation ; accès selon rôle : personnel complet, utilisateur pour ses propres éléments selon règles).
- **Factures** : création (notamment rattachée à une réservation), consultation, mise à jour (personnel), suivi des statuts (ex. impayée, partiellement payée, payée, annulée).
- **Paiement côté client (soumission avec validation admin)** :
  - Le client (propriétaire de la facture) clique sur **« Payer »**, saisit uniquement son **numéro de transaction/référence** et envoie le paiement.
  - Le paiement est enregistré pour le **solde restant** de la facture avec le statut **« En attente de validation »** (il n’impacte pas le montant payé/statut de la facture tant qu’il n’est pas validé) ; un seul paiement en attente par facture à la fois.
  - L’administrateur **valide** (génération du reçu, prise en compte dans le montant payé/solde et statut de facture) ou **rejette** le paiement.
  - **Emails/notifications automatiques** : confirmation d’envoi au client et notification aux admins à la soumission ; notification + email de reçu/validation au client lors de la validation ; notification + email au client en cas de rejet.
- **Paiements enregistrés par le personnel** : enregistrement direct (validé) par le personnel (montant, mode, référence, date), génération/consultation de **reçus** ; suppression de paiement restreinte (admin).
- **Automatisation** : **génération automatique de facture à la validation d’une réservation** (activée par défaut, configurable via `AUTO_INVOICE_ON_VALIDATE`, idempotente : ne duplique pas une facture existante).
- **Notifications/emails** : émission de facture et événements de paiement (soumis, validé/reçu, rejeté) déclenchent des notifications et emails (détails montant, référence, statut/solde, reçu).

### 4.7 Contrats de mise à disposition
- **Accès/gestion** : contrat associé à une réservation (`/api/reservations/:id/contract`, `/api/contracts/:id/sign`, vue `/app/contracts/:reservationId`).
- Fonctions : création/génération (personnel), consultation (demandeur/personnel et conducteur affecté selon règles), **signature**/validation du contrat (personnel).
- Contenu alimenté par les données de réservation/véhicule/conducteur et les informations d’organisation (paramètres) pour produire un document exploitable.

### 4.8 Utilisateurs (administration)
- **Module** (`/app/users`, admin) : gestion des comptes (création, édition, suppression avec garde-fous), rôles, activation/désactivation, suivi de la vérification email.
- Permet notamment d’**attribuer le rôle** d’un utilisateur après création/validation de son compte.

### 4.9 Paramètres de l’organisation
- **Module** (`/app/settings`, API `/api/settings`, lecture personnel / modification admin).
- Gestion des informations d’organisation (nom, adresse, contacts, identifiants fiscaux/administratifs, etc.) utilisées notamment dans les documents (contrats, factures, reçus, communications).

### 4.10 Profil utilisateur
- **Module** (`/app/profile`) : consultation/mise à jour des informations personnelles et changement de mot de passe.

### 4.11 Base de connaissances IA (RAG)
- **Module** (`/app/knowledge`, API `/api/ai/documents`, accès personnel/gestionnaire-admin).
- Fonctions : téléversement/ajout de documents, liste, suppression.
- Usage : alimentation d’une base documentaire locale utilisée par l’assistant IA (recherche/complément de réponse de type RAG local) pour répondre à partir des contenus internes fournis.

---

## 5. Intelligence artificielle et aide à la décision

Les fonctionnalités IA sont implémentées de manière **locale/heuristique** (sans API IA externe), à partir des données de la plateforme (réservations, kilométrage, entretiens, échéances, facturation, états).

- **Insights / recommandations** (`GET /api/ai/insights`) : synthèse intelligente et alertes/recommandations opérationnelles.
- **Recommandation de véhicules** (`GET /api/ai/recommend-vehicles`) : suggestion de véhicules adaptés (disponibilité/critères) en tenant compte, entre autres, du score de santé.
- **Assistant IA** (`POST /api/ai/assistant`) : réponses d’assistance contextuelles (statistiques, santé, prévisions, informations métier) avec appui **RAG** sur la base de connaissances lorsque pertinent.
- **Santé de flotte** (`GET /api/ai/fleet-health`, personnel) : score/indicateurs de santé des véhicules (échéances, maintenance, usage, etc.) pour prioriser les actions.
- **Prévisions** (`GET /api/ai/forecast`, personnel) : estimations/prévisions (ex. demande/activité) à partir de l’historique.
- **Intégration UI** : affichage des indicateurs, recommandations et outils d’assistance dans le tableau de bord/panneaux dédiés.

---

## 6. Notifications, automatisations et communications

### 6.1 Notifications in-app
- **Fonctions** : centre de notifications pour les utilisateurs (liste, marquer comme lue, tout marquer comme lu ; API `/api/notifications`).
- **Déclenchement** : événements clés du cycle métier (création/validation/refus/annulation/démarrage/fin de réservation, facturation, paiements, alertes/rappels) génèrent des notifications ciblées (demandeur et/ou personnel selon le cas).

### 6.2 Emails (automatisation des communications)
- **Service** (`backend/services/email.js`, `nodemailer`) : envoi d’emails transactionnels/informatifs.
  - **SMTP configuré** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, etc.) : envoi réel.
  - **SMTP non configuré** : **simulation** (les emails sont tracés en log) pour ne pas bloquer le fonctionnement en développement/test.
   - **Outbox local** : les emails simulés ou refusés par le fournisseur (ex. quota Gmail dépassé) sont conservés dans `backend/uploads/email-outbox.jsonl` et consultables via `GET /api/emails/outbox` (bouton « Emails » du panneau analytique). Le script `npm run smtp:test` permet de basculer sur un SMTP de test gratuit (Ethereal) pour une démonstration sans quota.
- **Cas couverts** (selon les événements) : code de vérification de compte, confirmations/évolutions de réservation (création, validation, refus, annulation, départ, fin), émission de facture, réception/enregistrement de paiement (reçu, solde), etc. Les erreurs d’envoi sont traitées de manière **non bloquante** pour les opérations métier.

### 6.3 Automatisations métier
- **Auto-facture à la validation** : génération automatique et idempotente de la facture lors de la validation d’une réservation (configurable via `AUTO_INVOICE_ON_VALIDATE`, activée par défaut).
- **Orchestration d’événements** (`backend/services/automation.js`) : à chaque étape importante, déclenche les actions associées (création de documents si prévu, notifications in-app, emails).

### 6.4 Rappels intelligents et analytiques avancées
- **Rappels intelligents/proactifs** (`POST /api/automation/run-reminders`, personnel) : analyse et détection d’éléments nécessitant attention (échéances, entretiens, situations à risque, etc.), avec **déduplication** pour éviter les répétitions, et génération d’alertes/notifications.
- **Analytiques avancées** (`GET /api/analytics/overview`, personnel) : agrégats/KPI opérationnels et financiers exploités dans les vues de pilotage (dashboard/ops).
- Déclenchement prévu via API/UI (scan à la demande) plutôt que par un ordonnanceur externe imposé.

---

## 7. Règles métier transverses et intégrité des données

- **Disponibilité** : vérification de la disponibilité des véhicules (et conducteurs le cas échéant) sur les périodes demandées avant création/validation/démarrage selon le contexte.
- **Cohérence des statuts** : synchronisation maîtrisée des états véhicule/conducteur/réservation ; interdiction des transitions ou modifications manuelles incohérentes avec des missions/réservations actives.
- **Démarrage sécurisé** : contrôles renforcés au démarrage de mission (ressources affectées, états compatibles, prérequis).
- **Intégrité & suppressions protégées** : blocage des suppressions qui compromettraient l’historique ou les références (réservations liées, factures, contrats, paiements, etc.).
- **Maintenance & planification** : impossibilité de mettre un véhicule en maintenance en conflit avec des réservations validées/en cours ; alertes d’entretien basées sur le dernier entretien pertinent (par véhicule/type).
- **Traçabilité** : enregistrement des informations et événements métier (dates, statuts, acteurs/décisions selon les cas) et génération de documents (contrats, factures, reçus).

---

## 8. Interface utilisateur et expérience

- **Navigation** : séparation claire entre site public (`/`, `/login`, `/register`, `/verify-email`) et espace applicatif (`/app/**`) avec mise en page dédiée (barre latérale/navigation applicative).
- **Thème** : support clair/sombre.
- **Composants UI** : tableaux/listes, formulaires, modales, badges d’état, alertes/messages, indicateurs.
- **Modales** : affichage corrigé pour les formulaires longs — défilement **interne** au corps de la modale avec hauteur limitée au viewport (l’overlay ne défile pas), évitant la fermeture/disparition lors du défilement.
- **Graphiques** : visualisations intégrées (Recharts) pour les indicateurs clés.
- **Responsive** : pages principales (dont landing et vues applicatives) adaptées aux différentes tailles d’écran.

---

## 9. Configuration et exploitation (référence)

- **Variables d’environnement** (backend, ex. `backend/.env`) :
  - Serveur/BD/JWT/CORS : `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`.
  - Email : `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (sans SMTP, emails simulés en log).
  - Automatisation : `AUTO_INVOICE_ON_VALIDATE` (génération auto de facture à la validation, `true` par défaut).
- **Données initiales** : script de seed (`backend/utils/seed.js`) pour rôles/comptes et données de démonstration (comptes seedés vérifiés/actifs).
- **Journalisation** : logs applicatifs (notamment simulation/envoi email et erreurs d’automatisation non bloquantes) pour le suivi en environnement de dev/test.

---

## 10. Synthèse des modules (parcours)

| Domaine | Exemples de capacités | Accès typique |
|---|---|---|
| Site public | Présentation des services, CTA inscription/connexion | Public |
| Authentification | Inscription, code email 6 chiffres, vérification/activation, connexion, profil, mot de passe | Public / Authentifié |
| Administration | Gestion utilisateurs, attribution des rôles, activation, paramètres organisation | Admin (et partiel manager) |
| Flotte | Véhicules, catégories, statuts, disponibilité, santé/alertes | Personnel + consultation selon droits |
| Conducteurs | Fiches, disponibilité, missions, conformité permis | Personnel |
| Réservations | Demande → validation/refus → départ → fin, contrôles et documents | Selon rôle/propriété |
| Entretiens | Suivi interventions et échéances, alertes cohérentes | Personnel |
| Facturation | Factures, paiements (soumission client + validation admin), reçus, auto-facture à validation | Personnel / demandeur (selon règles) |
| Contrats | Génération, consultation, signature | Selon rôle/mission |
| IA & RAG | Assistant, insights, santé flotte, prévisions, recommandations, base documentaire | Authentifié / personnel selon endpoint |
| Notifications & automatisation | Notifications in-app, emails, rappels intelligents, analytiques | Authentifié / personnel selon action |
| Pilotage | Dashboard, KPIs, graphiques, centre opérationnel | Authentifié |
