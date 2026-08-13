# Vigi Pharma — backend

Développé par ASSOU Kuami Augustin Aubin.

MVP avec un vrai serveur : le mot de passe administrateur est vérifié
côté backend, jamais dans le navigateur. Le frontend
(`public/index.html`) parle à ce serveur via une petite API.

## Déployer depuis un téléphone, sans terminal

### 1. Créer un compte GitHub
Sur [github.com](https://github.com), depuis le navigateur de ton
téléphone : "Sign up", avec ton email.

### 2. Créer un nouveau dépôt (repository)
- Bouton **+** en haut → **New repository**
- Nom : `vigi-pharma`
- Laisse-le **Public** (plus simple pour Render gratuit)
- Ne coche aucune case (pas de README auto) — on va importer les
  fichiers directement
- **Create repository**

### 3. Envoyer les fichiers du projet
Sur la page du dépôt vide : **uploading an existing file**
(ou "Add file" → "Upload files").
Dépose **tous les fichiers de ce dossier** `vigi-pharma`, y compris
le sous-dossier `public/` avec `index.html` dedans, en conservant
la même structure. Valide avec **Commit changes**.

⚠️ Ne dépose **pas** de fichier `.env` (il n'y en a pas encore de
toute façon — on va créer les deux variables directement dans Render
à l'étape suivante).

### 4. Créer un compte Render
Sur [render.com](https://render.com) : "Get Started" → inscris-toi
(tu peux te connecter directement avec ton compte GitHub, plus
simple).

### 5. Créer le service web
- **New +** → **Web Service**
- Connecte ton dépôt GitHub `vigi-pharma`
- **Build command** : `npm install`
- **Start command** : `npm start`
- Plan : **Free**

### 6. Ajouter tes deux variables secrètes
Toujours sur cette page de configuration, section **Environment
Variables** :
- `JWT_SECRET` → n'importe quelle longue suite de caractères
  aléatoires (ex. tape au hasard 40 lettres/chiffres)
- `ADMIN_PASSWORD` → **le mot de passe que tu choisis** pour
  l'administration. C'est celui-là seul qui te permettra de te
  connecter en tant qu'admin sur le site.

### 7. Déployer
**Create Web Service**. Render installe et lance tout seul — ça
prend 1 à 3 minutes. Une fois prêt, il te donne une adresse du type
`https://vigi-pharma.onrender.com`.

### 8. Tester
Ouvre cette adresse sur ton téléphone. Sélectionne une région,
ouvre le panneau admin en bas, connecte-toi avec le mot de passe
défini à l'étape 6, et ajoute une pharmacie de test.

## Limites connues de ce MVP

- **Stockage des données** : `data.json`, un simple fichier sur le
  serveur — sur le plan gratuit de Render, ce fichier peut être
  réinitialisé si le service redémarre après une longue inactivité.
  Suffisant pour tester, pas pour un usage définitif.
- **Un seul mot de passe admin** : pas de comptes séparés. Pour le
  changer plus tard, modifie simplement `ADMIN_PASSWORD` dans les
  réglages Render et redéploie.
- **Pas de connexion aux données ONPB** : toujours une saisie
  manuelle hebdomadaire (le site de l'ONPB bloque le scraping).
- Le plan gratuit de Render met le service en veille après une
  période d'inactivité — la première ouverture après une pause peut
  prendre 30 à 60 secondes.
