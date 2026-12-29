# UBUCHANGE — nouveau dashboard

Cette version garde le serveur Node et le stockage UBUCHANGE actuels. Elle n’exige pas l’installation de Next.js et se lance avec `npm start`.

## Installation locale
1. Sauvegardez le dossier `C:\Users\HP\Desktop\ubuchange`.
2. Remplacez `server.js`, `package.json`, `public\admin.js`, `public\cms-site.js` et `public\style.css` par les copies de ce paquet.
3. Gardez votre `.env`, `data\` et les fichiers existants de `public\` comme `index.html`, `admin.html` et `logo.png`.
4. Dans PowerShell, depuis le dossier `ubuchange`, lancez `npm start`.
5. Ouvrez `http://localhost:3000/admin`.

Les visites sont enregistrées après cinq secondes d’activité sur une page publique. Le dashboard actualise les chiffres toutes les cinq secondes. Un navigateur est compté au plus une fois par trente minutes. Ce compteur indique des visites estimées, pas des personnes uniques vérifiées. Le serveur garde au maximum 200 000 événements dans `data/db.json`.

## Sécurité et confidentialité
Les routes d’administration et d’API sont exclues. Le navigateur transmet un identifiant aléatoire conservé localement et le chemin consulté. Aucune adresse IP, adresse e-mail ou identité n’est demandée par ce suivi.

Le design est adapté à l’ordinateur et au mobile, avec animations d’entrée et respect de la préférence de réduction des animations.
