# Guide de démonstration — ParcAuto

Guide pas-à-pas, **page par page**, pour présenter l'application de bout en bout. Le fil rouge : une demande de réservation avec chauffeur, son affectation à un conducteur, l'exécution de la mission, puis la facturation.

---

## 0. Préparation (5 minutes)

### 0.1 Démarrer les services

Dans deux terminaux distincts :

```bash
# Terminal 1 — API (http://localhost:5000/api)
cd backend
npm install          # si ce n'est pas déjà fait
npm run seed         # données de démonstration (idempotent)
npm start

# Terminal 2 — Interface (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Vérification : `http://localhost:5000/api/health` renvoie `{"status":"ok"}`.

> `npm run seed` crée les rôles, 6 véhicules, 3 conducteurs et quelques réservations.
> Il est idempotent : vous pouvez le relancer sans écraser vos modifications.

### 0.2 Comptes de démonstration

Mot de passe commun : **`Parc2026!`** (sauf `tsou@parc.mg` → `1234`).

| Rôle | Email | Usage dans la démo |
| --- | --- | --- |
| Administrateur | `admin@parc.mg` | Utilisateurs, paramètres, validation des paiements |
| Gestionnaire | `gestionnaire@parc.mg` | Véhicules, conducteurs, réservations, facturation |
| Utilisateur | `jean.rakoto@parc.mg` | Demander une réservation, payer une facture |
| Utilisateur | `lala.rasoa@parc.mg` | Voir une réservation déjà validée |
| Conducteur | `faly.andria@parc.mg` | **Le conducteur avec un compte** (notifications + emails) |

> Les deux autres conducteurs du seed (`Rija Rabe`, `Toky Razafy`) n'ont pas de compte :
> ils servent à montrer la différence avec un conducteur « connecté ».

### 0.3 Astuces écran

- Le bouton de thème est en haut à droite (☀/🌙).
- Les fenêtres de confirmation s'annulent avec **Échap**.
- Les documents (contrat, facture, reçu) ont un bouton **« Imprimer / PDF »** (impression du navigateur).
- Les notifications arrivent dans la **cloche** en haut à droite (actualisation toutes les 30 s).
- Les emails apparaissent dans les logs du terminal API sous la forme
  `[email] sent to=... subject="Nouvelle mission attribuée ..."` (ou `[email][simulated]` si SMTP non configuré).

---

## 1. Page d'accueil — `/` (public)

1. Ouvrez `http://localhost:5173`.
2. Parcourez les sections ancrées : **Services**, **Fonctionnement**, **Avantages**, **Contact**.
3. Cliquez sur **« Créer un compte »** pour montrer le parcours d'inscription, ou sur **« Connexion »** pour entrer directement.

**À montrer** : les 6 services (location, mise à disposition avec chauffeur, réservation en ligne, facturation & contrats, flotte entretenue, pilotage IA), les 3 étapes et les 4 avantages.

---

## 2. Inscription — `/register` (optionnel)

1. Remplissez **Prénom**, **Nom**, **Adresse email**, **Téléphone**, **Mot de passe** (8 caractères min.) et **Confirmer le mot de passe**.
2. Cliquez sur **« Créer mon compte »**.

**Résultat attendu** : redirection vers `/verify-email` et message « Un code à 6 chiffres a été envoyé à votre adresse email. »

> Vous pouvez aussi montrer le bouton **« S'inscrire avec Google »** (nécessite les variables `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`).

## 3. Vérification du compte — `/verify-email`

1. Saisissez l'email et le **code à 6 chiffres** reçu par email (visible dans les logs API si SMTP non configuré).
2. Cliquez sur **« Valider mon compte »**.
3. Testez aussi **« Renvoyer le code »**.

**Résultat attendu** : connexion automatique et redirection vers `/app`.

---

## 4. Connexion — `/login`

1. Connectez-vous en tant que **gestionnaire** : `gestionnaire@parc.mg` / `Parc2026!`.
2. Montrez le bouton **« Afficher/Masquer le mot de passe »** et **« Continuer avec Google »**.

**Résultat attendu** : redirection vers `/app` (tableau de bord « staff »).

