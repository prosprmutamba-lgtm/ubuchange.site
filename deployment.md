# Déploiement
## GitHub
```
git init
git add .
git commit -m "Site UBUCHANGE"
git branch -M main
git remote add origin URL_DE_VOTRE_DEPOT
git push -u origin main
```
## Hostinger (offre avec applications Node.js)
1. Dans hPanel, créez une application Node.js et importez le dépôt GitHub.
2. Choisissez Node 20 ou plus, commande de build `npm run build`, fichier de démarrage `server.js`.
3. Ajoutez les variables : `NODE_ENV=production`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DATA_DIR`.
4. Activez HTTPS (obligatoire pour la connexion).
5. **Important :** `DATA_DIR` doit être un chemin absolu, hors du dossier déployé, sinon une mise à jour peut effacer les contenus. Vérifiez ce point avec Hostinger, puis testez : modifiez un texte, redéployez, vérifiez.
6. Sauvegardez régulièrement `DATA_DIR` (db.json et uploads).

Les libellés de hPanel peuvent changer. Les sessions sont en mémoire : un redémarrage déconnecte les utilisateurs. Utilisez une seule instance.
