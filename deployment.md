# Déploiement

## GitHub

Le dépôt est hébergé sur GitHub. Après validation locale, envoyez vos changements avec `git add`, `git commit` puis `git push`.

## Hébergement Node.js

1. Choisissez Node.js 20 ou plus récent.
2. Installez les dépendances avec `npm install`.
3. Lancez la commande de compilation `npm run build`.
4. Démarrez l’application avec `npm start` (serveur personnalisé `start.js`).
5. Définissez `NODE_ENV=production`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` et `DATA_DIR`.
6. Activez HTTPS pour les cookies de session.
7. Placez `DATA_DIR` dans un espace persistant et sauvegardez `db.json` et `uploads`.

Le serveur personnalisé route les pages du site et les API existantes, et sert les écrans Next.js de l’administration. Les sessions sont en mémoire; un redémarrage déconnecte les utilisateurs. Utilisez une seule instance, sauf si les sessions et les données sont migrées vers un stockage partagé.