---

## 5. Tableau de bord — `/app` (administrateur / gestionnaire)

1. Observez la bannière « Bonjour, Hery » avec la date du jour et le chiffre clave **véhicules disponibles / total**.
2. Cliquez sur **« Traiter les demandes (n) »** : ouverture de `/app/reservations?status=pending`.
3. Dans **« Circuit des réservations »**, cliquez sur les étapes **En attente**, **Validée**, **En cours**, **Terminée** : les cartes sont filtrées.
4. Dans **« État du parc »**, cliquez sur une légende (ex. **Disponible**) : l'URL devient `/app/vehicles?status=...` et la liste est filtrée.
5. Dans **« Prochaines réservations »**, cliquez sur **« Tout voir → »**.
6. Dans **« Analytiques & automatisation »**, cliquez sur **« Lancer rappels intelligents »** → message « Analyse exécutée : X notification(s) générée(s). »
7. Ouvrez **« Santé prédictive de la flotte »**, **« Prévisions de demande »** et **« Insights intelligents »** pour montrer les recommandations IA.

**À montrer** : compteurs cohérents, camembert du parc, jauge d'encaissement, alertes d'expiration (assurance, contrôle technique, permis, entretien).

---

## 6. Véhicules — `/app/vehicles`

1. Utilisez la recherche **« Immatriculation, marque, modèle… »** (ex. `Hilux`).
2. Filtrez par **catégorie**, **statut** et **carburant**.
3. Cliquez sur **« Catégories »** : modale « Catégories de véhicules » → ajoutez une catégorie avec **« Nouvelle catégorie »** + **« Ajouter »**, puis supprimez-la.
4. Cliquez sur **« Ajouter un véhicule »** et remplissez au minimum : **Immatriculation**, **Marque**, **Modèle**, **Tarif de location par jour**, **Nombre de places**. Enregistrez avec **« Enregistrer »**.
5. Sur une ligne, cliquez sur **« Modifier »**, puis **« Supprimer »** (confirmation).

## 7. Détail d'un véhicule — `/app/vehicles/:id`

1. Cliquez sur une immatriculation dans la liste (ex. `1234 TBA`).
2. Montrez les informations : statut, catégorie, carburant/boîte, places, tarif/jour, kilométrage, assurance, expiration contrôle technique (mention **« (expiré) »** le cas échéant).
3. En tant que staff, parcourez la section **« Historique »** (réservations et entretiens).
4. Cliquez sur **« Retour »**.

---

## 8. Conducteurs — `/app/drivers` (administrateur / gestionnaire)

**Point clé du pipeline : tous les comptes ayant le rôle « Conducteur » apparaissent ici.**

1. Vérifiez que **Faly Andria** est bien présent avec `Compte = Oui` (son compte `faly.andria@parc.mg` a le rôle conducteur).
2. Vérifiez que **Rija Rabe** et **Toky Razafy** sont présents avec `Compte = Non` : ce sont des profils sans compte utilisateur.
3. Filtrez avec la recherche **« Nom, permis, téléphone… »** (ex. `MG-001`).
4. Cliquez sur **« Ajouter un conducteur »** :
   - Prénom / Nom / Téléphone / **Email (pour le compte conducteur)** / Adresse ;
   - **N° de permis**, **Catégorie de permis**, **Expiration du permis** ;
   - **Mot de passe du compte** (laissez vide → mot de passe par défaut) ;
   - **« Enregistrer »**.
   - **Résultat** : une ligne apparaît avec `Compte = Oui`, et un compte avec le rôle **Conducteur** a été créé.
5. Cliquez sur **« Missions »** d'un conducteur : modale « Missions — … » avec Départ / Destination / Véhicule / Distance / Statut.
6. Cliquez sur **« Modifier »** d'un conducteur : changez le prénom, enregistrez, et vérifiez que le prénom du compte utilisateur est aussi mis à jour dans **`/app/users`**.
7. Essayez **« Supprimer »** sur un conducteur ayant des réservations : message « Impossible de supprimer un conducteur lié à des missions/réservations (historique). » → conseil : passer le conducteur **« Indisponible »**.

---

