# Migration du tableau de bord

Le projet ajoute Next.js et React à l’application UBUCHANGE. `start.js` envoie les pages et fichiers publics ainsi que `/api/*` vers le serveur UBUCHANGE existant, et les routes `/admin/*` vers Next.js. Les deux interfaces partagent la base `data/db.json` et les fichiers `data/uploads`.

Pour lancer le projet : installez Node.js 20+, exécutez `npm install`, définissez `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env`, puis `npm run dev`. En production, exécutez `npm run build`, puis `npm start`.

N’effacez pas les dossiers `data` ni `data/uploads` lors du déploiement. Le premier administrateur est créé au démarrage si aucun compte n’existe et que les deux variables d’environnement sont définies.
