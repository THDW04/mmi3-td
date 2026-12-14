## Étape 0 : Fork et installation

J'ai commencé par créer un fork du dépôt GitHub fourni afin de disposer de ma propre copie du projet. J'ai ensuite cloné ce dépôt sur mon ordinateur et installé les dépendances avec `npm install`.

J'ai configuré le fichier `.env` pour renseigner les informations nécessaires au fonctionnement du projet, notamment la connexion à TMDB. J'ai également préparé la base de données SQLite et créé le fichier `AGENTS.md`, qui contient les consignes destinées à l'agent IA.

Pour vérifier l'installation, j'ai lancé le serveur avec `npm run dev`.

## Étape 1 : Installer la file

L'objectif de cette étape était de mettre en place un système permettant d'exécuter des tâches en arrière-plan.

J'ai installé et configuré `@adonisjs/queue`. Dans `config/queue.ts`, j'ai notamment configuré le driver `database`, qui permet de stocker les tâches dans la base SQLite.

J'ai également configuré le nombre de tâches pouvant être traitées simultanément et indiqué à AdonisJS où trouver les fichiers contenant les jobs.

## Étape 2 : Mettre à jour un film depuis TMDB

Pour cette étape, l'objectif était de pouvoir synchroniser les informations d'un film depuis l'API TMDB avec celles enregistrées dans notre base de données.

J'ai d'abord identifié un problème de duplication : la conversion des données TMDB vers le modèle Movie était réalisée à deux endroits différents, dans le seeder et dans le service de synchronisation.

Pour corriger cela, j'ai créé le fichier `tmdb_movie_mapper.ts`, qui contient la fonction `toMovieAttributes()`. Elle centralise la conversion des propriétés TMDB vers celles de notre modèle.

Le seeder et le service de synchronisation utilisent maintenant cette même fonction. Cela permet d'éviter de répéter le mapping et de garantir que les données sont transformées de la même manière.

J'ai également modifié le service de synchronisation : il reçoit désormais directement un objet `Movie` avec la méthode `sync(movie)`. La recherche du film sera réalisée par le job à l'étape suivante. Le service peut ainsi se concentrer sur la comparaison des informations et leur mise à jour.

Enfin, les dates sont normalisées au format `AAAA-MM-JJ` pour éviter de détecter des modifications uniquement liées à leur format.

## Étape 3 : Les jobs de synchronisation

J'ai créé deux jobs pour organiser la synchronisation des films.

Le premier, `SyncMovieJob`, permet de synchroniser un film individuellement. Il recherche d'abord le film dans la base de données, puis appelle le service de synchronisation créé à l'étape précédente.

Le deuxième, `SyncAllMoviesJob`, récupère les films présents dans la base et crée un job individuel pour chacun d'eux. Tous ces jobs sont envoyés dans la file `tmdb`.

J'ai également ajouté une gestion des erreurs : les erreurs temporaires peuvent entraîner de nouvelles tentatives avec un délai progressif, tandis qu'une réponse 404 ne doit pas être réessayée. Si un film a été supprimé entre-temps, son job se termine sans provoquer d'erreur.

Ainsi je peux isoler les erreurs et traiter plusieurs films indépendamment.

## Étape 4 : Planifier la synchronisation

L'objectif était d'automatiser la synchronisation du catalogue pour qu'elle soit exécutée chaque nuit à 3 h du matin.

J'ai utilisé le scheduler fourni par `@adonisjs/queue`, configuré dans le fichier `start/scheduler.ts`.

J'ai programmé le job `SyncAllMoviesJob` avec une expression cron et le fuseau horaire `Europe/Paris`.

J'ai également attribué un identifiant unique à cette planification afin d'éviter de créer plusieurs planifications identiques lors des redémarrages de l'application.

Le scheduler enregistre la tâche et le worker se charge ensuite de traiter les jobs envoyés dans la file.