## 9. Réservations : la demande — `/app/reservations` (utilisateur)

1. Déconnectez-vous puis reconnectez-vous avec **`jean.rakoto@parc.mg` / `Parc2026!`**.
2. Le titre devient **« Mes réservations »** et le bouton **« Nouvelle réservation »** est présent.
3. Cliquez sur **« Nouvelle réservation »**. Dans la modale :
   - **Départ** et **Retour** (choisissez **demain**, ex. 08:00 → 17:00) ;
   - **Destination** (ex. `Antsirabe`), **Motif du déplacement** (ex. `Visite de chantier`) ;
   - **Nombre de passagers** : 3 ;
   - Observez le bloc IA **« Véhicules recommandés »** : 3 cartes cliquables avec score %, plaque, places, prix/jour et raisons. Cliquez sur la carte **#1** (badge « Choisi »).
   - Dans **« Véhicule souhaité »**, vous pouvez aussi laisser « — Laisser le gestionnaire choisir — ».
   - Cochez **« Je souhaite un conducteur »** : c'est ce qui oblige le gestionnaire à affecter un chauffeur à la validation.
   - Cliquez sur **« Envoyer la demande »**.
4. **Résultat** : une carte apparaît dans l'onglet **« En attente »** avec `#id`, la période, le véhicule souhaité et la mention « Conducteur : Demandé, à attribuer ».
5. Recevez la notification « Demande enregistrée » dans la cloche et l'email « Demande de réservation reçue ».

---

## 10. Réservations : validation et affectation — `/app/reservations` (gestionnaire)

1. Reconnectez-vous avec **`gestionnaire@parc.mg` / `Parc2026!`**.
2. Sur la carte en attente créée à l'étape 9, cliquez sur **« Valider »** : modale **« Valider et affecter »**.
   - **Véhicule *** : choisissez un véhicule libre sur la période (ou « — Choisir — »).
   - **Conducteur * (demandé)** : choisissez **Faly Andria** — le conducteur qui a un compte.
   - Cliquez sur **« Confirmer l'affectation »**.
3. **Résultat** : la carte passe dans l'onglet **« Validée »** et affiche le nom du conducteur.
4. Ouvrez la cloche : le **gestionnaire** voit « Nouvelle demande de réservation » ; le **demandeur** voit « Réservation validée ».
5. Dans les logs API, montrez l'email **`Nouvelle mission attribuée — Réservation #…`** envoyé à `faly.andria@parc.mg`.
6. Sur la carte, cliquez sur **« Contrat »** : le contrat de mise à disposition a été généré automatiquement.
7. Si le bouton **« Créer la facture »** est présent, cliquez dessus ; sinon la facture a été créée automatiquement à la validation (`AUTO_INVOICE_ON_VALIDATE=true` dans `.env`).

> Test de conflit : essayez de valider une seconde demande avec le même véhicule ou le même conducteur sur la même période → **409** « Ce véhicule est déjà réservé… » / « Ce conducteur est déjà affecté… ».

---

## 11. Espace conducteur — `/app` puis `/app/reservations` (conducteur)

**Point clé du pipeline : le conducteur consulte ses réservations affectées.**

1. Déconnectez-vous puis connectez-vous avec **`faly.andria@parc.mg` / `Parc2026!`**.
2. Tableau de bord :
   - le bouton **« Nouvelle réservation »** est **masqué** ;
   - la facturation et le menu « Conducteurs » ne sont pas accessibles ;
   - le chiffre affiché est le nombre de **réservations à venir**.
3. Cliquez sur **« Réservations »** dans la barre latérale : le titre est **« Mes réservations »**.
4. **Résultat** : la réservation affectée à l'étape 10 est visible avec sa période, son véhicule, sa destination et son statut.
5. Cliquez sur **« Contrat »** : le conducteur peut consulter le contrat de sa mission (bouton « Marquer comme signé » réservé au personnel).
6. Ouvrez la cloche : notification **« Nouvelle mission attribuée »**. Cliquez dessus → navigation vers `/app/reservations`.
7. Ouvrez l'assistant IA flottant (**« Ouvrir l'assistant IA »**) et posez « Véhicules disponibles demain ».

