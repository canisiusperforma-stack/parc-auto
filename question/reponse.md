# Questions / Réponses — Soutenance ParcAuto

Document de préparation à la soutenance. Les réponses sont volontairement courtes, factuelles et alignées sur le code réellement livré. En cas de question piège, la réponse éclair figure en fin de document.

---

## 1. Le projet, le problème et la valeur ajoutée

### Q1. Quel problème résolvez-vous ?
**R.** Dans beaucoup d'organisations, les véhicules, réservations, chauffeurs, contrats et factures sont suivis dans des tableurs ou sur papier. Cela provoque des doubles réservations, des oublis d'échéances et des indicateurs peu fiables. La plateforme centralise ces données et automatise les workflows.

### Q2. Quel est l'objectif principal du projet ?
**R.** Concevoir une application web de gestion de parc automobile et de location : centralisation des données, cycle complet de réservation, facturation, notifications, tableau de bord et aide à la décision locale (IA/RAG), avec un site vitrine public.

### Q3. Quels sont les besoins utilisateurs identifiés ?
**R.** S'inscrire et vérifier son email, gérer les données selon son rôle, réserver un véhicule (éventuellement avec chauffeur), suivre le cycle de vie des missions, accéder aux contrats/factures/reçus, recevoir alertes et notifications, poser des questions à l'assistant IA et consulter des documents importés.

### Q4. Quelle est la différence entre l'existant et votre solution ?
**R.** L'existant est dispersé et manuel ; la solution est centralisée, interactive, avec des contrôles automatiques de disponibilité, des documents générés automatiquement et des indicateurs calculés en temps réel. Le mémoire présente un tableau comparatif (centralisation, tableaux de bord, statistiques, assistance intelligente).

### Q5. Quelle est la valeur ajoutée de l'application ?
**R.** Trois apports : (1) fiabilité des affectations grâce au contrôle des chevauchements, (2) automatisation des tâches répétitives (contrat, facture, emails, rappels), (3) pilotage via KPI, recommandations et assistant IA local sans coût d'API externe.

### Q6. Pourquoi avoir choisi une application web ?
**R.** Elle est accessible depuis n'importe quel navigateur, ne nécessite pas d'installation côté client, et permet une séparation claire entre site public et espace applicatif sécurisé.

### Q7. Quels sont les résultats attendus décrits dans le mémoire ?
**R.** Site vitrine, authentification complète avec vérification par code, gestion des données métier, cycle de réservation, contrats/factures/reçus, tableau de bord, notifications/emails, et fonctionnalités intelligentes locales (santé, prévisions, recommandations, assistant, RAG).

### Q8. Qu'est-ce qui distingue votre assistant IA d'un chatbot classique ?
**R.** Il ne dépend d'aucun service externe : il calcule directement les statistiques dans MongoDB et utilise un RAG lexical sur des documents importés, avec affichage des sources.

---

## 2. Méthodologie et conduite de projet

### Q9. Pourquoi avoir choisi Agile plutôt que la cascade ?
**R.** La cascade livre en fin de projet et s'adapte mal aux changements. Agile permet des livraisons progressives, des retours réguliers et une priorisation évolutive — adapté à un projet où les besoins métier précis se sont affinés en cours de route.

### Q10. Pourquoi Scrum en particulier ?
**R.** Scrum cadre le travail en sprints courts avec des objectifs, un backlog priorisé et des revues régulières. Kanban est plus adapté à un flux continu et XP à une équipe pair-programmant ; ici, le suivi par sprints était plus pertinent.

### Q11. Combien de sprints avez-vous prévus et que livrait chacun ?
**R.** 8 sprints : cadrage/architecture, auth et utilisateurs, données métier (véhicules/conducteurs), réservations-contrats-facturation, dashboard/insights, notifications/automatisations, assistant IA et RAG, puis tests et finalisation.

