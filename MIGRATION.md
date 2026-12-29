# Migration du site UBUCHANGE vers Next.js

La vitrine publique et le tableau de bord utilisent Next.js et React. `start.js` envoie les pages publiques et d’administration à Next.js, tandis qu’il transmet `/api/*` et `/uploads/*` au serveur UBUCHANGE existant. Les deux interfaces partagent le CMS, les comptes, `data/db.json` et `data/uploads`.

Pour lancer le projet : installez Node.js 20+, exécutez `npm install`, définissez `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env`, puis `npm run dev`. En production, exécutez `npm run build`, puis `npm start`.

N’effacez pas les dossiers `data` ni `data/uploads` lors du déploiement. Le premier administrateur est créé au démarrage si aucun compte n’existe et que les deux variables d’environnement sont définies.