---

## 12. Exécution de la mission — `/app/reservations` (gestionnaire)

1. Reconnectez-vous en gestionnaire. Sur la carte **« Validée »**, cliquez sur **« Démarrer »** et confirmez « Confirmer le départ du véhicule ? ».
2. **Résultat** : la carte passe en **« En cours »** ; le véhicule passe « En mission » et le conducteur passe « En mission » (vérifiable dans `/app/vehicles` et `/app/drivers`).
3. **Emails et notifications envoyés à toutes les parties** : le conducteur reçoit « Mission à effectuer », le demandeur « Mission démarrée », et les administrateurs/gestionnaires « Suivi opérationnel : départ de mission ». Montrez les trois destinataires dans les logs API.
4. Sur la carte **« En cours »**, cliquez sur **« Terminer »** : modale « Terminer la mission ».
   - Saisissez le **kilométrage au retour** (≥ kilométrage de départ) ; l'aperçu affiche « Distance parcourue : … ».
   - Cliquez sur **« Terminer »**.
5. **Résultat** : la carte passe en **« Terminée »**, le véhicule et le conducteur redeviennent « Disponible ». Un email « Mission terminée » et une notification sont envoyés au conducteur, au demandeur et au personnel (avec la distance parcourue et la facture si elle existe).

---

## 13. Facturation — `/app/invoices`

1. Reconnectez-vous avec **`jean.rakoto@parc.mg`** : le titre est **« Mes factures »**. Observez les stats **Total facturé / Encaissé / Reste à payer / Factures à régler** et filtrez par statut.
2. Cliquez sur une facture : page **« Facture {numéro} »** (`/app/invoices/:id`).
   - Montrez le détail « Désignation / Jours / Prix unitaire / Montant », le total en lettres et le tampon « PAYÉE » / « ANNULÉE ».
   - Montrez l'**« Échéance de paiement »** : elle est calculée automatiquement à **7 jours avant la date de départ** de la réservation (visible aussi dans la liste des factures).
   - Cliquez sur **« Imprimer / PDF »**.
3. Cliquez sur **« Payer »** : modale « Payer la facture » → saisissez un **Numéro de transaction** → **« Envoyer le paiement »**.
   - Message : « Paiement envoyé. Il est en attente de validation par un administrateur. »
   - L'état dans la table des paiements passe « En attente ».
4. Déconnectez-vous, reconnectez-vous en **administrateur** (`admin@parc.mg` / `Parc2026!`), ouvrez la même facture.
5. Dans la table **« Paiements »**, cliquez sur **« Valider »** → message « Paiement validé et reçu généré. » La facture passe « Payée » et le tampon apparaît.
6. Cliquez sur le lien de la colonne **« Reçu / Réf. »** : page **« Reçu {numéro} »** (`/app/receipts/:id`) avec « Somme reçue », montant en lettres, tampon « SOLDÉ » et bouton « Imprimer / PDF ».
7. En gestionnaire, testez aussi **« Enregistrer un paiement »** (montant, mode, référence, date) : le reçu est affiché immédiatement après création.
8. Testez **« Modifier »** sur une facture (jours, prix/jour, remise, note) et vérifiez le recalcul du total.
9. **Simulation du rappel de paiement** : le client reçoit une notification « Rappel de paiement » et un email dans la fenêtre **2 jours avant l'échéance jusqu'à l'échéance incluse**. L'échéance étant à `départ − 7 jours`, la fenêtre de relance va donc de `départ − 9 jours` à `départ − 7 jours`.
   - Exemple : départ le **27/11** → échéance le **20/11** → rappel prévu le **18/11**, et rattrapé automatiquement le **19/11** ou le **20/11** si le scan n'a pas tourné le 18.
   - Changez la date système de l'ordinateur dans cette fenêtre, puis **redémarrez l'API** (scan au démarrage puis toutes les 5 minutes) ou cliquez sur **« Lancer rappels intelligents »** dans le tableau de bord.
   - Connectez-vous avec le compte du demandeur : la cloche contient « Rappel de paiement » avec le solde restant et l'échéance.
   - Pour l'email, regardez le retour du bouton « Lancer rappels intelligents » : il indique le nombre d'emails envoyés et les échecs. Le bouton **« Emails »** du même panneau affiche le contenu exact du message (outbox local) même si le SMTP le refuse.
   - Relancez le scan : le rappel n'est **pas envoyé deux fois** (déduplication par facture et par échéance).