### Q12. Comment avez-vous construit le Product Backlog ?
**R.** Identification des besoins → définition des fonctionnalités → user stories → priorisation (socle métier d'abord, puis IA) → estimation en jours → répartition en sprints → validation et mise à jour après tests.

### Q13. Comment êtes-vous répartis les rôles Scrum dans un projet individuel ?
**R.** Le Product Owner est le responsable métier/encadrant, tandis que le stagiaire assure à la fois Scrum Master et Développeur. L'encadrement pédagogique et professionnel valide les résultats.

### Q14. Qu'avez-vous fait en cas de retard ou de changement de priorité ?
**R.** Le backlog est réévalué à chaque sprint : les user stories non prioritaires sont repoussées, les corrections métier (par exemple la synchronisation conducteur) ont été intégrées dans le sprint de stabilisation.

### Q15. Quels outils de modélisation avez-vous utilisés ?
**R.** UML avec PlantUML : diagrammes de cas d'utilisation, de classes et d'interactions, plus une architecture conceptuelle. Le mémoire compare UML et BPMN et justifie UML par sa couverture des classes et des fonctionnalités.

---

## 3. Choix technologiques

### Q16. Pourquoi React avec Vite ?
**R.** React permet des composants réutilisables et une interface réactive ; Vite offre un démarrage et un build très rapides. Next.js apporte du SSR dont cette application n'a pas besoin, et Angular impose TypeScript et une courbe d'apprentissage plus lourde.

### Q17. Pourquoi Node.js et Express côté serveur ?
**R.** Cela garde un seul langage (JavaScript) du frontend à l'API, facilite l'intégration des traitements IA locaux et permet une API REST légère. Django/FastAPI sont excellents mais auraient introduit Python et une seconde stack.

### Q18. Pourquoi MongoDB plutôt qu'une base relationnelle ?
**R.** Les entités sont documentaires (des données avec champs optionnels variables : statuts, métadonnées de notification, chunks RAG). MongoDB + Mongoose offrent une flexibilité de schéma et une intégration native avec Node.js. Le schéma SQL présent dans `database/schema.sql` est conservé comme référence historique.

### Q19. Pourquoi JWT pour l'authentification ? Quels risques ?
**R.** JWT est sans état côté serveur et simple à intégrer. Le jeton est stocké dans `localStorage` : pratique mais exposé au XSS. Pour la production, il faudrait un cookie `httpOnly`, HTTPS et éventuellement une rotation des jetons — c'est une limite documentée.

### Q20. Pourquoi bcryptjs ?
**R.** Même algorithme que bcrypt, mais sans compilation native, ce qui simplifie l'installation sous Windows. Les mots de passe ne sont jamais stockés en clair.

### Q21. Pourquoi Nodemailer avec un mode « simulé » ?
**R.** Si `SMTP_HOST` est configuré, les emails sont réellement envoyés. Sinon, un transport JSON trace les messages dans les logs : le développement et les tests ne sont pas bloqués par l'absence de serveur SMTP.

### Q22. Pourquoi Recharts ?
**R.** C'est la bibliothèque de graphiques la mieux intégrée à React dans ce contexte (camembert, barres, courbes interactives) avec une faible complexité d'usage.

### Q23. Pourquoi ne pas avoir utilisé une API d'IA externe ?
**R.** Pour éviter une dépendance réseau, des coûts et des questions de confidentialité des données. L'IA est ici locale : règles, calculs statistiques et recherche lexicale (RAG) sur des documents internes.

### Q24. Quelle est la version de Node et des principales dépendances ?
**R.** Node ≥ 22 ; Express 5.x, React 19.x, Vite 8.x, Mongoose 8.15.x, JWT 9.x, bcryptjs 3.x, Nodemailer 6.x, Recharts 3.x. *Remarque d'honnêteté : le mémoire mentionne quelques versions plus récentes (Mongoose 9, Vite 7, Multer 2, pdf-parse 2) qu'il faudrait harmoniser avec `package.json`.*

---

## 4. Architecture et organisation du code

### Q25. Décrivez l'architecture globale.
**R.** Une architecture trois tiers : frontend React (Vite) → API REST Express → MongoDB (Mongoose). Le frontend consomme l'API via Axios avec un jeton Bearer. Le backend est découpé en routes, controllers, services, middlewares, modèles et utilitaires.

### Q26. Quel est le rôle de chaque dossier du backend ?
**R.** `routes/` declare les endpoints et les droits ; `controllers/` gère requête/réponse et les règles de haut niveau ; `services/` contient la logique métier réutilisable (disponibilité, facturation, automation, emails, notifications, IA, RAG) ; `models/` les schémas Mongoose ; `middlewares/` auth, audit, erreurs ; `utils/` validation, SQL-like helpers, HTTP errors ; `tests/` les tests d'intégration.

### Q27. Quelle est la différence entre un controller et un service ?
**R.** Le controller est le point d'entrée HTTP : il valide le corps, applique les droits, appelle les services et renvoie la réponse. Le service est indépendant de HTTP : il implémente une règle métier (ex. `assertVehicleBookable`) et peut être appelé depuis plusieurs controllers.

### Q28. Comment une requête est-elle traitée de bout en bout ?
**R.** Express reçoit la requête → `authenticate` recharge l'utilisateur et son rôle à chaque appel → le middleware `authorize` vérifie le rôle → le controller valide les champs avec `parseBody` → les services appliquent les règles → la base est mise à jour → la réponse est enrichie (noms, plaques, statuts) → un middleware d'audit trace l'écriture.

### Q29. Pourquoi recharger l'utilisateur à chaque requête ?
**R.** Pour qu'un compte désactivé ou dont le rôle a changé perde immédiatement l'accès, sans attendre l'expiration du jeton. Le middleware `authenticate` interroge `User` à chaque appel.

### Q30. Quels sont les codes d'erreur utilisés ?
**R.** 400 (validation), 401 (authentification), 403 (autorisation), 404 (ressource absente ou non visible), 409 (conflit : chevauchement, doublon, transition invalide), 500 (erreur interne). Format : `{ message, details? }`.

### Q31. Comment sont validées les entrées ?
**R.** `utils/validate.js` fournit des règles (`str`, `int`, `date`, `datetime`, `email`, `enum`, `bool`) et `parseBody` ne conserve que les champs déclarés : c'est une liste blanche qui empêche l'injection de champs non prévus.

### Q32. Comment tracez-vous les opérations ?
**R.** Un middleware d'audit journalise chaque requête en console (`[audit] date user#id(role) METHODE /url -> code`).

---

## 5. Modèle de données et MongoDB

### Q33. Quelles sont les entités principales ?
**R.** `User`, `Role`, `Vehicle`, `VehicleCategory`, `Driver`, `Reservation`, `VehicleMaintenance`, `Invoice`, `Payment`, `Contract`, `Notification`, `KnowledgeDocument`, `Setting`, `DocumentSequence`, `Counter`.

### Q34. Comment gérez-vous les identifiants ?
**R.** Chaque collection utilise un entier `id` unique, généré par un compteur atomique `Counter` via `$inc` (`models/counter.js`). Cela rend les références lisibles et stables, indépendamment des ObjectId MongoDB.

### Q35. Pourquoi un seul conducteur par réservation ?
**R.** Le cahier des charges prévoit un chauffeur affecté porté par `reservations.driver_id`. Il n'y a pas de table `reservation_drivers` : c'est un écart assumé et documenté.

### Q36. Quelles contraintes d'unicité existent ?
**R.** Email utilisateur, immatriculation, numéro de permis, nom de rôle/catégorie, numéros de facture/reçu/contrat, et `receipt_number` uniquement lorsqu'il est présent (signature d'un reçu).

