
## **Chapitre 3. Description du projet** 

La description du projet présente la solution proposée, ses objectifs principaux et les moyens mis en œuvre pour répondre aux besoins de gestion d’un parc automobile et des activités de location de véhicules. 

### **3.1. Formulation** 

La gestion d’un parc automobile et des opérations de location de véhicules nécessite de suivre de nombreuses informations : disponibilité des véhicules, demandes et réservations, conducteurs, contrats, factures, paiements, maintenances et échéances administratives. Lorsque ces données sont dispersées ou traitées de manière peu centralisée, le suivi opérationnel devient complexe, les risques de conflits de planning augmentent et il est difficile de produire rapidement des indicateurs fiables. Ce constat justifie la mise en place d’une plateforme web centralisée intégrant des fonctionnalités d’assistance intelligente, de calcul et de statistiques pour faciliter la gestion de la flotte et la prise de décision. 

### **3.2. Objectif et besoins de l’utilisateur** 

### **3.2.1. Objectif** 

Le projet consiste à concevoir et développer une plateforme web complète de gestion de parc automobile et de location de véhicules. Elle vise à centraliser les données métier, à automatiser les principaux workflows (inscription et validation des comptes, réservations, contrats, facturation, paiements, notifications et rappels) et à offrir un pilotage opérationnel à travers un tableau de bord enrichi (KPI, graphiques et analytiques). La plateforme intègre également des fonctionnalités intelligentes locales : recommandations, santé de flotte, prévisions, et un assistant IA capable de calculer des statistiques, de répondre aux questions sur les données de la plateforme et de fournir des réponses fondées sur des documents importés (RAG), sans recours à une API d’intelligence artificielle externe. Un site vitrine public présente les services et facilite l’accès à l’espace client.

### **3.2.2. Besoins de l’utilisateur** 

Les utilisateurs ont besoin d’une plateforme permettant :
- de consulter les services via une page d’accueil publique et de créer un compte en ligne, avec **vérification de l’adresse email par code à 6 chiffres** avant activation du compte ;
- de gérer, selon les rôles, les véhicules, les catégories, les conducteurs, les réservations, les entretiens, les contrats, les factures et les paiements, et de consulter l’état de la flotte ;
- de suivre le cycle complet des réservations (demande, validation/refus, départ, fin) et d’accéder aux documents associés (contrats, factures, reçus) ;
- de permettre au client de **soumettre un paiement de facture** en saisissant un numéro de transaction, ce paiement restant **en attente jusqu’à validation par un administrateur** (avec génération du reçu à la validation) ;
- de disposer d’indicateurs de synthèse, de graphiques, d’alertes, de rappels intelligents et de recommandations (disponibilité, échéances, santé, activité, prévisions) ;
- de recevoir des **notifications in-app** et des **emails automatiques** lors des événements importants (validation de compte, réservations, facturation, paiements soumis/validés/rejetés, etc.) ;
- d’utiliser un assistant IA capable de répondre en langage naturel aux questions sur la plateforme (statistiques, recettes, soldes, pourcentages, santé, prévisions, etc.) et de s’appuyer sur une base de connaissances documentaire alimentée par des fichiers importés ;
- de permettre à l’administrateur de gérer les comptes, d’activer/désactiver les utilisateurs et d’**affecter les rôles** après validation des comptes. 

### **3.3. Moyens nécessaires à la réalisation du projet** 

La réalisation de ce projet nécessite la mobilisation de moyens humains, matériels et logiciels. Ces moyens permettent d’assurer les différentes étapes du projet, depuis l’analyse des besoins et la conception jusqu’au développement, aux tests et à la mise en place de la plateforme. 

### **a) Moyens humains** 

La réalisation du projet repose principalement sur l’intervention du développeur chargé de l’analyse, de la conception, du développement, de l’intégration des fonctionnalités intelligentes (assistant IA, calculs/statistiques et RAG local) et des tests de la plateforme. 

- 17 - 

Un encadrement pédagogique et/ou professionnel contribue au suivi du projet, à l’orientation des choix techniques et à la validation des résultats. 

### **b) Moyens matériels** 

Le développement de la plateforme est réalisé à l’aide d’un ordinateur disposant d’un environnement de développement adapté (éditeur de code, navigateur web, serveur local Node.js et instance MongoDB). Cet équipement est utilisé pour la programmation, la gestion de la base de données, l’exécution des services backend/frontend et la réalisation des tests. 

### **c) Moyens logiciels** 

Le tableau 6 présente les principaux outils et technologies utilisés pour le développement de la plateforme, avec leurs versions respectives 

Tableau 6. Outils logiciels et technologies utilisés 

|**Outils ou technologies**|**Version retenue**|**Utilisation**|
|---|---|---|
|Visual Studio Code|Éditeur de code|Édition du code source|
|Node.js|≥ 22 (LTS)|Exécution JavaScript côté serveur et outils|
|Express.js|5.x|Développement de l’API REST backend|
|Mongoose|9.x|Modélisation et accès aux données MongoDB|
|MongoDB|8.x|Base de données NoSQL orientée documents|
|React|19.x|Développement de l’interface utilisateur|
|Vite|7.x|Outil de build et serveur de développement frontend|
|JWT (jsonwebtoken)|9.x|Authentification et gestion des sessions par jeton|
|bcryptjs|3.x|Hachage sécurisé des mots de passe|
|Nodemailer|6.x|Envoi d’emails automatiques (vérification de compte, réservations, facturation, paiements)|
|Recharts|—|Visualisation de graphiques et indicateurs (dashboard/analytiques)|
|Multer|2.x|Gestion de l’import de fichiers (documents RAG)|
|pdf-parse|2.x|Extraction de texte des documents PDF pour le RAG|
|express-rate-limit|8.x|Limitation de débit des requêtes API|
|Git|2.x|Gestion des versions du code source|
|GitHub|Version web continue|Hébergement et collaboration sur le code source|
|PlantUML|Version web|Modélisation et organisation visuelle de la conception|



- 18 - 

### **3.4. Résultats attendus** 

À la fin du projet, une plateforme web de gestion de parc automobile et de location de véhicules est mise en place. Elle doit permettre de :
- proposer un **site vitrine public** de présentation des services et un parcours d’accès à l’espace client ;
- centraliser les données (utilisateurs, véhicules, catégories, conducteurs, réservations, contrats, factures, paiements, maintenances, documents, notifications) et gérer les workflows métier de bout en bout ;
- assurer un **système d’authentification complet** : création de compte, envoi d’un code de vérification par email (6 chiffres), activation du compte après validation, connexion sécurisée, gestion du profil/mot de passe, et attribution des rôles par l’administrateur ;
- gérer le cycle de vie des réservations, les contrats, la facturation et les paiements, incluant la **génération automatique de facture à la validation** (configurable) et un **paiement client soumis par numéro de transaction, en attente jusqu’à validation par l’administrateur** (avec reçu à la validation) ;
- suivre l’activité via un tableau de bord, des KPI, des graphiques et des analytiques, et déclencher des **rappels intelligents** et notifications ;
- envoyer des **emails automatiques** et des notifications in-app lors des événements clés (compte, réservations, factures, paiements soumis/validés/rejetés) ;
- intégrer des fonctionnalités intelligentes locales : santé de flotte, prévisions, recommandations de véhicules, insights opérationnels, assistant IA (calculs/statistiques et réponses métier) et mécanisme **RAG** local sur documents importés, sans API IA externe.

Enfin, le projet doit fournir une base documentaire et une organisation technique facilitant la maintenance, les tests et l’évolution de la solution. 

### **3.5. Chronogramme de travail** 

Afin d’assurer une progression régulière du projet, les activités de développement et de rédaction du mémoire sont planifiées selon une démarche Agile Scrum. Le travail est organisé en sprints successifs, permettant de développer progressivement les fonctionnalités de la plateforme tout en documentant les résultats obtenus. Le tableau suivant présente la répartition des différents sprints, leurs objectifs, les principales fonctionnalités développées ainsi que les activités réalisées pour la rédaction du mémoire. Le tableau 7 présente planification des sprints et des activités de rédaction du mémoire. 

- 19 - 

Tableau 7.Planification des sprints et des activités de rédaction du mémoire 