---

## 14. Contrats — `/app/contracts/:id`

1. Depuis `/app/reservations`, cliquez sur **« Contrat »** d'une réservation validée, en cours ou terminée.
2. Parcourez les articles 1 à 7 : Objet, Durée et mission, Conducteur, Conditions financières, Obligations, Responsabilité, Restitution.
3. En tant que personnel, cliquez sur **« Marquer comme signé »** : le tampon **« SIGNÉ »** apparaît.
4. Cliquez sur **« Imprimer / PDF »**, puis **« Retour »**.

---

## 15. Entretiens — `/app/maintenance` (administrateur / gestionnaire)

1. Cliquez sur **« Enregistrer un entretien »**.
2. Choisissez un véhicule, le **Type** (ex. Vidange), la **Date**, le **Kilométrage**, le **Coût**, le **Garage**, la **Prochaine date**.
3. Cochez **« Placer le véhicule « En maintenance » (il ne sera plus réservable) »** et enregistrez.
4. Vérifiez dans `/app/vehicles` que le véhicule est « En maintenance » et qu'il n'apparaît plus dans les véhicules disponibles lors d'une affectation.
5. Filtrez par véhicule et par type ; montrez le **« Total affiché »** en pied de tableau.
6. **« Modifier »** puis **« Supprimer »** l'entretien de test.

---

## 16. Utilisateurs — `/app/users` (administrateur)

**Point clé du pipeline : changer le rôle d'un compte en « Conducteur » le fait apparaître dans la liste des conducteurs.**

1. Cliquez sur **« Ajouter un utilisateur »** : Prénom, Nom, Email, Téléphone, **Rôle = Conducteur**, Mot de passe, case **« Compte actif »** → **« Enregistrer »**.
2. Allez sur **`/app/drivers`** : le nouveau compte est présent avec `Compte = Oui` et un numéro de permis « EN-ATTENTE-… » à compléter.
3. Revenez sur `/app/users`, cliquez sur **« Modifier »** du compte et passez son **Rôle** à « Utilisateur ».
4. Retournez sur `/app/drivers` : le profil est détaché (plus de compte associé) et l'ancien conducteur n'a plus accès aux missions.
5. Testez **« Supprimer »** d'un utilisateur : le profil conducteur éventuel est détaché, l'historique est conservé.
6. Observez les colonnes **Vérification** et **Statut** (Badge « Actif » / « Désactivé »).

---

## 17. Paramètres — `/app/settings` (administrateur)

1. Renseignez **Nom de l'organisation** (ex. `Transports Rakoto`), **Adresse**, **Ville**, **Téléphone**, **Email**, **NIF**, **STAT**.
2. Montrez l'**« Aperçu de l'en-tête des documents »** qui se met à jour en direct.
3. Cliquez sur **« Enregistrer »** → « Paramètres enregistrés ».
4. Ouvrez une facture ou un contrat : le nouvel en-tête apparaît (« Fait à … » dans les contrats).

---

## 18. Base IA / RAG — `/app/knowledge` (administrateur / gestionnaire)

1. Dans **« Importer un document »**, indiquez un **Titre (optionnel)** et sélectionnez un fichier `.txt/.md/.pdf/...` (8 Mo max).
2. Cliquez sur **« Importer et indexer »** → « Document importé et indexé pour le RAG. »
3. Dans **« Documents importés »**, montrez le nombre de **segments** et la taille.
4. Ouvrez l'assistant IA flottant et posez une question dont la réponse est dans le document : les **sources** sont affichées.
5. Supprimez le document avec **« Supprimer »**.

---

## 19. Profil — `/app/profile` (tous rôles)