### Q37. Le statut « Réservé » d'un véhicule est-il stocké ?
**R.** Non. Il est calculé : un véhicule `available` couvert par une réservation `validated` en cours est affiché « Réservé ». Cela évite une désynchronisation entre véhicule et réservation.

### Q38. Comment évitez-vous les doublons de numéros de documents ?
**R.** Les séquences sont générées par type et par année (`DocumentSequence` + `nextNumber`), avec des mises à jour atomiques. Les tests vérifient une numérotation continue sans trou ni doublon, y compris en cas d'appels simultanés.

### Q39. Comment gérez-vous les suppressions ?
**R.** Elles sont protégées : on refuse de supprimer un véhicule, un conducteur ou une réservation s'il existe des références (réservations, factures, contrats, historique). L'application propose plutôt le passage en « Hors service » ou « Indisponible ».

### Q40. Pourquoi stocker les dates sous forme de chaînes ?
**R.** Pour garder un format homogène (`AAAA-MM-DD HH:mm:ss`) entre API, base et interface, et permettre des comparaisons lexicographiques directes sur les périodes.

### Q41. Comment fonctionne la base de test ?
**R.** Les tests utilisent une base dédiée `parc_auto_test`, recréée à chaque exécution. La base principale n'est jamais touchée.

---

## 6. Règles métier et réservations

### Q42. Quel est le cycle de vie d'une réservation ?
**R.** `pending → validated → in_progress → completed`. Les sorties possibles sont `rejected` (avec motif obligatoire) et `cancelled` (depuis `pending` ou `validated`).

### Q43. Comment détectez-vous un chevauchement ?
**R.** Une réservation bloque le créneau si `début_A < fin_B` **et** `fin_A > début_B`. Les bornes qui se touchent (retour à 17 h, départ à 17 h) sont autorisées.

### Q44. Quelles réservations bloquent une ressource ?
**R.** Seules `validated` et `in_progress`. Une demande `pending` ne bloque rien : plusieurs demandes peuvent viser le même véhicule, la validation arbitrera.

### Q45. Comment empêchez-vous deux validations simultanées du même véhicule ?
**R.** La validation se fait dans une transaction avec verrou, puis revérifie les conflits juste avant l'écriture (`vehicleConflict`, `driverConflict`). Sur un MongoDB standalone sans replica set, la transaction n'est pas disponible : le code retombe sur des contrôles atomiques de dernière minute qui donnent le même résultat.

### Q46. Quels contrôles sont faits à la validation ?
**R.** Véhicule obligatoire, conducteur obligatoire si demandé, véhicule non en maintenance/hors service, places suffisantes, conducteur disponible, permis valide jusqu'à la fin de la mission, aucun chevauchement.

