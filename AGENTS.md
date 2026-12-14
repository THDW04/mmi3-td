
# Instructions du projet

## Contexte
Projet Cine Club développé avec AdonisJS, TypeScript, React et SQLite.

## Architecture
- Respecter l'architecture existante d'AdonisJS.
- Utiliser Lucid pour les interactions avec la base de données.
- Placer la logique métier dans app/services.
- Placer les commandes Ace dans commands.
- Placer les jobs dans l'emplacement adapté au système de queue.
- Utiliser les modèles existants plutôt que créer des doublons.

## Règles de développement
- Utiliser TypeScript.
- Respecter les conventions de nommage existantes.
- Éviter de dupliquer la logique métier.
- Gérer les erreurs explicitement.
- Ne pas modifier inutilement le code existant.
- Vérifier les types et le lint après les modifications.

## Contraintes du TP
- Utiliser @adonisjs/queue.
- Utiliser @adonisjs/mail.
- Utiliser SQLite comme driver de queue.
- Ne pas utiliser cron système, node-cron ou setInterval.
- Ne pas effectuer de traitements longs dans les requêtes HTTP.
- Les traitements asynchrones doivent passer par les jobs.