1. Modifiez **Prénom**, **Nom** ou **Téléphone**, cliquez sur **« Enregistrer »** → « Profil mis à jour ». Montrez que **Email** et **Rôle** sont désactivés.
2. Dans **« Changer le mot de passe »**, saisissez l'actuel, le nouveau (8 caractères min.) et la confirmation → **« Modifier »** → « Mot de passe modifié ».
3. Testez le message « Les deux mots de passe ne correspondent pas ».

---

## 20. Éléments transversaux (toutes pages)

1. **Cloche de notifications** (barre supérieure) : ouvrez le panneau « Notifications », cliquez sur une notification (marquée lue + navigation), puis sur **« Tout marquer lu »**.
2. **Assistant IA** (bouton flottant) : suggestions « Statistiques globales », « Santé de la flotte », « Prévisions de demande », « Véhicules disponibles demain ». Fermeture avec **« Fermer l'assistant »** ou **Échap**.
3. **Thème clair/sombre** : bouton en haut à droite.
4. **Menu latéral** : vérifiez que les entrées sont filtrées selon le rôle (Conducteur ne voit que Tableau de bord, Véhicules, Réservations et son profil).
5. **Déconnexion** : bouton « Déconnexion » → confirmation « Voulez-vous vraiment vous déconnecter ? » → « Se connecter ».

---

## 21. Vérification éclair du pipeline conducteur (5 minutes)

À enchaîner si vous voulez uniquement montrer la partie corrigée :

1. `/app/drivers` en gestionnaire → **Faly Andria est listé** avec `Compte = Oui`.
2. `/app/reservations` en gestionnaire → **Valider** une demande et affecter **Faly Andria**.
3. Terminal API → ligne `[email] sent to=faly.andria@parc.mg subject="Nouvelle mission attribuée …"`.
4. `/login` avec `faly.andria@parc.mg` → `/app/reservations` → **la réservation affectée est visible**.
5. Cloche → **« Nouvelle mission attribuée »** ; clic → ouverture de la page réservations.
6. Bouton **« Contrat »** sur la carte → le contrat de la mission s'ouvre.

---

## 22. Dépannage rapide

| Symptôme | Solution |
| --- | --- |
| `ECONNREFUSED` au login | MongoDB n'est pas démarré ou `MONGODB_URI` invalide dans `backend/.env`. |
| « Session invalide ou expirée » | Le jeton a expiré (8 h par défaut) : reconnectez-vous. |
| « Aucun véhicule libre sur cette période » | Choisissez une autre plage de dates ou libérez le véhicule en terminant sa mission. |
| « Ce conducteur est déjà affecté … » | Choisissez un autre créneau ou un autre conducteur. |
| Pas d'email reçu | Deux causes possibles : (1) SMTP non configuré → `[email][simulated]` dans les logs ; (2) **quota SMTP dépassé** (Gmail : `550-5.4.5 Daily user sending limit exceeded`). Dans les deux cas, le message est conservé dans l'outbox : bouton **« Emails »** dans le panneau « Analytiques & automatisation », ou `GET /api/emails/outbox`, ou le fichier `backend/uploads/email-outbox.jsonl`. **Solution rapide pour la démo :** `cd backend && npm run smtp:test` crée un compte SMTP de test gratuit (Ethereal), met à jour `.env` et affiche les identifiants de la boîte web `https://ethereal.email` où les emails sont réellement consultables. Redémarrez l'API ensuite. |
| Bouton « Créer la facture » absent | `AUTO_INVOICE_ON_VALIDATE=true` : la facture est déjà créée à la validation. |
| Conducteur créé sans email | Il n'a pas de compte : affectable, mais pas de notification/email. Ajoutez un email via **« Modifier »**. |
| Page blanche / redirections bizarres | Videz le cache navigateur et vérifiez que l'API et Vite sont bien démarrés. |

---

### Ordre de démonstration recommandé (résumé)

`Landing → Login (gestionnaire) → Dashboard → Véhicules → Conducteurs → Login (Jean) → Nouvelle réservation → Login (gestionnaire) → Valider/Affecter → Login (Faly) → Mes réservations + Contrat + Notification → Login (gestionnaire) → Démarrer/Terminer → Facturation (Jean → admin) → Contrat → Entretiens → Utilisateurs → Paramètres → IA → Profil`.