### Q47. Que se passe-t-il au démarrage d'une mission ?
**R.** Vérification que la réservation est `validated`, que le véhicule est `available`, que le conducteur n'est pas `unavailable`. Puis réservation `in_progress`, véhicule `in_mission`, kilométrage de départ relevé et conducteur passé `on_mission`.

### Q48. Que se passe-t-il à la fin d'une mission ?
**R.** Le kilométrage de retour doit être ≥ au départ. La réservation passe `completed`, le kilométrage du véhicule est mis à jour, le véhicule et le conducteur redeviennent disponibles.

### Q49. Pourquoi le statut « en mission » d'un conducteur n'est-il pas modifiable manuellement ?
**R.** Il est dérivé du démarrage et de la fin d'une réservation. L'API refuse explicitement de le positionner à la main pour éviter un écart avec les missions réelles.

### Q50. Peut-on modifier une réservation déjà validée ?
**R.** Non. Seule une demande `pending` est modifiable. Les autres états nécessitent une annulation ou une action métier dédiée.

### Q51. Peut-on supprimer une réservation terminée ?
**R.** Non si elle a un contrat ou une facture : la suppression est refusée pour préserver l'historique et la traçabilité. L'annulation reste disponible dans les cas autorisés.

### Q52. Comment gérez-vous les annulations ?
**R.** Une annulation passe la réservation en `cancelled`, annule la facture si aucun paiement n'a été reçu, et conserve la facture si des paiements existent (décision laissée au personnel, remboursement hors application).

### Q53. Quelles règles s'appliquent au conducteur ?
**R.** Numéro de permis unique, indisponible non affectable, permis valide jusqu'à la fin, pas de double affectation sur des périodes qui se chevauchent, statuts cohérents avec les missions actives.

### Q54. Comment fonctionne la disponibilité des véhicules/conducteurs ?
**R.** Les endpoints `/vehicles/available` et `/drivers/available` filtrent d'abord sur les critères statiques (statut, places, permis), puis écartent les ressources en conflit sur la période demandée.

---

## 7. Facturation, paiements et documents

### Q55. Comment est calculé le montant d'une facture ?
**R.** `max(0, jours × tarif journalier − remise)`. Les jours sont arrondis à la journée supérieure avec un minimum de 1 (34 h → 2 jours).

### Q56. Quand le contrat et la facture sont-ils générés ?
**R.** Le contrat est généré automatiquement à la validation si absent. La facture peut être générée automatiquement à la validation (`AUTO_INVOICE_ON_VALIDATE=true`, configuré dans `.env`) ou créée manuellement par le personnel via « Créer la facture ».

### Q57. Quels documents peuvent être imprimés ?
**R.** Le contrat de mise à disposition, la facture et le reçu de paiement. Le bouton « Imprimer / PDF » utilise l'impression du navigateur ; l'en-tête vient des paramètres de l'organisation.

### Q58. Quelle est la différence entre un paiement enregistré et un paiement soumis ?
**R.** Le personnel enregistre directement un paiement validé et génère le reçu immédiatement. Le client soumet un paiement avec son numéro de transaction : il reste « en attente » et n'impacte pas le solde tant qu'un administrateur ne l'a pas validé ou rejeté.

### Q59. Pourquoi un seul paiement en attente par facture ?
**R.** Pour éviter plusieurs demandes concurrentes sur le même solde et garder un suivi lisible. Le serveur refuse une nouvelle soumission tant qu'un paiement est en attente.

### Q60. Comment empêchez-vous un dépassement du solde ?
**R.** Le montant est comparé au solde restant, puis un incrément atomique conditionnel sur `paid_amount` garantit qu'en cas d'appels simultanés, seul le nombre de paiements compatibles avec le solde est accepté. Un contrôle identique existe au moment de la validation d'un paiement soumis.

### Q61. Que se passe-t-il si une facture est entièrement payée ?
**R.** Son statut passe `paid`, le tampon « PAYÉE » apparaît et aucun nouveau paiement n'est accepté.

### Q62. Peut-on réduire le total d'une facture déjà payée ?
**R.** Non. La remise est contrôlée pour ne pas descendre sous le montant déjà encaissé.

### Q63. Peut-on supprimer un paiement ?
**R.** Oui, uniquement par un administrateur, pour corriger une erreur. Le statut et le solde de la facture sont recalculés ; le numéro de reçu supprimé n'est pas réutilisé.

### Q64. Comment évitez-vous les doublons de reçus pour les paiements en attente ?
**R.** `receipt_number` n'est généré qu'à la validation. L'index unique MongoDB est un index partiel qui ne s'applique qu'aux valeurs de type chaîne, donc plusieurs paiements sans numéro ne se heurtent pas.

