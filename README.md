# UBUCHANGE

UBUCHANGE utilise Next.js et React pour la vitrine publique et l’espace d’administration. Le site reprend le contenu du CMS existant et s’adapte aux téléphones, tablettes et ordinateurs.

## Lancer le projet

1. Installer Node.js 20 ou plus récent.
2. Depuis le dossier du projet, lancer `npm install`.
3. Configurer `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env` pour créer le premier compte administrateur (mot de passe d’au moins 10 caractères).
4. Lancer `npm run dev`, puis ouvrir `http://localhost:3000` pour la vitrine et `/admin` pour la gestion.
5. En production, lancer `npm run build`, puis `npm start`.

Le serveur conserve le contenu et les comptes dans `data/db.json`. Les médias envoyés vont dans `data/uploads`. Ces données locales sont exclues de Git.

## Fonctionnalités

La vitrine publique comprend les pages Accueil, À propos, Programmes, Marché, Actualités, Agir et Contact, en français et en anglais. Le marché conserve les filtres et demandes de commande. Le formulaire de contact reste fermé tant que les coordonnées publiques ne sont pas confirmées dans le dashboard.

Le tableau de bord Next.js gère le menu bilingue, l’ordre et la visibilité des sections d’accueil, les boutons et destinations, les coordonnées, les réseaux sociaux, le logo, les partenaires, la médiathèque, les comptes et les rôles. Les visites publiques sont comptées après cinq secondes puis le tableau s’actualise toutes les cinq secondes. Un même navigateur est compté au maximum une fois par tranche de trente minutes.

Le serveur reste le détenteur des règles d’accès et valide les mises à jour. Le compte admin initial se configure uniquement par variables d’environnement; aucun mot de passe n’est intégré au dépôt.