|**Sprint**|**Durée**|**Objectif du**<br>**sprint**|**Principales**<br>**User Stories**|**Incrément**<br>**livrable**|<br>**/**|**Rédaction du**<br>**mémoire**|
|---|---|---|---|---|---|---|
|Sprint 1 :<br>Cadrage|1<br>semaine|Comprendre<br>le contexte et<br>définir<br>les<br>besoins|En<br>tant<br>qu’utilisateur, je<br>veux<br>disposer<br>d’une vision claire<br>des besoins de<br>gestion de flotte<br>et de location.|Cahier<br>des<br>charges,<br>Product<br>Backlog| |Introduction<br>générale,<br>présentation<br>du projet|
|Sprint 2 :<br>Conception|1<br>semaine|Concevoir<br>l’architecture<br>et le modèle<br>de données|En<br>tant<br>que<br>développeur, je<br>veux<br>définir<br>l’architecture et le<br>modèle de données<br>de la plateforme.|Architecture,<br>modèle de<br>données,<br>environnement<br>configuré| |Analyse<br>de<br>l’existant<br>et<br>conception|
|Sprint 3 :<br>Données<br>métier|2<br>semaines|Centraliser et<br>gérer<br>les<br>données métier|En<br>tant<br>qu’utilisateur, je<br>veux gérer les<br>véhicules,<br>conducteurs et<br>réservations.|Base de<br>données<br>et modules<br>de gestion<br>des données| |Analyse<br>conceptuelle,<br>dictionnaire<br>des données|
|Sprint 4 :|2|Mettre<br>en|En<br>tant|Tableau de bord| |Conception et|
|Analyse et<br>Dashboard|semaines|place<br>les<br>indicateurs et<br>analyses|qu’utilisateur, je<br>veux visualiser les<br>indicateurs<br>et le<br>suivi de l’activité.|et indicateurs<br>de suivi| |développement|



- 20 - 

||||des tableaux et<br>graphiques.|||
|---|---|---|---|---|---|
|Sprint 5 :<br>Facturation<br>et suivi|2<br>semaines|Intégrer<br>les<br>workflows de<br>facturation et<br>de suivi|En<br>tant<br>qu’utilisateur, je<br>veux gérer les<br>contrats, factures,<br>paiements et<br>échéances.|Modules<br>contrats,<br>facturation et<br>paiements|Partie réalisation|
|Sprint 6 :<br>Assistant<br>IA et RAG|2<br>semaines|Développer<br>l’assistant<br>intelligent|En<br>tant<br>qu’utilisateur, je<br>veux obtenir des<br>statistiques, des<br>réponses sur les<br>données et sur les<br>documents importés.|Assistant IA,<br>statistiques et<br>RAG local|Fonctionnalités<br>IA<br>et<br>réalisation|
|Sprint 7 :<br>Rapports et<br>tests|1<br>semaine|Finaliser<br>et<br>valider<br>la<br>plateforme|En<br>tant<br>qu’utilisateur, je<br>veux disposer d’une<br>plateforme fiable et<br>de fonctions de<br>suivi/consultation.|Corrections,<br>tests et<br>améliorations|Tests,<br>résultats<br>et<br>corrections|
|Sprint 8 :<br>Finalisation|1<br>semaine|Finaliser<br>le<br>projet<br>et<br>préparer<br>la<br>soutenance|En<br>tant<br>que<br>responsable, je<br>veux disposer d’une<br>solution complète et<br>documentée.|Version finale,<br>documentation<br>et présentation|Finalisation<br>du mémoire et<br>préparation de<br>la soutenance|



- 21 - 

La planification précédente permet ainsi de visualiser la progression du projet. La figure 1 illustre graphiquement l’enchaînement des sprints et l’évolution parallèle des différentes étapes de rédaction du mémoire. La figure 1 présente chronogramme de réalisation du projet et de rédaction du mémoire. 



<!-- Start of picture text -->
Z = ||<br>a rT Ld<br> SaCARASEe eo ee<br>wy eeeeleys e2 i : i 7 : Fe v1<br>i : eel S<br>_ Pl le] Ǹ i ;<br>t | 8 = 9<br>H iesme ee iaciesisesiags$8 xf F5e 928 $2gee 832gee2gio 2<br>5 uP uD Be<br>"RGR BES HEOEE<br>2 Bi Te ae<br>j ofits2 FEieGH rf eeGF Hi P a is<br>ii 4 ee ane i | PSPY<br>a i _g<br>i sa/a9/�� |b) �� | f8|3 ;<br>r] 2 g i 2 =<br>i<br>ǸF3 BP zg |eR is z<br>n Sms FR Ee glabra<br>{ smeee (2) EG) EGE) Elgg<br>: id fs a ot 2 \f aPog<br><!-- End of picture text -->

Figure 1. Chronogramme de réalisation du projet et de rédaction du mémoire. 

- 22 - 
# **PARTIE II.  ANALYSE ET CONCEPTION** 

- 23 - 

## **Chapitre 4 : Analyse préalable** 

L’analyse préalable permet d’étudier la situation existante en matière de gestion de parc automobile et de location de véhicules, d’identifier les besoins des utilisateurs et de relever les limites des pratiques actuelles afin de définir les bases de conception de la plateforme web proposée. 

### **4.1. Analyse de l’existant.** 

L’analyse de l’existant consiste à étudier le fonctionnement actuel du suivi des véhicules, des réservations, des conducteurs, des contrats, de la facturation et des paiements. Dans de nombreux contextes, ces informations sont gérées à l’aide de fichiers tableurs, de documents papier et d’échanges manuels, ce qui permet d’assurer un suivi de base mais limite la centralisation et l’exploitation des données. 

Cependant, cette organisation présente des limites pour le contrôle de la disponibilité, la gestion des conflits de réservation, le suivi des échéances, le calcul des indicateurs et la production de statistiques. L’analyse de l’existant permet ainsi d’identifier les besoins et les améliorations nécessaires pour mettre en place une plateforme centralisée et intelligente. 

### **4.1.1. Organisation actuelle** 

L’organisation actuelle repose généralement sur la saisie et la consultation d’informations relatives aux véhicules, aux demandes de réservation, aux clients/utilisateurs, aux conducteurs et aux opérations de facturation. Les agents assurent le suivi des missions, des disponibilités et des documents selon des procédures en partie manuelles. 

Cette organisation permet d’assurer les opérations courantes, mais l’exploitation des données reste limitée par la dispersion des supports, les ressaisies possibles et la difficulté à obtenir rapidement une vue d’ensemble fiable de l’activité et de la flotte. 

### **4.1.2. Inventaire des moyens existants** 

La réalisation du projet de plateforme de gestion de parc automobile nécessite de prendre en compte les moyens matériels et logiciels disponibles. Ces ressources constituent l’environnement de travail existant et permettent d’identifier les possibilités d’exploitation ainsi que les besoins complémentaires pour la mise en place de la solution. 

- 24 - 

### **a) Moyens matériels** 

Le tableau 8 présente les principaux moyens matériels susceptibles d’être utilisés dans le cadre des activités liées à la gestion de la flotte et de la location de véhicules. 

Tableau 8. Inventaire des moyens matériels 

|Matériels|Configuration minimale|Nombre|Utilisation dans le cadre du<br>projet|
|---|---|---|---|
|Ordinateur<br>portable / PC|Processeur multi-cœur, RAM ≥ 8 Go, stockage SSD, Windows 10/11|1|Développement<br>de<br>la<br>plateforme, programmation,<br>exécution des services<br>Node.js/MongoDB et tests<br>de l’application.|
|Connexion<br>Internet|Connexion stable haut débit|1|Recherche<br>documentaire,<br>téléchargement des outils,<br>installation des dépendances<br>et accès aux ressources en<br>ligne.|
|Imprimante|Impression<br>noir<br>et<br>blanc / couleur|1 accès|Impression des documents<br>administratifs, contrats,<br>rapports et supports de<br>suivi.|
|Dispositif de<br>stockage|Clé USB ou disque externe|1|Sauvegarde, conservation et<br>transfert des fichiers du<br>projet et des documents<br>nécessaires.|



### **b) Moyens logiciels** 

Les moyens logiciels jouent un rôle important dans les activités de suivi et de gestion. Les outils bureautiques et un navigateur web permettent de consulter, organiser et partager les informations, tandis que des outils de développement sont nécessaires pour concevoir et mettre en œuvre la plateforme. Le tableau 9 présente les principaux moyens logiciels en rapport avec le projet. 

- 25 - 

Tableau 9. Inventaire des moyens logiciels 

|Logiciels|Version|Utilisation dans le cadre du projet|
|---|---|---|
|Système de gestion / tableur|Excel ou équivalent|Organisation, consultation et suivi<br>des données de flotte et de location,<br>si utilisés existant|
|Traitement de texte|Word ou équivalent|Rédaction des documents<br>administratifs et des rapports|
|Navigateur Web|Navigateur moderne (Chrome, Edge, etc.)|Accès aux applications web,<br>tests de l’interface et ressources<br>en ligne|
|MongoDB / outils associés|MongoDB Community, Compass (optionnel)|Gestion, consultation et administration<br>de la base de données du projet|



### **4.2. Critique de l’existant** 

L’existant présente certains points forts, notamment la possibilité d’assurer un suivi de base des véhicules, des réservations et des opérations associées à l’aide d’outils connus des utilisateurs. Les supports bureautiques facilitent la saisie et le partage d’informations courantes. 

Cependant, plusieurs limites subsistent : dispersion des données, risques d’incohérences, difficulté à contrôler en temps réel la disponibilité, manque d’indicateurs consolidés, calculs statistiques manuels et absence d’assistance intelligente pour interroger rapidement les données ou les documents. Ces limites justifient la conception d’une plateforme web centralisée intégrant des fonctionnalités de tableau de bord, d’automatisation des workflows et d’assistant IA (statistiques et RAG local). 

### **4.3. Conception avant-projet** 

À partir des résultats de l’analyse de l’existant et des limites identifiées, une solution informatique adaptée aux besoins de gestion de parc automobile est proposée. Cette solution consiste à 

- 26 - 

développer une plateforme web centralisée permettant de gérer les données métier, de suivre l’activité, de produire des indicateurs et d’assister les utilisateurs par des fonctionnalités intelligentes locales. 

### **4.3.1. Proposition de solutions** 

Plusieurs solutions peuvent être envisagées pour améliorer la gestion et le suivi du parc automobile et des locations. Les solutions retenues sont énumérées comme suit : 

**Solution 1 :** Utilisation de tableurs et d’outils bureautiques. Elle consiste à organiser les données, effectuer des calculs et produire des graphiques à l’aide d’outils comme Excel. 

**Solution 2 :** Conception et développement d’une plateforme web intelligente. Cette solution consiste à centraliser les données, automatiser les workflows, fournir des tableaux de bord et intégrer un assistant IA capable de calculer des statistiques et de répondre à partir des données et des documents importés (RAG local). 

Le tableau 10 présente une comparaison synthétique de ces solutions. Le tableau 9 présente comparaison des solutions envisagées. 

Tableau 10. Comparaison des solutions envisagées 

|**Critères**|**Solution 1**|**Solution 2**|
|---|---|---|
|Centralisation des données|Limitée|Élevée|
|Tableaux de bord|Simples|Interactifs|
|Calculs et statistiques|Manuels / semi-automatisés|Automatisés sur les données|
|Assistance intelligente (données/RAG)|Absente|Intégrée (locale)|



À l’issue de cette comparaison, le choix s’est porté sur la plateforme web intelligente, car elle permet de centraliser l’information, de fiabiliser les workflows, de produire des indicateurs et des statistiques, et d’offrir une assistance intelligente adaptée aux besoins du projet. 

### **4.3.2. Méthodes de conception et outils** 

Pour réaliser la plateforme, plusieurs méthodes et technologies ont été étudiées. Les choix ont été effectués en fonction des besoins du projet, de la facilité de développement, des performances, de la cohérence avec une application web JavaScript full-stack et de l’intégration des fonctionnalités d’assistant IA local (statistiques et RAG). 

**a) Comparaison des méthodologies de développement** 

- 27 - 

Le tableau 11 présente la comparaison des méthodologies de développement logiciel, notamment les approches classiques et l’approche Agile, selon leurs caractéristiques et leur capacité à s’adapter aux besoins du projet. 

Tableau 11. Comparaison des méthodologies de développement[40] 

|Critères|Cascade|Cycle en V|Agile|
|---|---|---|---|
|Organisation|Séquentielle|Séquentielle|Itérative|
|Adaptation aux changements|Faible|Faible|Élevée|
|Livraison|En fin de projet|En fin de projet|Progressive|
|Retour utilisateur|Faible|Moyen|Régulier|
|Gestion des priorités|Fixe|Fixe|Évolutive|

|Suivi du projet|Par phases|Par phases|Par sprints|



Nous avons choisi l’approche Agile pour sa flexibilité, sa capacité à s’adapter aux besoins évolutifs du projet et son organisation en étapes progressives. Elle permet de suivre régulièrement l’avancement du développement, de prendre en compte les retours et d’améliorer progressivement la plateforme. 

### **b) Comparaison des cadres de travail agiles** 

Le tableau 12 présente la comparaison de Scrum, Kanban et Extreme Programming (XP). 

- 28 - 

Tableau 12. Comparaison des cadres de travail agiles[5] 

|Critères|Scrum|Kanban|Extreme<br>Programming (XP)|
|---|---|---|---|
|Organisation|Travail en sprints|Flux continu|Itérations courtes|
|Rôles|Rôles définis|Rôles non imposés|Rôles et pratiques<br>définis|
|Planification|Objectifs définis au<br>début de chaque<br>sprint|Priorités ajustées en<br>continu|Planification<br>fréquente avec le<br>client|
|Suivi|Revues et réunions<br>régulières|Suivi continu du flux|Retours fréquents et<br>tests continus|
|Adaptation au projet|Très bonne|Bonne|Bonne|
|Principaux repères|Product Backlog,<br>Sprint Backlog et<br>incrément|Tableau Kanban et<br>limites du travail en<br>cours|Programmation en<br>binôme, tests et<br>intégration continue|



La méthodologie Agile est retenue, car elle offre une approche souple et évolutive. Parmi les cadres de travail agiles comparés, Scrum est choisi pour son organisation en sprints, la répartition des responsabilités et le suivi régulier de l’avancement du projet. 

### **c) Comparaison des systèmes d’exploitation** 

Le tableau 13 présente une comparaison des principaux systèmes d’exploitation selon leurs caractéristiques, leur compatibilité et leur adaptation aux besoins du projet . 

Tableau 13. Comparaison des systèmes d’exploitation[39] 

|Critères|Windows|Linux|MacOS|
|---|---|---|---|
|Facilité d’utilisation|Élevée|Moyenne|Élevée|
|Environnement de développement|Très bon|Très bon|Très bon|
|Serveur web|Bon|Très bon|Bon|
|Outils DevOps|Bon|Très bon|Très bon|
|Compatibilité avec les technologies|Très bonne|Très bonne|Très bonne|
|choisies||||



- 29 - 

Windows 10/11 est utilisé comme environnement principal de développement, avec la possibilité d’un déploiement sur un serveur Linux. 

### **d) Comparaison des approches de modélisation** 

Le tableau 14 présente une comparaison des principales approches de modélisation logicielle selon leurs caractéristiques et leur adaptation aux besoins du projet . PlantUML est utilis�s pour soutenir la modélisation et l’organisation visuelle de la conception. 

Tableau 14. Comparaison des langages de modélisation 

|Critères|UML [41]|BPMN|
|---|---|---|
|Modélisation des fonctionnalités|Excellente|Moyenne|
|Modélisation des classes|Excellente|Faible|
|Modélisation des processus|Bonne|Excellente|
|Adaptation à une application web|Très bonne|Bonne|
|Adaptation à l’approche objet|Excellente|Faible|



UML est retenue, principalement pour représenter les acteurs, les fonctionnalités, les classes, les interactions et l’architecture conceptuelle de la plateforme. PlantUML sert à élaborer les diagrammes UML et l’organisation visuelle des idées. 

### **e) Comparaison des systèmes de gestion de bases de données** 

Le tableau 15 présente une comparaison de plusieurs systèmes de gestion de bases de données NoSQL, selon leur modèle de données, leur flexibilité et leur adaptation aux besoins du projet. 

Tableau 15. Comparaison des systèmes de gestion de bases de données 

|Critères|MongoDB [14]|CouchDB [42]|Apache<br>Cassandra [43]|Redis [44]|
|---|---|---|---|---|
|Type de base|Orientée|Orientée|Orientée|Clé-valeur|
|NoSQL|documents|documents|colonnes (wide-||
||||column)||
|Structure des|Documents|Documents|Familles de|Paires clé-valeur|
|données|BSON/JSON|JSON|colonnes||



- 30 - 

|Flexibilité du<br>schéma|Élevée|Élevée|Adaptée aux<br>modèles définis<br>par requête|Très élevée|
|---|---|---|---|---|
|Intégration avec|Très bonne|Bonne via API|Très bonne|Très bonne|
|Python||et bibliothèques|||
|Cas<br>d’utilisation<br>privilégié|Applications<br>métier à<br>données<br>documentaires|Applications<br>distribuées et<br>synchronisation|Volumes élevés<br>et distribution|Cache et accès<br>très rapides|
|Adaptation au<br>projet|Très bonne|Bonne|Moins adaptée<br>aux besoins<br>actuels|Complémentaire,<br>mais non retenue<br>comme base<br>principale|



MongoDB est retenu en raison de son modèle orienté documents, de la flexibilité de son schéma et de son excellente intégration avec l’écosystème Node.js (Mongoose) pour les données métier de la plateforme. 

### **f) Comparaison des technologies frontend** 

Le tableau 16 présente une comparaison des technologies frontend Next.js, Nuxt.js et Angular. 

Tableau 16. Comparaison des technologies frontend. 

|Critères|Next.js[11]||Nuxt.js|Angular||
|---|---|---|---|---|---|
|Technologie de base|React||Vue.js|TypeScript||
|Facilité d’apprentissage|Élevée||Élevée|Moyenne||
|Réutilisation des composants|Très bonne||Très bonne|Très bonne||
|Routage intégré|Basé<br>sur|le|Basé<br>sur<br>le|Basé<br>sur|des|
||système|de|système<br>de|modules|de|
||fichiers||fichiers|routage||
|Rendu côté serveur|Pris<br>en<br>ch|arge|Pris en charge|Disponible|avec|
||nativement||nativement|Angular SS|R|
|Écosystème|Très large||Large|Large||
|Adaptation au projet|Très bonne||Bonne|Bonne||



- 31 - 

**React (avec Vite)** est retenu pour le développement de l’interface. Il permet de créer des composants réutilisables, de structurer efficacement l’application frontend et d’offrir une expérience utilisateur réactive, en s’intégrant simplement avec l’API REST du backend. 

### **g) Comparaison des frameworks backend** 

Le tableau 17 présente une comparaison des frameworks backend FastAPI, Express.js et Django. 

Tableau 17. Comparaison des framework Backend 

|Critères|FastAPI[13]|Django[20]|
|---|---|---|
|Performance|Très élevée|Bonne|
|Python / IA|Excellente|Bonne|
|API REST|Excellente|Très bonne|
|Traitement des données|Excellent|Bon|
|Machine Learning|Excellent|Bon|
|Documentation automatique|Oui|Oui|



**Express.js (Node.js)** est retenu, car il permet de développer une API REST performante et cohérente avec le frontend JavaScript, de gérer l’authentification, les règles métier, la facturation et d’intégrer des services internes d’assistant IA (calculs, statistiques et RAG local) sans dépendance à une API externe. 

### **h) Comparaison des bibliothèques d’analyse de données** 

Le tableau 18 présente une comparaison des bibliothèques d’analyse de données Pandas, NumPy et Scikit-learn. 

Tableau 18. Comparaison des bibliothèques d'analyse de données 

|Critères|Pandas[21]|NumPy[22]|Excel[23]|
|---|---|---|---|
|Manipulation des données|Excellente|Bonne|Bonne|
|Calculs numériques|Très bonne|Excellente|Bonne|
|Automatisation|Excellente|Excellente|Moyenne|
|Intégration avec Python|Native|Native|Bonne|
|Analyse de grands volumes|Bonne|Très bonne|Limitée|



**Des traitements applicatifs côté backend (Node.js/JavaScript)** sont retenus pour calculer les indicateurs et statistiques directement à partir des données MongoDB (totaux, recettes, soldes, répartitions, pourcentages), ce qui assure une intégration native avec la plateforme et des réponses en temps réel. 

- 32 - 

### **i) Comparaison des outils de Machine Learning** 

Le tableau 19 présente une comparaison des principaux outils de Machine Learning selon leurs caractéristiques et leur adaptation aux besoins du projet. 

Tableau 19. Comparaison des bibliotheques de Machine Learning 

|Critères|Scikit-learn[25]|TensorFlow|PyTorch|
|---|---|---|---|
|Facilité d'utilisation|Très élevée|Moyenne|Moyenne|
|Machine Learning classique|Excellent|Très bon|Très bon|
|Détection d'anomalies|Excellente|Bonne|Bonne|
|Prévision / modèles statistiques|Très bonne|Bonne|Bonne|
|Besoin en ressources|Faible à moyen|Élevé|Élevé|
|Adaptation au projet|Excellent|Moyen|Moyen|



**Un assistant IA local basé sur des règles, des calculs/statistiques et un RAG lexical** est retenu. Cette approche, adaptée aux besoins du projet, permet de répondre aux questions sur les données de la plateforme et sur les documents importés sans dépendre d’une API d’IA externe ni de modèles lourds. 

### **j) Comparaison des outils de visualisation** 

Le tableau 20 présente une comparaison des outils de visualisation de données selon leurs caractéristiques et leur adaptation aux besoins du projet. 

Tableau 20. Comparaison des outils de visualisation 

|Critères|Recharts[24]|Chart.js|ECharts|
|---|---|---|---|
|Intégration React|Excellente|Très bonne|Bonne|
|Graphiques interactifs|Très bonne|Très bons|Excellents|
|Facilité d'utilisation|Élevée|Élevée|Moyenne|
|Tableaux de bord|Excellent|Très bon|Excellent|



**Des composants React et visualisations intégrées à l’interface** sont utilisés pour présenter les indicateurs, tableaux de bord et éléments de suivi de manière claire et interactive, en cohérence avec la stack frontend retenue. 

## **Chapitre 5 : Analyse conceptuelle** 

L’analyse conceptuelle permet de définir les principaux concepts du système, les acteurs concernés et les relations entre les différentes entités afin de structurer les données et de préparer la conception de la plateforme de gestion de parc automobile. 

### **5.1. Désignation des rôles de l’équipe Scrum** 

Dans le cadre de ce projet, la méthodologie Scrum est utilisée afin d’organiser le développement de la plateforme par sprints. Les rôles sont répartis entre les différents intervenants afin d’assurer la bonne organisation, le suivi et la validation du projet. Le tableau 21 présente désignation des rôles de l’équipe Scrum. 

Tableau 21. Désignation des rôles de l’équipe Scrum 

|Rôle Scrum|Responsable|Principales responsabilités|
|---|---|---|
|Product Owner|Responsable métier / encadrant|Identifier les besoins, définir les priorités et<br>valider les fonctionnalités développées.|
|Scrum Master|Stagiaire<br>/<br>développeur|Organiser les sprints, suivre l’avancement et<br>veiller au respect de la méthodologie Scrum.|
|Développeur|Stagiaire|Analyser, concevoir, développer, tester et<br>intégrer les différentes fonctionnalités de la<br>plateforme.|
|Encadreur|Encadrant technique|Accompagner le stagiaire, fournir les|
|professionnel||informations nécessaires et valider les<br>résultats au niveau fonctionnel.|
|Encadreur|Enseignant / encadrant pédagogique|Assurer le suivi académique et orienter le|
|pédagogique||stagiaire dans la réalisation du mémoire.|



Dans ce projet, le **Product Owner** représente les besoins fonctionnels de la gestion de flotte et de location, tandis que le stagiaire assure principalement les responsabilités de **Scrum Master et de Développeur**. Cette organisation est adaptée au contexte d’un projet réalisé individuellement. 

- 34 - 

### **5.2. Étapes de l’élaboration du Product Backlog** 

Pour le projet de conception et de développement de la plateforme de gestion de parc automobile et de location de véhicules, le Product Backlog a été élaboré à partir des besoins identifiés lors de l’analyse de l’existant et des objectifs fonctionnels de la solution. Il regroupe les fonctionnalités nécessaires à la centralisation des données, à la gestion des workflows métier, au suivi de l’activité et à l’assistance intelligente. 

Les besoins ont été regroupés en domaines fonctionnels : mise en place de l’environnement et migration vers MongoDB ; authentification et gestion des utilisateurs/rôles ; gestion des véhicules, catégories et conducteurs ; gestion des réservations et de leur cycle de vie ; contrats, facturation et paiements ; tableau de bord, alertes, insights et recommandations ; assistant IA capable de calculer des statistiques sur toutes les données de la plateforme ; base de connaissances documentaire (RAG) avec import de documents et réponses fondées sur leur contenu, sans API externe. 

Ces besoins ont ensuite été transformés en User Stories, priorisées selon leur importance (socle technique et métier, puis fonctionnalités intelligentes) et réparties progressivement dans les sprints. 

Le Product Backlog obtenu constitue ainsi la liste de référence des fonctionnalités à développer pour réaliser la plateforme. Le tableau 22 présente étapes d’élaboration du Product Backlog du projet. 

- 35 - 

Tableau 22. Étapes d’élaboration du Product Backlog du projet 

|Étape|Application au projet|
|---|---|
|Identification des besoins|Identifier les besoins de gestion de flotte, de réservations,<br>de conducteurs, de contrats/facturation/paiements et de suivi.|
|Définition<br>des|Définir les fonctionnalités de gestion métier, tableau de bord,|
|fonctionnalités|assistant IA (calculs/statistiques) et RAG local sur documents.|
|Création des User Stories|Transformer chaque besoin en User Story adaptée aux<br>utilisateurs de la plateforme.|
|Priorisation|Prioriser le socle (données, auth, réservations, facturation)<br>puis les fonctionnalités d’assistance intelligente (IA, RAG).|
|Estimation|Évaluer la complexité et l’effort nécessaires pour réaliser<br>chaque User Story.|
|Répartition en sprints|Organiser les User Stories dans les sprints selon les<br>dépendances techniques et fonctionnelles.|
|Validation et évolution|Vérifier les fonctionnalités réalisées, exécuter les tests et<br>mettre à jour le Backlog selon les retours.|



### **5.3. Product Backlog** 

Le Product Backlog regroupe l’ensemble des fonctionnalités prévues pour la réalisation de la plateforme de gestion de parc automobile et de location de véhicules. Chaque élément est évalué selon son importance, son estimation en jours et le résultat attendu lors de sa démonstration. Le tableau 23 présente product Backlog du projet. 

- 36 - 

Tableau 23. Product Backlog du projet 

|ID_Item|Titre|Importance<br>(1-5)|Estimation<br>(jours)|Démonstration|
|---|---|---|---|---|
|US01|Mise en place<br>technique et<br>migration MongoDB|5|4|Backend connecté à MongoDB,<br>modèles et seed fonctionnels|
|US02|Site vitrine public|4|2|Page d’accueil de présentation des services,<br>CTA inscription/connexion|
|US03|Authentification<br>et connexion sécurisée|5|3|Connexion JWT, contrôles d’accès,<br>protection des routes|
|US04|Inscription et vérification<br>de compte par email|5|4|Création de compte, code à 6 chiffres par email,<br>activation/validation avant connexion|
|US05|Gestion des utilisateurs<br>et des rôles|5|3|Gestion des comptes, activation/désactivation<br>et attribution des rôles par l’admin|
|US06|Gestion des véhicules<br>et catégories|5|4|CRUD véhicules/catégories, disponibilité,<br>cohérence des statuts|
|US07|Gestion des<br>conducteurs|4|3|Gestion des profils, disponibilité,<br>missions et contrôles métier|
|US08|Gestion des réservations<br>et contrats|5|5|Cycle de vie complet, contrôles,<br>génération/consultation/signature de contrat|
|US09|Facturation et paiements<br>(workflow complet)|5|5|Factures, reçus, auto-facture à validation,<br>paiement client par numéro de transaction en attente<br>puis validation/rejet admin|
|US10|Tableau de bord,<br>graphiques et analytiques|5|4|KPI, visualisations (Recharts),<br>analytiques avancées et panneau opérationnel|
|US11|Notifications et emails<br>automatiques|5|4|Notifications in-app et emails<br>(compte, réservations, facturation, paiements)|
|US12|Automatisations et rappels<br>intelligents|4|3|Rappels proactifs, déduplication,<br>déclenchements métier automatisés|
|US13|Insights, santé de flotte,<br>prévisions et recommandations|5|4|Analyses intelligentes locales<br>et recommandations de véhicules|
|US14|Assistant IA et statistiques|5|5|Réponses en langage naturel, calculs/statistiques,<br>santé/prévisions sur les données|
|US15|Base de connaissances<br>et RAG local|5|5|Import/gestion de documents,<br>recherche et réponses fondées avec sources|
|US16|Expérience utilisateur,<br>tests et documentation|4|4|UI redesign (assistant, modales), corrections,<br>tests et documentation à jour|



### **5.4. Sprint Backlog** 

Le Sprint Backlog représente l’ensemble des User Stories et des tâches sélectionnées dans le Product Backlog pour être réalisées au cours de chaque sprint. Dans le cadre du projet, 

- 38 - 

il permet de planifier le travail de développement, de suivre l’avancement des fonctionnalités et de livrer progressivement les différents modules de la plateforme. Les sprints couvrent la mise en place de l’architecture et la migration vers MongoDB, la gestion des données métier et des workflows (réservations, facturation), le tableau de bord et les aides à la décision, puis l’assistant IA (statistiques sur toutes les données) et le RAG local, avant la phase de tests et de documentation. 

### **5.4.1. Travail à faire par release/sprint** 

Cette section présente la répartition globale des fonctionnalités à développer au cours des différents sprints. Elle permet d’identifier les principaux objectifs de chaque itération ainsi que les modules livrés progressivement. Le tableau 24 présente répartition du travail par sprint. 

Tableau 24. Répartition du travail par sprint 

|Sprint|Objectif principal|Modules / User Stories|Résultat attendu|
|---|---|---|---|
|Sprint 1|Socle technique et MongoDB|US01, environnement, modèles|Backend opérationnel sur MongoDB|
|Sprint 2|Accès public et authentification|US02, US03, US04|Site vitrine, inscription/vérification email,<br>connexion sécurisée|
|Sprint 3|Gestion des comptes et données métier|US05, US06, US07|Gestion utilisateurs/rôles, véhicules/catégories,<br>conducteurs|
|Sprint 4|Réservations, contrats et facturation|US08, US09|Cycle complet de réservation/contrats,<br>facturation et paiements (dont validation admin)|
|Sprint 5|Pilotage et visualisation|US10, US13|Dashboard, graphiques, analytiques,<br>insights/santé/prévisions/recommandations|
|Sprint 6|Notifications et automatisations|US11, US12|Emails/notifications automatiques,<br>rappels intelligents et automatisations métier|
|Sprint 7|Assistant IA et RAG|US14, US15|Assistant IA (statistiques/santé/prévisions)<br>et réponses fondées sur documents avec sources|
|Sprint 8|UX, tests et finalisation|US16|UI améliorée (assistant, modales), corrections,<br>tests et documentation à jour|



- 39 - 

### **5.4.2. Planification détaillée des sprints** 

### **a) Sprint 1 – Cadrage, besoins et architecture** 

Le tableau 25 présente Sprint 1 – Cadrage, besoins et architecture. 

Tableau 25. Sprint 1 – Cadrage, besoins et architecture 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Analyse des besoins|Étude de l’existant et identification<br>des besoins métier|2 j|Développeur|Liste des besoins|
|Architecture et environnement|Choix de la stack (React/Vite, Node/Express,<br>MongoDB) et configuration|2 j|Développeur|Architecture et environnement|
|Migration socle données|Mise en place de Mongoose, modèles et<br>connexion MongoDB|2 j|Développeur|Socle technique fonctionnel|



- 40 - 

### **b) Sprint 2 – Authentification et gestion des utilisateurs** 

Le tableau 26 présente Sprint 2 – Authentification et gestion des utilisateurs. 

Tableau 26. Sprint 2 – Authentification et gestion des utilisateurs 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Authentification|Mise en place de la connexion sécurisée<br>(JWT, hachage des mots de passe)|2 j|Développeur|Module de connexion|
|Gestion des rôles|Attribution des rôles (admin, gestionnaire,<br>personnel, conducteur) et contrôle d’accès|2 j|Développeur|Contrôle d’accès|
|Gestion des comptes|Création et gestion des utilisateurs|1 j|Développeur|Gestion des comptes|



### **c) Sprint 3 – Gestion et préparation des données métier** 

Le tableau 27 présente Sprint 3 – Gestion et préparation des données métier. 

Tableau 27. Sprint 3 – Gestion et préparation des données métier 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Gestion des véhicules|Gestion des véhicules et catégories (CRUD,<br>consultation)|3 j|Développeur|Modules véhicules/catégories|
|Gestion des conducteurs|Gestion des profils conducteurs|2 j|Développeur|Module conducteurs|
|Données de référence|Préparation/seed des données et<br>vérification de cohérence|2 j|Développeur|Données initiales opérationnelles|



- 41 - 

### **d) Sprint 4 – Réservations, contrats et facturation** 

Le tableau 28 présente Sprint 4 – Réservations, contrats et facturation. 

Tableau 28. Sprint 4 – Réservations, contrats et facturation 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Gestion des réservations|Création, validation/refus et suivi du<br>cycle de vie des réservations|3 j|Développeur|Module réservations|
|Contrats et facturation|Génération/gestion des contrats et factures|2 j|Développeur|Modules contrats/factures|
|Paiements|Enregistrement des paiements et suivi des<br>encaissements/soldes|2 j|Développeur|Module paiements|



### **e) Sprint 5 – Tableau de bord, insights et recommandations** 

Le tableau 29 présente Sprint 5 – Tableau de bord, insights et recommandations. 

Tableau 29. Sprint 5 – Tableau de bord, insights et recommandations 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Tableau de bord|Affichage des indicateurs clés de l’activité|3 j|Développeur|Dashboard|
|Insights et alertes|Mise en évidence des points d’attention<br>(disponibilité, échéances, encaissements)|2 j|Développeur|Insights opérationnels|
|Recommandations|Suggestion de véhicules adaptés aux critères<br>de réservation|2 j|Développeur|Recommandations véhicules|



- 42 - 

### **f) Sprint 6 – Assistant IA et statistiques** 

Le tableau 30 présente Sprint 6 – Assistant IA et statistiques. 

Tableau 30. Sprint 6 – Assistant IA et statistiques 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Assistant IA données|Réponses aux questions avec calculs et<br>statistiques sur toutes les données<br>(réservations, factures, recettes, %)|4 j|Développeur|Assistant IA statistique|
|Réponses conversationnelles|Formulation de réponses directes et naturelles<br>aux questions métier|2 j|Développeur|Réponses IA améliorées|
|Intégration interface|Intégration de l’assistant dans l’interface<br>utilisateur|1 j|Développeur|Assistant accessible dans l’UI|



### **g) Sprint 7 – Base de connaissances et RAG** 

Le tableau 31 présente Sprint 7 – Base de connaissances et RAG. 

Tableau 31. Sprint 7 – Base de connaissances et RAG 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Base de connaissances|Import, listing et suppression de documents<br>(PDF, TXT, MD, etc.)|2 j|Développeur|Gestion des documents RAG|
|Indexation et recherche|Extraction, découpage et recherche lexicale<br>locale sur les documents|3 j|Développeur|Pipeline RAG local|
|Réponses fondées|Génération de réponses appuyées sur les<br>documents avec affichage des sources|2 j|Développeur|Réponses RAG avec sources|



- 43 - 

### **h) Sprint 8 – Tests, documentation et finalisation** 

Le tableau 32 présente Sprint 8 – Tests, documentation et finalisation. 

Tableau 32. Sprint 8 – Tests, documentation et finalisation 

|Tâche|Description|Durée|Responsable|Livrable|
|---|---|---|---|---|
|Tests et corrections|Exécution des tests backend, correction des<br>anomalies et stabilisation|3 j|Développeur|Plateforme stabilisée|
|Documentation|Mise à jour de la documentation technique<br>et des fichiers du projet (dont data/*.md)|2 j|Développeur|Documentation à jour|
|Finalisation|Ajustements finaux et préparation de la<br>version finale/démo|1 j|Développeur|Version finale|



- 44 - 
### **5.5. Dictionnaire des données** 

Le dictionnaire des données décrit les principales entités manipulées par la plateforme ainsi que leurs attributs. Il constitue une base de référence pour la modélisation et l’implémentation de la base de données. Le tableau 33 présente dictionnaire des données. 

Tableau 33. Dictionnaire des données 

|Entité|Attribut|Type|Description|Contraintes|
|---|---|---|---|---|
|Utilisateur (User)|id|Numérique|Identifiant de l’utilisateur|PK, unique|
||role_id|Numérique|Référence du rôle|FK|
||first_name / last_name|Texte|Nom et prénom|Obligatoire|
||email|Texte|Adresse e-mail|Unique|
||password_hash|Texte|Mot de passe haché|Obligatoire|
||active|Booléen/Num.|Statut du compte (activé/désactivé)|Défaut selon création|
||email_verified|Booléen/Num.|Email vérifié (compte validé)|Requis pour accès|
||verification_code|Texte|Code de vérification (6 chiffres)|Temporaire|
||verification_expires_at|Date/heure|Expiration du code de vérification|Temporaire|
|Rôle (Role)|id|Numérique|Identifiant du rôle|PK|
||name|Texte|Nom du rôle (admin, manager, staff, driver)|Unique|
|Véhicule (Vehicle)|id|Numérique|Identifiant du véhicule|PK|
||registration|Texte|Immatriculation|Unique|
||brand / model|Texte|Marque et modèle|Obligatoire|
||category_id|Numérique|Catégorie du véhicule|FK|
||seats|Numérique|Nombre de places|-|
||daily_rate|Numérique|Tarif journalier|-|
||status|Texte|Statut (disponible, maintenance, etc.)|-|
||mileage|Numérique|Kilométrage|-|
|Catégorie (VehicleCategory)|id|Numérique|Identifiant de catégorie|PK|
||name|Texte|Nom de la catégorie|Unique|
|Conducteur (Driver)|id|Numérique|Identifiant du conducteur|PK|
||user_id|Numérique|Compte utilisateur associé (optionnel)|FK|
||license_number|Texte|Numéro de permis|Unique|
||license_expiry|Date|Date d’expiration du permis|-|
||status|Texte|Disponibilité|-|



- 45 - 

|Réservation (Reservation)|id|Numérique|Identifiant de la réservation|PK|
|---|---|---|---|---|
||user_id|Numérique|Demandeur|FK|
||vehicle_id|Numérique|Véhicule affecté|FK|
||driver_id|Numérique|Conducteur affecté (optionnel)|FK|
||start_at / end_at|Date/heure|Période de réservation|Obligatoire|
||destination / purpose|Texte|Destination et motif|-|
||status|Texte|Statut (pending, validated, etc.)|-|
|Contrat (Contract)|id|Numérique|Identifiant du contrat|PK|
||number|Texte|Numéro du contrat|Unique|
||reservation_id|Numérique|Réservation associée|FK, unique|
||issued_at / signed_at|Date/heure|Dates d’émission/signature|-|
|Facture (Invoice)|id|Numérique|Identifiant de la facture|PK|
||number|Texte|Numéro de facture|Unique|
||reservation_id|Numérique|Réservation associée|FK, unique|
||days / unit_price|Numérique|Durée et tarif unitaire|-|
||discount / total|Numérique|Remise et total|-|
||paid_amount|Numérique|Montant encaissé validé/suivi|-|
||status|Texte|Statut (unpaid, partial, paid, cancelled, etc.)|-|
|Paiement (Payment)|id|Numérique|Identifiant du paiement|PK|
||receipt_number|Texte|Numéro de reçu (généré à la validation)|Unique si présent|
||invoice_id|Numérique|Facture associée|FK|
||amount|Numérique|Montant du paiement|Obligatoire|
||method|Texte|Moyen de paiement|-|
||reference|Texte|Numéro de transaction/référence|-|
||status|Texte|Statut (pending, validated, rejected)|Défaut validated (historique)|
||paid_at|Date/heure|Date de soumission/paiement|-|
||validated_by / validated_at|Num./Date-heure|Validation/rejet par admin (si applicable)|-|
|Notification (Notification)|id|Numérique|Identifiant de la notification|PK|
||user_id|Numérique|Utilisateur destinataire|FK|
||type|Texte|Type/catégorie (info, action, réservation, facturation, etc.)|-|
||title / message|Texte|Titre et contenu|Obligatoire|
||link|Texte|Lien de navigation associé (optionnel)|-|
||is_read|Booléen/Num.|État de lecture|Défaut non lu|
|Maintenance (VehicleMaintenance)|id|Numérique|Identifiant de l’opération|PK|
||vehicle_id|Numérique|Véhicule concerné|FK|
||type / maintenance_date|Texte/Date|Type et date d’entretien|-|
||cost|Numérique|Coût|-|
||next_date|Date|Prochaine échéance (optionnel)|-|
|Document RAG (KnowledgeDocument)|id|Numérique|Identifiant du document|PK|
||title / filename|Texte|Titre et nom de fichier|-|
||mime / size|Texte/Num.|Type et taille|-|
||text|Texte|Contenu textuel extrait|-|
||chunks|Liste|Segments indexés pour la recherche|-|
||uploaded_by|Numérique|Utilisateur ayant importé le document|FK|



- 46 - 

Les entités ci-dessus représentent les concepts principaux de la plateforme (utilisateurs, flotte, réservations, facturation, maintenance et base de connaissances). Les relations entre elles (références par identifiants) permettent d’assurer la cohérence des données et de supporter les calculs, statistiques et fonctionnalités d’assistance intelligente. 

- 47 - 

### **5.6. Règles de gestion** 

Les règles de gestion définissent les contraintes et principes fonctionnels qui encadrent le comportement de la plateforme. Elles garantissent la cohérence des traitements et la fiabilité des informations produites. 

- **RG01 – Authentification, vérification et rôles :** l’accès à l’espace applicatif requiert un compte authentifié, actif et vérifié. L’inscription publique crée un compte non vérifié ; la validation par **code email à 6 chiffres** (durée limitée) active le compte. L’accès aux fonctionnalités dépend du rôle (administrateur, gestionnaire, utilisateur, conducteur) et les opérations sensibles sont réservées aux profils autorisés ; l’administrateur peut affecter/modifier les rôles.
- **RG02 – Unicité et intégrité :** les identifiants métier (e-mail, immatriculation, numéro de permis, numéros de documents/références) doivent être uniques et cohérents.
- **RG03 – Disponibilité des ressources :** une réservation ne peut être créée/validée/démarrée que si le véhicule (et le conducteur le cas échéant) est disponible sur la période demandée et compatible avec les contraintes (état, capacité, conformité).
- **RG04 – Cycle de vie des réservations :** une réservation suit un workflow contrôlé (en attente, validée, refusée, annulée, en cours, terminée) avec des transitions autorisées et des contrôles métier (affectations, cohérence des statuts, conditions de démarrage/clôture).
- **RG05 – Contrats et facturation :** les contrats et factures sont associés aux réservations selon les règles métier ; une facture peut être générée automatiquement à la validation de la réservation (idempotente, configurable). Les montants (jours, tarif, remise, total, solde) sont calculés de manière cohérente.
- **RG06 – Paiements, validation et encaissements :** un client peut soumettre un paiement de facture en fournissant un **numéro de transaction/référence** ; le paiement reste **en attente** et n’impacte pas le solde tant qu’il n’est pas **validé par un administrateur** (génération du reçu à la validation) ou rejeté. Les paiements validés (y compris ceux enregistrés directement par le personnel) sont rattachés aux factures et le suivi du montant encaissé/solde reste cohérent.
- **RG07 – Maintenance et échéances :** les entretiens et échéances (assurance, contrôle technique, permis, etc.) sont suivis pour anticiper les risques ; les alertes d’entretien s’appuient sur le dernier entretien pertinent et la mise en maintenance est bloquée si elle entre en conflit avec des réservations actives/validées.
- **RG08 – Statistiques, IA et calculs :** les indicateurs (KPI, graphiques, santé de flotte, prévisions, totaux, recettes, soldes, pourcentages) et les réponses de l’assistant sont calculés localement à partir des données réelles de la plateforme, en respectant le périmètre d’accès de l’utilisateur.
- **RG09 – Base de connaissances (RAG) :** seuls les utilisateurs autorisés peuvent importer ou supprimer des documents ; les réponses RAG doivent s’appuyer sur le contenu des documents indexés et indiquer les sources associées lorsque disponibles.
- **RG10 – Notifications, automatisations et traçabilité :** les événements importants (comptes, réservations, facturation, paiements soumis/validés/rejetés, rappels) génèrent des notifications in-app et/ou des emails automatiques (non bloquants, avec simulation si SMTP absent). Les opérations importantes doivent rester traçables pour faciliter le contrôle et le suivi. 

- 48 - 

### **5.7. Modèle du domaine** 

Le modèle du domaine représente les principaux concepts métier de la plateforme et leurs relations : utilisateurs et rôles, véhicules et catégories, conducteurs, réservations, contrats, factures, paiements, maintenances et documents de la base de connaissances. Il met en évidence les liens structurants (une réservation concerne un véhicule et un demandeur, peut générer un contrat et une facture, une facture reçoit des paiements, un véhicule fait l’objet de maintenances). 

La figure 2 présente modèle du domaine de la plateforme. 

<!-- Start of picture text -->
(Modèle conceptuel illustrant les entités principales : Utilisateur, Rôle, Véhicule, Catégorie, Conducteur, Réservation, Contrat, Facture, Paiement, Maintenance, Document RAG et leurs relations.)
<!-- End of picture text -->

Figure 2. Modèle du domaine de la plateforme 

- 49 - 

### **5.8. Diagramme de classe de conception pour chaque sprint** 

Cette section présente l’évolution du modèle de classes au fil des sprints, depuis la mise en place des éléments d’authentification jusqu’à l’intégration des modules de facturation, d’assistant IA et de gestion documentaire (RAG). Les figures suivantes illustrent les principales classes et relations introduites à chaque étape. 

La figure 3 présente diagramme de classe de conception du Sprint 1. 

<!-- Start of picture text -->
(Sprint 1 : architecture générale, configuration, entités de base et structure applicative.)
<!-- End of picture text -->

Figure 3. Diagramme de classe de conception du Sprint 1 

- 50 - 

La figure 4 présente diagramme de classe de conception du Sprint 2. 

<!-- Start of picture text -->
(Sprint 2 : Utilisateur, Rôle, authentification et gestion des accès.)
<!-- End of picture text -->

Figure 4. Diagramme de classe de conception du Sprint 2 

- 51 - 

La figure 5 présente diagramme de classe de conception du Sprint 3. 

<!-- Start of picture text -->
(Sprint 3 : Véhicule, Catégorie, Conducteur, Réservation et relations principales.)
<!-- End of picture text -->

Figure 5. Diagramme de classe de conception du Sprint 3 

- 52 - 

La figure 6 présente diagramme de classe de conception du Sprint 4. 

<!-- Start of picture text -->
(Sprint 4 : services de tableau de bord, indicateurs et agrégations de données.)
<!-- End of picture text -->

Figure 6. Diagramme de classe de conception du Sprint 4 

- 53 - 

La figure 7 présente diagramme de classe de conception du Sprint 5. 

<!-- Start of picture text -->
(Sprint 5 : Contrat, Facture, Paiement et services de facturation.)
<!-- End of picture text -->

Figure 7. Diagramme de classe de conception du Sprint 5 

- 54 - 

La figure 8 présente diagramme de classe de conception du Sprint 6. 

<!-- Start of picture text -->
(Sprint 6 : Assistant IA, services de statistiques, base de connaissances et composants RAG.)
<!-- End of picture text -->

Figure 8. Diagramme de classe de conception du Sprint 6 

- 55 - 

La figure 9 présente diagramme de classe de conception du Sprint 7. 

<!-- Start of picture text -->
(Sprint 7 : génération/consultation de documents, contrôles et éléments de validation.)
<!-- End of picture text -->

Figure 9. Diagramme de classe de conception du Sprint 7 

- 56 - 

La figure 10 présente diagramme de classe de conception du Sprint 8. 

<!-- Start of picture text -->
(Sprint 8 : consolidation, optimisation et vue finale des composants.)
<!-- End of picture text -->

Figure 10. Diagramme de classe de conception du Sprint 8 

### **5.9. Diagramme de classe de conception globale** 

Le diagramme de classe global synthétise l’ensemble des classes métier et techniques de la plateforme ainsi que leurs relations. Il regroupe les modules de gestion des utilisateurs, de la flotte, des réservations, de la facturation, des maintenances et de l’assistant IA/RAG. 

La figure 11 présente diagramme de classe de conception globale. 

<!-- Start of picture text -->
(Vue globale des classes : User, Role, Vehicle, VehicleCategory, Driver, Reservation, Contract, Invoice, Payment, VehicleMaintenance, KnowledgeDocument et services associés.)
<!-- End of picture text -->

Figure 11. Diagramme de classe de conception globale 

- 57 - 

### **5.10. Diagramme de paquetage** 

Le diagramme de paquetage illustre l’organisation logique de l’application en modules (frontend, API/routes, contrôleurs, services, modèles, utilitaires), facilitant la séparation des responsabilités et la maintenabilité. 

La figure 12 présente diagramme de paquetage de la plateforme. 

<!-- Start of picture text -->
(Paquetages principaux : Frontend React/Vite, Backend Express (routes, controllers, services, models, utils/middlewares), Base MongoDB.)
<!-- End of picture text -->

Figure 12. Diagramme de paquetage de la plateforme 

### **5.11. Diagramme de déploiement** 

Le diagramme de déploiement décrit la répartition des composants de la plateforme sur les nœuds d’exécution : navigateur client, serveur d’application (API Node.js/Express et interface web), et serveur de base de données MongoDB. Les échanges s’effectuent via HTTP/HTTPS (API REST et ressources frontend). 

La figure 13 présente diagramme de déploiement de la plateforme. 

<!-- Start of picture text -->
(Déploiement : Client (navigateur) <-> Serveur applicatif (Frontend React/Vite + Backend Express/Node.js) <-> Serveur MongoDB.)
<!-- End of picture text -->

Figure 13. Diagramme de déploiement de la plateforme 

- 58 - 

# **Partie III — Réalisation** 

- 63 - 

## **Chapitre 6. Mise en place de l’environnement de** 

## **développement** 

Ce chapitre présente les outils et les technologies utilisés pour réaliser la plateforme. Il décrit également la configuration de l’environnement de développement ainsi que l’architecture générale retenue pour assurer la communication entre les différentes composantes de l’application. 

### **6.1. Installation et configuration des outils** 

La réalisation de la plateforme nécessite la mise en place d’un environnement adapté au développement frontend, backend, à la gestion de la base de données et à l’intégration des fonctionnalités d’assistance intelligente (calculs/statistiques et RAG local). Les principaux outils utilisés sont installés et configurés afin de permettre le développement, les tests et l’exécution de l’application. 

Les principaux outils utilisés sont notamment Visual Studio Code pour l’édition du code source, Node.js pour l’exécution JavaScript côté serveur et le développement de l’interface (React avec Vite), Express.js et Mongoose pour le backend et l’accès aux données, MongoDB pour la gestion de la base, ainsi que Git et GitHub pour la gestion des versions. Des bibliothèques complémentaires (jsonwebtoken, bcryptjs, multer, pdf-parse, express-rate-limit) sont utilisées pour la sécurité, l’import de documents et la mise en œuvre du RAG local. PlantUML est également utilisé pour la modélisation et l’organisation visuelle de la conception. 

### **6.1.1. Installation de Visual Studio Code** 

Visual Studio Code est utilisé comme environnement de développement pour écrire, organiser et modifier les différents fichiers du projet. Il permet également d’utiliser des extensions facilitant le développement avec JavaScript/Node.js, React, Git et les technologies utilisées par la 

- 64 - 

plateforme. [11] La figure 14 présente installation de Visual Studio Code. 



<!-- Start of picture text -->
Visual Studio Code - éditeur de code utilisé pour le développement du frontend (React/Vite) et du backend (Node.js/Express).
<!-- End of picture text -->

_Figure 14. Installation de Visual Studio Code_ 

### **6.1.2. Installation de Node.js et du frontend (React + Vite)** 

Node.js fournit l’environnement d’exécution nécessaire aux outils de développement JavaScript. Le frontend est développé avec **React** et **Vite**, utilisés pour construire les pages, composants et l’interface utilisateur réactive de la plateforme. [12] [18] [19] La figure 15 présente l’installation de Node.js et la mise en place du frontend React/Vite. 

- 65 - 



<!-- Start of picture text -->
Installation de Node.js (LTS) et initialisation du frontend React avec Vite (npm create vite, npm install, npm run dev).
<!-- End of picture text -->

Figure 15. Installation de Node.js et du frontend (React/Vite) 

### **6.1.3. Installation et configuration du backend (Node.js + Express)** 

Le backend est développé avec **Node.js** et **Express.js** afin de fournir les API REST, gérer l’authentification (JWT), appliquer les règles métier (réservations, facturation, paiements, automatisations) et exposer les services d’assistance intelligente locale (statistiques, santé/prévisions, recommandations, RAG). [12] [13] La figure 16 présente la mise en place du backend Node.js/Express. 

- 66 - 



<!-- Start of picture text -->
Mise en place du backend Node.js/Express : initialisation du projet (npm init), installation des dépendances (express, mongoose, jsonwebtoken, bcryptjs, multer, pdf-parse, etc.) et lancement du serveur (npm run dev).
<!-- End of picture text -->

Figure 16. Mise en place du backend (Node.js/Express) 

### **6.1.4. Installation et configuration de MongoDB** 

MongoDB est utilisé comme système de gestion de base de données de la plateforme. Il permet de stocker les informations relatives aux utilisateurs, aux véhicules, aux conducteurs, aux réservations, aux contrats, aux factures, aux paiements, aux maintenances et aux documents de la base de connaissances. [14] La figure 17 présente installation et configuration de MongoDB. 

- 67 - 



<!-- Start of picture text -->
Installation de MongoDB (Community Server) et configuration de la connexion via la variable d’environnement MONGODB_URI (ex. mongodb://localhost:27017/parc_auto).
<!-- End of picture text -->

Figure 17. Installation et configuration de MongoDB 

### **6.1.5. Installation des bibliothèques d’analyse et de Machine Learning** 

Des bibliothèques et services complémentaires sont intégrés au backend pour l’assistant IA local et le RAG : Multer pour l’import de fichiers, pdf-parse pour l’extraction de texte des documents PDF, ainsi que des modules de calcul/statistiques et de recherche lexicale implémentés en JavaScript. Ces composants permettent de répondre aux questions sur les données de la plateforme et sur les documents importés sans API d’IA externe. La figure 18 présente installation des bibliothèques d’analyse et de Machine Learning. 

- 68 - 



<!-- Start of picture text -->
Installation des bibliothèques backend pour l’assistant IA local et le RAG : multer (import de fichiers), pdf-parse (extraction de texte PDF) et implémentation des services de calcul/statistiques et de recherche lexicale en JavaScript.
<!-- End of picture text -->

Figure 18. Installation des bibliothèques d’analyse et de Machine Learning 

### **6.1.6. Configuration de Git et GitHub** 

Git est utilisé pour assurer le suivi des différentes versions du code source. GitHub permet de conserver le projet dans un dépôt distant et de faciliter la sauvegarde, la collaboration et la gestion des différentes versions de l’application. [16] La figure 19 présente configuration de Git et GitHub. 

- 69 - 



<!-- Start of picture text -->
Configuration de Git (git init, commits) et utilisation d’un dépôt distant pour le versionnement et la sauvegarde du projet.
<!-- End of picture text -->

Figure 19. Configuration de Git et GitHub 

### **6.1.7. Accès et configuration de l’outil de modélisation** 

PlantUML a été utilisé pour réaliser les diagrammes de conception du projet à partir d’un code textuel. Cet outil permet de représenter visuellement les éléments du système, notamment les classes, leurs attributs, leurs méthodes et leurs relations. Il facilite également la modification et la mise à jour des diagrammes grâce à l’édition du code. Accessible en ligne depuis un navigateur web, PlantUML ne nécessite pas l’installation d’un logiciel local. Il intervient ainsi dans la phase de modélisation et de préparation de la solution. 

- 70 - 



<!-- Start of picture text -->
Utilisation de PlantUML (éditeur/web) pour produire les diagrammes UML (cas d’utilisation, classes, séquences, déploiement, etc.).
<!-- End of picture text -->

Figure 20. Installation et configuration de PlantUML 

### **6.2. Architecture de l’application** 

L’architecture de l’application décrit l’organisation des principales composantes techniques de la plateforme et les échanges entre elles. La solution adopte une architecture séparant l’interface utilisateur, les services backend, la base de données et les traitements d’assistance intelligente. 

Le frontend développé avec React et Vite assure l’affichage des interfaces et l’interaction avec les utilisateurs. Le backend développé avec Node.js et Express.js fournit les API REST nécessaires à la gestion des données, aux traitements métier (réservations, contrats, facturation, paiements), aux calculs/statistiques et aux fonctionnalités d’assistant IA (réponses sur les données et RAG local). 

MongoDB assure le stockage des données de la plateforme via Mongoose. Les services internes d’IA implémentent les calculs et statistiques (totaux, recettes, soldes, pourcentages) à partir des données réelles, ainsi que le pipeline RAG local (extraction de texte, découpage, indexation, recherche lexicale et génération de réponses fondées sur les documents importés) sans API externe. 

La figure 21 présente architecture de l’application. 

- 71 - 



<!-- Start of picture text -->
Architecture : Navigateur (React/Vite) <-> API REST (Node.js/Express, contrôleurs/services, auth JWT, assistant IA & RAG) <-> Base de données MongoDB (Mongoose). Documents importés stockés/indexés pour le RAG.
<!-- End of picture text -->

Figure 21. Architecture de l’application 

- 72 - 

## **Chapitre 7. Développement de l’application** 

Ce chapitre présente la réalisation concrète de la plateforme de gestion de parc automobile et de location de véhicules. Il décrit la création de la base de données, le développement des principales fonctionnalités ainsi que la présentation de l’application réalisée. 

### **7.1. Création de la base de données** 

La base de données constitue un élément essentiel de la plateforme, car elle permet de stocker et d’organiser les informations utilisées par les différents traitements de l’application. MongoDB a été retenu pour assurer la gestion des données relatives aux utilisateurs, aux véhicules, aux conducteurs, aux réservations, aux contrats, aux factures, aux paiements, aux maintenances et aux fonctionnalités d’assistance intelligente (documents RAG). 

La base de données utilisée pour le projet est nommée parc_auto (ou selon la configuration MONGODB_URI). Les différentes collections sont créées selon les besoins fonctionnels définis lors de l’analyse et de la conception. 

La figure 22 présente création de la base de données. 



<!-- Start of picture text -->
Création de la base de données MongoDB (ex. parc_auto) et initialisation via la connexion Mongoose et le script de seed.
<!-- End of picture text -->

- 73 - 

Figure 22. Création de la base de données 

### **7.1.1. Création des collections** 

Les collections permettent de regrouper les informations de même nature dans la base MongoDB. Les principales collections utilisées concernent notamment les utilisateurs, les rôles, les véhicules, les catégories, les conducteurs, les réservations, les contrats, les factures, les paiements, les maintenances et les documents de la base de connaissances (RAG). 

La figure 23 présente collections de la base de données. 



<!-- Start of picture text -->
Collections principales : users, roles, vehicles, vehiclecategories, drivers, reservations, contracts, invoices, payments, vehiclemaintenances, knowledgedocuments, settings, etc.
<!-- End of picture text -->

Figure 23. Collections de la base de données 

### **7.1.2. Insertion des données** 

Après la création des collections, les données disponibles sont importées et enregistrées dans la base de données. Une étape de préparation permet de vérifier la structure des données, les types de valeurs et les éventuelles incohérences avant leur exploitation par les différents modules de la plateforme. La figure 24 présente exemple de données enregistrées dans MongoDB. 

- 74 - 



<!-- Start of picture text -->
Exemple de documents enregistrés : comptes utilisateurs, véhicules, réservations, factures/paiements et documents de la base de connaissances (chunks indexés).
<!-- End of picture text -->

Figure 24. Exemple de données enregistrées dans MongoDB 

### **7.2. Codage de l’application** 

Le développement de l’application est réalisé en séparant les différentes responsabilités du système. Le frontend est développé avec **React et Vite**, tandis que le backend repose sur **Node.js et Express.js** (avec MongoDB/Mongoose). Cette organisation permet de séparer l’interface utilisateur des traitements métiers, des automatisations, de l’analyse des données et des services d’intelligence artificielle locale. 

### **7.2.1. Développement du backend** 

Le backend regroupe les API et les traitements nécessaires au fonctionnement de la plateforme. Express.js permet de créer les différentes routes utilisées pour gérer l’authentification (inscription/vérification, connexion), les utilisateurs, les véhicules, les conducteurs, les réservations, les contrats, la facturation, les paiements (soumission client et validation admin), les notifications/automatisations/emails et les fonctionnalités d’assistant IA (statistiques, santé/prévisions, recommandations, RAG local). 

La figure 25 présente un extrait du code du backend (Node.js/Express). 

- 75 - 



<!-- Start of picture text -->
Extrait backend (Node.js/Express) : définition des routes API (authentification, réservations, facturation, assistant IA), contrôleurs et services métier.
<!-- End of picture text -->

Figure 25. Extrait du code du backend (Node.js/Express) 

### **7.2.2. Développement du frontend** 

Le frontend permet aux utilisateurs d’interagir avec les différentes fonctionnalités de la plateforme. Les interfaces sont développées avec **React et Vite** sous forme de composants réutilisables afin de faciliter l’organisation et la maintenance du code (site public, parcours d’authentification, tableaux de bord/graphiques, modules métier, assistant IA, etc.). 

La figure 26 présente un extrait du code du frontend (React/Vite). 

- 76 - 



<!-- Start of picture text -->
Extrait frontend (React/Vite) : composants/pages (tableau de bord, réservations, assistant IA), appels à l’API et gestion de l’état.
<!-- End of picture text -->

Figure 26. Extrait du code du frontend (React/Vite) 

### **7.2.3. Développement du tableau de bord** 

Le tableau de bord permet de présenter les principaux indicateurs de la flotte et de l’activité (véhicules, réservations, facturation, encaissements) sous forme de cartes, de tableaux et d’éléments de synthèse. Les données sont récupérées depuis le backend et affichées dynamiquement afin de faciliter leur consultation et leur interprétation. La figure 27 présente extrait du code du tableau de bord. 

- 77 - 



<!-- Start of picture text -->
Extrait du tableau de bord : affichage des indicateurs de flotte, réservations, facturation et insights intelligents.
<!-- End of picture text -->

Figure 27. Extrait du code du tableau de bord 

### **7.2.4. Développement des analyses** 

Les fonctionnalités d’analyse permettent de calculer automatiquement différents indicateurs à partir des données disponibles. Des services backend en JavaScript agrègent les données MongoDB pour produire totaux, répartitions, recettes, soldes et pourcentages, transmis au frontend et à l’assistant IA. La figure 28 présente extrait du code de traitement des données. 

- 78 - 



<!-- Start of picture text -->
Extrait des services d’analyse/statistiques (Node.js) : agrégation des données MongoDB, calcul des totaux, recettes, soldes, répartitions et pourcentages utilisés par l’assistant et le tableau de bord.
<!-- End of picture text -->

Figure 28. Extrait du code de traitement des données 

- 79 - 

### **7.2.5. Développement des fonctionnalités d’intelligence artificielle** 

Les fonctionnalités d’intelligence artificielle sont intégrées au backend afin d’exploiter les données de la plateforme : calculs et statistiques (réservations, factures, recettes, soldes, pourcentages), recommandations/insights et réponses en langage naturel. Ces traitements sont réalisés localement, sans API d’IA externe. 

Les résultats produits sont ensuite transmis à l’interface afin d’être présentés sous une forme compréhensible pour l’utilisateur. La figure 29 présente extrait du code du module d’intelligence artificielle. 

- 80 - 



<!-- Start of picture text -->
Extrait du module d’assistant IA local : interprétation des questions, calculs/statistiques sur les données de la plateforme (réservations, factures, recettes, pourcentages) et génération de réponses.
<!-- End of picture text -->

### Figure 29. Extrait du code du module d’intelligence artificielle 

- 81 - 

### **7.2.6. Développement de l’assistant IA et du RAG** 

L’assistant IA permet aux utilisateurs de poser des questions en langage naturel concernant les données disponibles. Le système RAG permet également de rechercher des informations pertinentes dans les documents autorisés avant de construire le contexte utilisé pour générer une réponse. 

Les réponses produites sont contrôlées afin de limiter les informations non vérifiées et de permettre l’identification des sources documentaires utilisées lorsque celles-ci sont disponibles. La figure 30 présente extrait du code de l’assistant IA et du système RAG. 



<!-- Start of picture text -->
Extrait du RAG local : extraction de texte (pdf-parse/multer), découpage en segments, indexation, recherche lexicale et composition de réponses fondées sur les documents avec sources, sans API externe.
<!-- End of picture text -->

Figure 30. Extrait du code de l’assistant IA et du système RAG 

- 82 - 

### **7.3. Présentation de l’application** 

Cette section présente les principales interfaces réalisées pour la plateforme de gestion de parc automobile et de location de véhicules. Les écrans sont organisés de manière à faciliter l’accès aux informations et aux fonctionnalités selon les rôles et les permissions des utilisateurs. 

### **7.3.1. Site vitrine et accès (accueil, inscription, vérification, connexion)** 

La plateforme propose un **site vitrine public** (page d’accueil) présentant les services, le fonctionnement et les points de contact, avec des accès vers la création de compte et la connexion. L’**inscription** permet à un utilisateur de créer un compte ; un **code de vérification à 6 chiffres** est envoyé par email et doit être saisi pour **valider/activer** le compte avant l’accès à l’espace applicatif. L’interface de **connexion** permet ensuite aux utilisateurs autorisés d’accéder à la plateforme (authentification JWT) selon leur rôle. L’administrateur peut attribuer/modifier les rôles des comptes validés. La figure 31 présente les interfaces d’accès (accueil, inscription/vérification et connexion). 



<!-- Start of picture text -->
Interfaces d’accès : site vitrine (services), création de compte, vérification par code email à 6 chiffres, puis connexion JWT et accès aux modules selon le rôle.
<!-- End of picture text -->

Figure 31. Interfaces d’accès (accueil, inscription, vérification et connexion) 

- 83 - 

### **7.3.2. Tableau de bord** 

Le tableau de bord constitue l’espace principal de consultation des indicateurs. Il présente notamment l’état de la flotte, les réservations, les indicateurs de facturation/encaissements et des insights sous forme d’éléments de synthèse, enrichis par des **graphiques** et des **analytiques avancées** (panneau opérationnel, KPIs). La figure 32 présente le tableau de bord de la plateforme. 



<!-- Start of picture text -->
Tableau de bord : indicateurs de la flotte, réservations, facturation/recettes, graphiques et panneaux d’insights/analytiques.
<!-- End of picture text -->

Figure 32. Tableau de bord de la plateforme 

- 84 - 

### **7.3.3. Gestion et analyse des véhicules et conducteurs** 

Cette interface permet de consulter et de gérer les informations relatives aux véhicules et aux conducteurs (état, disponibilité, caractéristiques, documents/échéances selon les cas). Des fonctions de recherche et de filtrage facilitent l’accès aux informations recherchées. La figure 33 présente interface de gestion des véhicules et conducteurs. 



<!-- Start of picture text -->
Gestion des véhicules/conducteurs : consultation, recherche, création et mise à jour des informations de la flotte et des conducteurs.
<!-- End of picture text -->

Figure 33. Interface de gestion des véhicules et conducteurs 

- 85 - 

### **7.3.4. Gestion des réservations** 

Cette interface permet de créer et de suivre les demandes de réservation, de consulter leurs statuts, de gérer les validations et de visualiser les informations associées (période, véhicule, conducteur, motif). La figure 34 présente interface de gestion des réservations. 



<!-- Start of picture text -->
Gestion des réservations : création de demandes, suivi des statuts, validation/refus, planning et consultation des détails.
<!-- End of picture text -->

Figure 34. Interface de gestion des réservations 

- 86 - 

### **7.3.5. Facturation et paiements** 

L’interface de facturation permet de suivre les factures, les montants facturés, les encaissements (recettes), les soldes restants et les paiements associés aux réservations. Elle prend en charge la **génération automatique de facture à la validation** d’une réservation (selon configuration) ainsi qu’un **workflow de paiement client** : le client soumet un paiement en saisissant uniquement un **numéro de transaction/référence** (paiement en attente, sans impact sur le solde), puis un **administrateur valide** (génération du reçu et mise à jour du solde/statut) ou **rejette** le paiement. Des notifications et emails automatiques accompagnent ces étapes (soumission, validation/reçu, rejet). La figure 35 présente interface de facturation et paiements. 



<!-- Start of picture text -->
Facturation et paiements : factures, montants facturés, encaissements (recettes), soldes restants et reçus.
<!-- End of picture text -->

Figure 35. Interface de facturation et paiements 

- 87 - 

### **7.3.6. Insights et alertes** 

Cette interface présente des insights et alertes issus de l’analyse des données (disponibilité, échéances, activité, encaissements), ainsi que les **notifications in-app** et les **rappels intelligents** générés par la plateforme afin d’aider au suivi opérationnel. La figure 36 présente l’interface d’insights, d’alertes et de notifications. 



<!-- Start of picture text -->
Insights, alertes et notifications : points d’attention, rappels intelligents et notifications sur la flotte, les réservations, les échéances et les encaissements/paiements.
<!-- End of picture text -->

Figure 36. Interface d’insights, d’alertes et de notifications 

- 88 - 

### **7.3.7. Recommandation de véhicules** 

L’interface de recommandation propose des véhicules adaptés aux critères de la demande (période, capacité, disponibilité) afin d’aider à la préparation des réservations. La figure 37 présente interface de recommandation de véhicules. 



<!-- Start of picture text -->
Recommandations de véhicules : suggestion de véhicules adaptés selon la période, la capacité et les critères de la demande.
<!-- End of picture text -->

Figure 37. Interface de recommandation de véhicules 

- 89 - 

### **7.3.8. Statistiques de la plateforme** 

L’assistant et les vues de suivi permettent d’obtenir des statistiques calculées sur les données de la plateforme (totaux, recettes, soldes, répartitions et pourcentages) pour analyser l’activité. La figure 38 présente interface de statistiques de la plateforme. 



<!-- Start of picture text -->
Statistiques de la plateforme : calculs et réponses de l’assistant sur les totaux, recettes, soldes, répartitions et pourcentages.
<!-- End of picture text -->

Figure 38. Interface de statistiques de la plateforme 

- 90 - 

### **7.3.9. Assistant IA et RAG** 

L’assistant IA (interface de chat redesignée, intégrée à l’espace applicatif) permet aux utilisateurs de poser des questions en langage naturel. Selon la question posée, le système peut exploiter les données disponibles (statistiques, santé de flotte, prévisions, recommandations), les documents autorisés via le **RAG local** ou combiner les deux approches, en affichant les sources lorsque disponibles. Les fonctionnalités IA reposent sur des traitements locaux/heuristiques, sans API d’IA externe. La figure 39 présente interface de l’assistant IA et du RAG. 



<!-- Start of picture text -->
Assistant IA : réponses directes aux questions, calculs/statistiques sur les données et réponses fondées sur les documents importés (RAG) avec sources.
<!-- End of picture text -->

Figure 39. Interface de l’assistant IA et du RAG 

- 91 - 

### **7.3.10. Rapports et exports** 

La plateforme permet de générer des rapports d’analyse et d’exporter certaines données afin de faciliter leur utilisation dans un contexte administratif. Les résultats peuvent notamment être produits au format PDF ou Excel. La figure 40 présente interface des rapports et des exports. 



<!-- Start of picture text -->
Documents et exports : consultation/impression des contrats, factures et reçus, et export des données utiles au suivi.
<!-- End of picture text -->

Figure 40. Interface des rapports et des exports 

- 92 - 
# **CONCLUSION GÉNÉRALE** 

Le présent mémoire a porté sur la conception et la réalisation d’une plateforme web de gestion de parc automobile et de location de véhicules. Le projet répond au besoin de centraliser les données relatives à la flotte, aux conducteurs, aux réservations, aux contrats, à la facturation et aux paiements, afin d’améliorer le suivi opérationnel et la prise de décision. 

La solution développée propose un **site vitrine public** et un espace applicatif sécurisé couvrant les principales fonctionnalités métier : gestion des utilisateurs et des rôles, des véhicules/catégories, des conducteurs, des réservations (cycle de vie complet), des entretiens, des contrats et de la facturation. L’authentification a été renforcée par un parcours d’**inscription avec vérification de compte par code email à 6 chiffres** avant activation, l’administrateur conservant la possibilité d’affecter les rôles. La facturation intègre notamment la génération automatique de facture à la validation (selon configuration) et un **workflow de paiement client** : soumission par numéro de transaction, paiement en attente, puis **validation ou rejet par l’administrateur** avec génération du reçu et mise à jour du solde. Des **notifications in-app** et des **emails automatiques** accompagnent les événements clés (compte, réservations, facturation, paiements), complétés par des automatisations et rappels intelligents.

La plateforme offre également un pilotage avancé à travers un tableau de bord, des graphiques et des analytiques, ainsi que des fonctionnalités intelligentes locales sans API d’IA externe : insights, recommandations de véhicules, santé de flotte, prévisions, et un **assistant IA** (interface redesignée) capable de calculer des statistiques et de répondre aux questions métier, avec un mécanisme **RAG local** s’appuyant sur des documents importés et l’indication des sources.

La réalisation s’appuie sur une architecture web moderne : React et Vite pour le frontend, Node.js et Express.js pour le backend, MongoDB avec Mongoose pour la base de données, et des bibliothèques dédiées à la sécurité, à la communication et au traitement documentaire (JWT, bcryptjs, Nodemailer, Multer, pdf-parse, Recharts, etc.). La démarche Agile Scrum, appuyée par la modélisation UML (PlantUML), a structuré le développement progressif de la solution.

Certaines limites demeurent, notamment liées à l’enrichissement futur des analyses, à l’évolution des modèles de recherche documentaire, à l’intégration de passerelles de paiement en ligne temps réel et à l’extension des fonctionnalités de reporting/déploiement. Des perspectives d’amélioration incluent l’optimisation des performances, l’approfondissement des analytiques et des automatisations, l’amélioration continue de l’assistant IA/RAG et le déploiement dans un environnement de production sécurisé. Ce projet constitue ainsi une base fonctionnelle, cohérente et évolutive pour la gestion intelligente d’un parc automobile et des activités de location. 

- 93 - 

# **BIBLIOGRAPHIE** 

[1] PRESSMAN Roger S., MAXIM Bruce R., Software Engineering: A Practitioner’s Approach, 9e édition, McGraw-Hill Education. 

[2] SOMMERVILLE Ian, Software Engineering, 10e édition, Pearson. 

[3] LARMAN Craig, Applying UML and Patterns: An Introduction to Object-Oriented Analysis and Design and Iterative Development. 

[4] BOOCH Grady, RUMBAUGH James, JACOBSON Ivar, The Unified Modeling Language User Guide, 2e édition. 

[5] SCHWABER Ken, SUTHERLAND Jeff, The Scrum Guide: The Definitive Guide to Scrum: The Rules of the Game. 

[6] FOWLER Martin, Patterns of Enterprise Application Architecture. 

[7] CHODOROW Kristina, MongoDB: The Definitive Guide, O’Reilly Media. 

[8] BANKER Kyle et al., MongoDB in Action, 2e édition, Manning Publications. 

[9] KLEPPMANN Martin, Designing Data-Intensive Applications, O’Reilly Media. 

[10] RICHARDSON Leonard, AMUNDSEN Mike, RESTful Web APIs, O’Reilly Media. 

- 94 - 

# **WEBOGRAPHIE** 

[11] MICROSOFT, Visual Studio Code — Documentation officielle. https://code.visualstudio.com/docs 

[12] OPENJS FOUNDATION, Node.js — Documentation officielle. https://nodejs.org/docs 

[13] OPENJS FOUNDATION / EXPRESS, Express.js — Documentation officielle. https://expressjs.com/ 

[14] MONGODB INC., MongoDB Manual — Documentation officielle. https://www.mongodb.com/docs/manual/ 

[15] MONGODB INC., Mongoose — Documentation officielle. https://mongoosejs.com/docs/ 

[16] SOFTWARE FREEDOM CONSERVANCY, Git — Documentation officielle. https://git-scm.com/doc 

[17] GITHUB, GitHub — Documentation. https://docs.github.com/ 

[18] META / REACT TEAM, React — Documentation officielle. https://react.dev/ 

[19] VITE, Vite — Documentation officielle. https://vite.dev/guide/ 

[20] AUTH0 / IETF, JSON Web Token (JWT) — Introduction et standards. https://jwt.io/introduction 

[21] NPM, bcryptjs — Documentation du paquet. https://www.npmjs.com/package/bcryptjs 

[22] NPM, multer — Documentation du paquet. https://www.npmjs.com/package/multer 

[23] NPM, pdf-parse — Documentation du paquet. https://www.npmjs.com/package/pdf-parse 

[24] NPM, express-rate-limit — Documentation du paquet. https://www.npmjs.com/package/express-rate-limit 

[25] PLANTUML, PlantUML — Documentation officielle. https://plantuml.com/ 

[26] MDN WEB DOCS, JavaScript — Documentation. https://developer.mozilla.org/fr/docs/Web/JavaScript 

[27] POSTMAN, Postman — Documentation. https://learning.postman.com/docs/ 

- 95 - 

# **GLOSSAIRE** 

**API REST :** Interface permettant la communication entre le frontend et le backend via des requêtes HTTP structurées autour de ressources. 

**Assistant IA :** Module logiciel (interface de chat intégrée) capable de répondre en langage naturel aux questions des utilisateurs, d’effectuer des calculs/statistiques et de fournir des analyses (santé, prévisions, recommandations) à partir des données de la plateforme, avec appui RAG sur documents.

**Automatisation :** Mécanismes déclenchant automatiquement des actions métier (notifications, emails, génération de facture, rappels) lors d’événements ou à la demande.

**Base de connaissances :** Ensemble de documents importés et indexés permettant d’alimenter les réponses du système RAG.

**Code de vérification :** Code à 6 chiffres envoyé par email lors de l’inscription, à saisir pour valider/activer un compte utilisateur.

**Contrat :** Document formalisant les conditions d’une réservation/location de véhicule entre les parties concernées.

**Encaissement (recette) :** Montant effectivement reçu et validé suite aux paiements enregistrés sur les factures.

**Facture :** Document comptable détaillant les montants dus pour une réservation (durée, tarif, remise, total, statut, solde).

**JWT (JSON Web Token) :** Mécanisme de jeton signé utilisé pour l’authentification et l’autorisation des utilisateurs.

**MongoDB :** Système de gestion de base de données NoSQL orienté documents utilisé pour stocker les données de la plateforme.

**Mongoose :** Bibliothèque ODM (Object Data Modeling) facilitant l’interaction entre Node.js et MongoDB.

**Notification in-app :** Message d’information ou d’action affiché dans l’espace applicatif à destination d’un utilisateur.

**Paiement en attente :** Paiement soumis par un client (ex. numéro de transaction) non encore comptabilisé, en attente de validation ou de rejet par un administrateur.

**RAG (Retrieval-Augmented Generation) :** Approche consistant à rechercher des informations pertinentes dans une base documentaire avant de formuler une réponse fondée sur ces sources.

**Réservation :** Demande ou planification d’utilisation d’un véhicule sur une période donnée, soumise à un workflow de validation et de suivi.

**Solde restant :** Montant dû non encore encaissé (paiements validés) sur une ou plusieurs factures.

**Statistiques :** Indicateurs calculés à partir des données (totaux, répartitions, pourcentages, taux, prévisions) pour suivre et analyser l’activité. 

- 96 - 

# **TABLE DES MATIERES** 

|Chapitre 3. Description du projet ................................................................................ - 17 -|
|---|
|3.1. Formulation .................................................................................................... - 17 -|
|3.2. Objectif et besoins de l’utilisateur .................................................................. - 17 -|
|3.3. Moyens nécessaires à la réalisation du projet ................................................. - 17 -|
|3.4. Résultats attendus .......................................................................................... - 18 -|
|3.5. Chronogramme de travail ............................................................................... - 19 -|
|PARTIE II.  ANALYSE ET CONCEPTION ................................................................... - 23 -|
|Chapitre 4 : Analyse préalable ................................................................................... - 24 -|
|4.1. Analyse de l’existant. ....................................................................................... - 24 -|
|4.2. Critique de l’existant ....................................................................................... - 26 -|
|4.3. Conception avant-projet .................................................................................. - 26 -|
|Chapitre 5 : Analyse conceptuelle ............................................................................. - 34 -|
|5.1. Désignation des rôles de l’équipe Scrum ......................................................... - 34 -|
|5.2. Étapes de l’élaboration du Product Backlog ................................................... - 35 -|
|5.3. Product Backlog .............................................................................................. - 36 -|
|5.4. Sprint Backlog ................................................................................................ - 38 -|
|5.5. Dictionnaire des données ................................................................................ - 44 -|
|5.6. Règles de gestion ............................................................................................ - 48 -|
|5.7. Modèle du domaine ........................................................................................ - 49 -|
|5.8. Diagramme de classe de conception pour chaque sprint ............................... - 50 -|
|5.9. Diagramme de classe de conception globale ................................................. - 57 -|
|5.10. Diagramme de paquetage ............................................................................. - 58 -|
|5.11. Diagramme de déploiement ......................................................................... - 58 -|
|Partie III – Réalisation ............................................................................................... - 59 -|
|Chapitre 6. Mise en place de l’environnement de développement ........................... - 59 -|
|6.1. Installation et configuration des outils ............................................................ - 59 -|
|6.2. Architecture de l’application ........................................................................... - 71 -|
|Chapitre 7. Développement de l’application ............................................................. - 73 -|
|7.1. Création de la base de données ...................................................................... - 73 -|
|7.2. Codage de l’application ................................................................................... - 75 -|
|7.3. Présentation de l’application .......................................................................... - 83 -|
|CONCLUSION GÉNÉRALE .......................................................................................... - 93 -|
|BIBLIOGRAPHIE ........................................................................................................... - 94 -|
|WEBOGRAPHIE ............................................................................................................ - 95 -|
|GLOSSAIRE ................................................................................................................... - 96 -|
|TABLE DES MATIERES ............................................................................................... - 97 -|
|RÉSUMÉ ...................................................................................................................... - 98 -|
|ABSTRACT .................................................................................................................... - 98 -|



- 97 - 

# **RÉSUMÉ** 

Ce mémoire porte sur la conception et la réalisation d’une plateforme web de gestion de parc automobile et de location de véhicules. Le projet répond au besoin de centraliser les données de la flotte, des réservations, des conducteurs, des contrats, des factures et des paiements afin d’améliorer le suivi opérationnel et la prise de décision. La solution comprend un site vitrine public, un système d’authentification complet (inscription avec vérification de compte par code email à 6 chiffres et attribution des rôles par l’administrateur), des workflows métier complets (réservations, contrats, facturation, paiements avec soumission client par numéro de transaction et validation/rejet par l’administrateur), ainsi que des notifications et emails automatiques. Elle propose un tableau de bord avec graphiques/analytiques et des fonctionnalités intelligentes locales sans API d’IA externe : insights, santé de flotte, prévisions, recommandations, assistant IA (statistiques et réponses métier) et RAG sur documents importés avec sources. La plateforme est développée avec React/Vite, Node.js/Express et MongoDB/Mongoose, selon une approche Agile Scrum.

**Mots-clés :** Assistant IA, Authentification, Automatisation, Facturation, Gestion de flotte, Location de véhicules, MongoDB, RAG, Réservation.

# **ABSTRACT** 

This thesis focuses on the design and development of a web platform for fleet management and vehicle rental. The project addresses the need to centralize data related to vehicles, reservations, drivers, contracts, invoices, and payments to improve operational monitoring and decision-making. The solution includes a public landing site, a complete authentication system (account registration with 6-digit email verification and admin role assignment), end-to-end business workflows (reservations, contracts, invoicing, and client payment submission by transaction number pending admin validation/rejection), as well as automatic notifications and emails. It provides a dashboard with charts/analytics and local intelligent features without an external AI API: insights, fleet health, forecasting, recommendations, an AI assistant (statistics and business answers), and RAG over imported documents with source references. The platform is built with React/Vite, Node.js/Express, and MongoDB/Mongoose, following an Agile Scrum approach.

**Keywords:** AI assistant, Authentication, Automation, Fleet management, Invoicing, MongoDB, RAG, Reservation, Vehicle rental. 

- 98 - 