### Q65. Quels sont les statuts d'une facture ?
**R.** `unpaid`, `partial`, `paid`, `cancelled`. Ils sont recalculés à partir des paiements validés.

### Q66. Le texte du contrat a-t-il été validé juridiquement ?
**R.** Non. C'est un modèle général et la documentation recommande expressément une relecture par un juriste avant usage réel.

### Q66a. Comment est définie l'échéance de paiement d'une facture ?
**R.** Elle est calculée à la création de la facture : **date de départ de la réservation − 7 jours**, stockée dans `invoice.payment_deadline` et affichée sur la facture. Pour les factures anciennes, elle est recalculée à la lecture depuis la réservation.

### Q66b. Comment fonctionne le rappel de paiement ?
**R.** Un service dédié (`paymentReminders.js`) scanne les factures impayées ; quand la **date locale** de l'ordinateur se trouve dans la fenêtre `échéance − 2 jours` → `échéance` (soit de 9 à 7 jours avant le départ), il envoie au client une notification « Rappel de paiement » et un email avec le solde restant. La fenêtre, plutôt qu'un jour exact, rattrape les rappels manqués (serveur éteint ou facture créée après la date prévue). Le scan tourne au démarrage de l'API, toutes les 5 minutes, et via le bouton « Lancer rappels intelligents ». Une clé de déduplication (`payment-deadline:<invoice>:<deadline>`) garantit un seul rappel par facture.

---

## 8. Rôles, sécurité et confidentialité

### Q67. Quels sont les quatre rôles ?
**R.** `admin` (administrateur), `manager` (gestionnaire), `user` (utilisateur), `driver` (conducteur). Le terme « staff » désigne admin + manager.

### Q68. Qui peut faire quoi ?
**R.** Admin : tout, y compris utilisateurs, paramètres et suppression de paiements. Manager : opérations (véhicules, conducteurs, réservations, entretiens, facturation, base IA). User : ses propres réservations, factures, reçus et contrats. Driver : tableau de bord, réservations qui lui sont affectées et contrat de mission.

### Q69. Où sont appliqués les droits ?
**R.** Côté API d'abord : les contrôles d'interface ne sont qu'un confort. Les routes sont protégées par des middlewares et les controllers filtrent également les données selon la propriété ou l'affectation.

### Q70. Comment un utilisateur voit-il ses données ?
**R.** `GET /reservations` filtre sur `user_id` (ou `driver_id` pour le conducteur affecté) dès que l'utilisateur n'est pas du personnel. `GET /reservations/:id` renvoie 404 si la ressource n'appartient pas au demandeur.

### Q71. Comment fonctionne la vérification email ?
**R.** Code à 6 chiffres généré aléatoirement, valable 15 minutes, envoyé par email. Le compte est créé inactif et non vérifié ; la validation active le compte et connecte automatiquement l'utilisateur.

### Q72. Quelles mesures de sécurité sont en place ?
**R.** Mots de passe hachés (bcrypt), JWT vérifié à chaque requête, `helmet`, CORS configuré, limitation des tentatives de login (20 / 15 min) et d'inscription (10 / 15 min), message d'erreur identique que l'email existe ou non, champs filtrés par liste blanche, audit des écritures.

### Q73. Comment un compte désactivé perd-il l'accès ?
**R.** Le middleware `authenticate` recharge l'utilisateur à chaque requête et refuse `active = 0` ou `email_verified = 0`, même si le jeton est encore valide.

### Q74. Quelles sont les limites de sécurité que vous identifiez ?
**R.** Le JWT est dans `localStorage` (risque XSS), les secrets sont dans `.env` (à protéger en production), HTTPS à configurer, et les comptes de démonstration ont des mots de passe connus — à changer avant tout déploiement réel.

