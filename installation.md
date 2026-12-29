# Installation locale
1. Installez Node.js 20.12 ou plus récent.
2. Copiez `.env.example` en `.env`.
3. Renseignez `ADMIN_EMAIL` et `ADMIN_PASSWORD` (10 caractères minimum). Mettez `NODE_ENV=development` (sinon la connexion échoue en HTTP).
4. Lancez `npm run build` puis `npm start`.
5. Ouvrez http://localhost:3000 et http://localhost:3000/admin.

Le premier compte n’est créé que s’il n’existe aucun utilisateur. Les données sont dans `DATA_DIR`.