### Q75. Pourquoi un message de connexion identique en cas d'email inconnu ?
**R.** Pour ne pas révéler l'existence d'un compte (énumération d'utilisateurs).

---

## 9. Le pipeline conducteur (partie récemment corrigée)

### Q76. Comment faites-vous apparaître tous les comptes « driver » dans la liste des conducteurs ?
**R.** La liste fusionne les profils `Driver` et les comptes `User` dont le rôle est `driver`, avec déduplication par `user_id`. Un service `driverProfiles.js` crée le profil manquant au login, lors de la création/changement de rôle et au démarrage du serveur pour réparer les données existantes.

### Q77. Pourquoi synchroniser `User` et `Driver` ?
**R.** Le profil porte les informations métier (permis, disponibilité) et reçoit les affectations ; le compte porte l'authentification, le rôle et les coordonnées de contact. Sans synchronisation, un compte `driver` ne pouvait pas recevoir ses missions ni être affecté correctement.

### Q78. Que se passe-t-il si je crée un conducteur avec le bouton « Ajouter un conducteur » ?
**R.** Un compte avec le rôle `driver` est créé en même temps que le profil (mot de passe fourni ou par défaut), et la ligne apparaît avec « Compte = Oui ».

### Q79. Et si je crée un profil sans email ?
**R.** Le profil est créé sans compte : il reste affectable et visible dans les listes, mais ne reçoit ni notification ni email. L'email est facultatif pour préserver ce cas historique.

### Q80. Comment le conducteur consulte-t-il ses réservations ?
**R.** `req.user.driver_id` est résolu depuis son profil. Les endpoints `/reservations` et `/dashboard` filtrent sur ce `driver_id`, et l'interface affiche « Mes réservations » avec le contrat de la mission. Le bouton de création de réservation lui est masqué.

### Q81. Comment le conducteur est-il notifié d'une affectation ?
**R.** La validation d'une réservation déclenche `onDriverAssigned()` : une notification in-app « Nouvelle mission attribuée » et un email envoyés au compte lié au profil. Au départ et à la fin de la mission, `onReservationStarted()` et `onReservationCompleted()` envoient **systématiquement** un email et une notification au demandeur, au conducteur affecté et au personnel (admin/gestionnaires) ; l'email de fin inclut la distance parcourue et la facture. L'annulation notifie elle aussi le conducteur.

### Q82. Pourquoi recevoir un email ET une notification ?
**R.** La notification est consultable dans l'application, l'email reste traçable hors connexion. Les deux canaux utilisent le même service d'automatisation et sont non bloquants pour l'opération métier.

### Q83. Que se passe-t-il si on retire le rôle « Conducteur » à un utilisateur ?
**R.** Le profil est détaché (`user_id = null`) mais conservé pour l'historique ; `driver_id` n'est plus exposé dans la session, donc l'ancien conducteur perd l'accès aux missions et aux notifications.

### Q84. Pourquoi ne pas simplement fusionner les tables User et Driver ?
**R.** Un conducteur peut exister sans compte (Rija, Toky dans le seed) et un compte peut changer de rôle. La séparation permet de garder l'historique des missions indépendamment du compte, tout en synchronisant les deux quand un compte existe.

### Q85. Que se passe-t-il si un compte admin est transformé en conducteur via l'API des conducteurs ?
**R.** C'est refusé : on ne dégrade pas un compte administrateur/gestionnaire en conducteur. Le changement de rôle doit passer par la gestion des utilisateurs.

### Q86. Comment évitez-vous les identifiants incohérents dans les listes ?
**R.** `/drivers/available` crée systématiquement le profil manquant avant de répondre : l'id envoyé comme `driver_id` est toujours un vrai id de profil, jamais un id de compte utilisateur.

---

## 10. IA, RAG et aide à la décision

### Q87. Quelles fonctionnalités intelligentes sont implémentées ?
**R.** Insights opérationnels, recommandations de véhicules, score de santé de flotte, prévisions de demande, détection de coûts atypiques, assistant IA conversationnel et RAG local sur documents importés.

### Q88. Comment fonctionne l'assistant IA ?
**R.** Il analyse la question, calcule les statistiques pertinentes directement depuis MongoDB (effectif, recettes, soldes, pourcentages, santé, prévisions) et formule une réponse en langage naturel. Il complète avec le RAG si des documents pertinents existent.

### Q89. Comment fonctionne le RAG local ?
**R.** Le texte des fichiers importés (TXT, MD, CSV, JSON, HTML, XML, LOG et PDF via `pdf-parse`) est extrait, découpé en segments de ~900 caractères avec chevauchement de 150, normalisé (minuscules, suppression des accents et des mots vides), puis tokenisé avec une légère stemming. La recherche calcule un score basé sur la fréquence des termes et la couverture de la requête ; les meilleurs segments sont renvoyés comme sources.

### Q90. Pourquoi afficher les sources ?
**R.** Pour rendre la réponse vérifiable et éviter les hallucinations : l'utilisateur peut contrôler le passage du document à l'origine de la réponse.

### Q91. Comment sont calculées les recommandations de véhicules ?
**R.** On filtre les véhicules disponibles avec assez de places et sans conflit, puis on attribue un score : adéquation du nombre de places, disponibilité immédiate, tarif, faible utilisation récente, type de véhicule adapté au trajet, carburant pour les longs trajets et score de santé. Les raisons principales sont affichées.

### Q92. Comment est calculé le score de santé d'un véhicule ?
**R.** Score sur 100, décrémenté selon l'âge, le kilométrage, l'ancienneté du dernier entretien, le dépassement des seuils, les échéances d'assurance/contrôle technique et le nombre de missions. Niveaux : `critical` (< 45), `warning` (< 70), `good`.

### Q93. Comment fonctionnent les prévisions ?
**R.** Elles s'appuient sur la répartition historique des réservations par jour de semaine et sur la moyenne d'activité pour estimer le pic des 7 prochains jours et la tendance. C'est une heuristique locale, pas un modèle de machine learning entraîné.

### Q94. Que font les « rappels intelligents » ?
**R.** Le bouton du tableau de bord lance un scan (échéances, entretiens, réservations proches, factures en attente) et crée des notifications avec déduplication pour éviter les répétitions en moins de 24 h.

### Q95. Quelles sont les limites de votre IA ?
**R.** Elle est déterministe et heuristique : pas de compréhension sémantique profonde, pas d'apprentissage, pas de génération de texte par un grand modèle. C'est un choix assumé pour rester local, rapide et sans coût externe.

---

## 11. Tests, qualité et gestion d'erreurs

### Q96. Quels tests avez-vous écrits ?
**R.** 28 tests d'intégration Node `node:test` sur une base dédiée : authentification, rôles, validation des champs, workflow de réservation, chevauchements, validations simultanées, conducteurs, confidentialité, dashboard, contrats, facturation, paiements partiels/concurrents, annulations, échéance et rappels de paiement, paramètres.

### Q97. Quels sont les résultats ?
**R.** 28 tests passent avec `AUTO_INVOICE_ON_VALIDATE=false`. Avec la configuration actuelle du `.env` (`true`), 8 tests échouent uniquement parce qu'ils supposent une facturation manuelle : c'est un point de configuration à harmoniser avant une démo ou une CI.

### Q98. Pourquoi tester sur une base séparée ?
**R.** Pour pouvoir supprimer la base à chaque exécution sans toucher aux données de démonstration ni aux données réelles.

### Q99. Que testez-vous en concurrence ?
**R.** Deux validations simultanées du même véhicule (une seule doit réussir) et quatre paiements simultanés sur un solde de trois fois le montant (trois réussites, un refus, numéros de reçu tous distincts).

### Q100. Comment gérez-vous les erreurs côté serveur ?
**R.** Un middleware central convertit les erreurs HTTP en réponses JSON, transforme les doublons MongoDB (code 11000) en 409, les erreurs de validation en 400, et journalise les erreurs inattendues avant de renvoyer un 500 générique.

### Q101. Que se passe-t-il si l'envoi d'un email échoue ?
**R.** L'erreur est journalisée et l'opération métier continue : la réservation ou le paiement n'est pas bloqué par un problème de messagerie. Le message est en plus conservé dans un **outbox local** (`backend/uploads/email-outbox.jsonl`, consultable depuis le bouton « Emails » du panneau analytique ou via `GET /api/emails/outbox`), et le résultat du scan affiche le nombre d'échecs. Cela a permis d'identifier un dépassement du quota d'envoi Gmail (`550-5.4.5`) lors d'une démonstration : la notification interne partait, l'email était refusé par le fournisseur, pas par l'application.

### Q102. Quelles sont les limites de vos tests ?
**R.** Pas de tests automatisés du frontend, pas de test d'envoi SMTP réel, pas de test de charge. Les notifications sont vérifiées via les données en base et les scénarios manuels de démonstration.

### Q103. Comment vérifiez-vous qu'un champ inconnu ne peut pas être injecté ?
**R.** `parseBody` ne renvoie que les champs déclarés dans le schéma. Un test envoie un champ farfelu (`'nope; DROP TABLE users'`) et vérifie qu'il est ignoré.

---

## 12. Exploitation, limites et évolutions

### Q104. Comment lancez-vous l'application ?
**R.** `npm install`, copie de `.env.example` vers `.env`, `npm run seed` (optionnel), `npm start` pour l'API sur le port 5000, `npm run dev` dans `frontend/` pour l'interface sur le port 5173.

### Q105. Quelles variables d'environnement sont nécessaires ?
**R.** `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, les paramètres SMTP, `MAIL_FROM` et `AUTO_INVOICE_ON_VALIDATE`. Le serveur refuse de démarrer si `JWT_SECRET` est absent ou laissé à `change-me`.

### Q106. Comment vérifiez-vous que l'API est en ligne ?
**R.** Via `GET /api/health` qui renvoie `{ "status": "ok" }`.

### Q107. Quelles fonctionnalités ne sont pas implémentées ?
**R.** Calendrier visuel (FullCalendar), gestion des pannes/réparations avancée, upload de photos de véhicules, export PDF/Excel dédié (les documents passent par l'impression navigateur), espace conducteur pour signaler un problème, statistiques détaillées par période, notifications temps réel (WebSocket).

### Q108. Quelles améliorations prioritaires envisageriez-vous ?
**R.** Sécurité d'abord (cookie `httpOnly`, HTTPS, rotation des jetons), puis temps réel (WebSocket pour les notifications), déploiement conteneurisé avec monitoring, calendrier de planning, et ajout de tests frontend/e2e.

### Q109. Comment scaleriez-vous l'application ?
**R.** MongoDB avec replica set (permettant les transactions réelles), mise en cache des agrégats fréquents, pagination des listes, index supplémentaires sur les périodes, et découpage des services en microservices si l'équipe grandit.

### Q110. Quelle est la différence entre la base de démonstration et la base de production ?
**R.** La démo utilise le seed (`backend/utils/seed.js`) avec des comptes factices et des mots de passe connus ; en production il faut des comptes réels, des secrets robustes, HTTPS et une sauvegarde de la base.

### Q111. Comment gérez-vous les paramètres de l'organisation ?
**R.** L'administrateur renseigne nom, adresse, ville, contacts, NIF et STAT. Ces valeurs alimentent l'en-tête des factures, reçus et contrats, avec un aperçu en direct dans l'interface.

### Q112. Quel est l'intérêt du thème clair/sombre et du responsive ?
**R.** Améliorer le confort d'utilisation sur différents postes (bureau, terrain, mobile) sans changer la logique métier.

---

## 13. Questions pièges — réponses éclair

| Question | Réponse courte |
| --- | --- |
| Une demande en attente bloque-t-elle le véhicule ? | Non, seules `validated` et `in_progress` bloquent. |
| Le statut « Réservé » est-il stocké en base ? | Non, il est calculé à l'affichage. |
| Combien de conducteurs par réservation ? | Un seul, via `reservation.driver_id`. |
| Un conducteur peut-il être affecté à deux missions qui se chevauchent ? | Non, le chevauchement est refusé (409). |
| Un permis expiré empêche-t-il l'affectation ? | Oui, il doit être valide jusqu'à la fin de la mission. |
| Peut-on démarrer une réservation en attente ? | Non, uniquement une réservation validée. |
| Peut-on supprimer une mission en cours ? | Non. |
| Qui peut signer un contrat ? | Le personnel uniquement. |
| Qui peut supprimer un paiement ? | Administrateur uniquement. |
| Le client peut-il payer directement et être crédité ? | Non : son paiement reste en attente de validation admin. |
| Un reçu est-il généré à la soumission du paiement ? | Non, à la validation seulement. |
| Combien de paiements en attente par facture ? | Un seul. |
| Une facture annulée accepte-t-elle un paiement ? | Non. |
| Le total d'une facture peut-il descendre sous le montant payé ? | Non. |
| Qui voit les factures d'un autre utilisateur ? | Personnel uniquement. |
| Le conducteur voit-il les factures ? | Non, seulement ses réservations et son contrat. |
| Un conducteur sans compte reçoit-il un email ? | Non, il n'a pas d'adresse de compte. |
| Un compte `driver` apparaît-il dans la liste des conducteurs ? | Oui, son profil est créé automatiquement. |
| Retirer le rôle `driver` supprime-t-il le profil ? | Non, il est détaché pour garder l'historique. |
| Peut-on modifier `user_id` sur un conducteur ? | Non, pas via `PUT /drivers/:id`. |
| Les droits sont-ils vérifiés dans l'API ou dans l'interface ? | Dans l'API ; l'interface masque seulement les menus. |
| Où sont stockés les tokens JWT ? | Dans `localStorage` (à améliorer en production). |
| L'IA utilise-t-elle une API externe ? | Non, tout est local. |
| Le RAG est-il sémantique ? | Non, lexical (tokens, fréquences, chevauchement). |
| Les emails sont-ils envoyés sans SMTP ? | Non, ils sont simulés et tracés dans les logs. |
| Combien de tests automatisés ? | 28 tests d'intégration backend. |
| Sur quelle base tournent les tests ? | `parc_auto_test`, recréée à chaque exécution. |
| Que renvoie `/api/health` ? | `{"status":"ok"}`. |

---

### Conseils pour la soutenance

- Commencer par la démo du **fil rouge** : demande → validation avec affectation à Faly → connexion conducteur → notification/email → départ/fin → facture → paiement → reçu.
- Toujours relier une réponse à **une règle métier** et à **un contrôle côté API** : c'est ce qui rassure le jury sur la fiabilité.
- Si une question porte sur une limite, répondre franchement puis donner l'amélioration envisagée (sécurité, temps réel, tests frontend).
- Garder en tête les trois chiffres : **4 rôles**, **6 statuts de réservation**, **28 tests**.
