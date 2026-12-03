# Note d’intention — PimpMyKoha (PMK)

PimpMyKoha est un **plugin Koha** pour l’interface professionnelle. Il regroupe des aides au quotidien des agents (circulation, catalogue, adhérents, périodiques, outils de réseau) sans modifier le cœur de Koha.

| | |
|---|---|
| Version | **0.5.3** |
| Paquets | `PimpMyKoha-stable.kpz` / `PimpMyKoha-preview.kpz` ([Latest](https://github.com/Mikiflex83/PMK/releases/latest)) |
| Cible | Koha intranet **≥ 25.11**, UNIMARC, MariaDB |
| Licence | GPL-3.0-or-later |

---

## D’où ça vient

Sur notre Koha, beaucoup de petits scripts JavaScript se sont accumulés dans `IntranetUserJS` au fil des besoins du terrain. Après le symposium de Brest, BibLibre nous a encouragés à en faire un **vrai plugin** : installable, versionné, sans dépendance Firebase.

PimpMyKoha est ce passage : une suite d’améliorations UX/métier, activables établissement par établissement.

---

## Ce que ça apporte aux équipes

Sur le terrain, Koha couvre le métier, mais le quotidien laisse des frictions :

- parcours longs ou peu guidés (saisie adhérent, exemplaires, transferts, périodiques) ;
- besoins d’aides locales (repères visuels, filtres, modèles, contrôles de saisie) sans toucher au core ;
- outils internes de réseau (fréquentation, rendez-vous, journaux d’équipe, cartographie, restauration d’exemplaires) qui ne justifient pas un développement dans Koha.

Le plugin répond par des **modules indépendants**. Une installation neuve laisse **tout éteint** : on n’allume que ce dont on a besoin. Allumer un module n’allume pas les autres.

Les domaines couverts (détail dans le [catalogue](CATALOGUE.md)) :

- **Adhérents** — saisie, doublons, coordonnées, renouvellement, impression retards / garant  
- **Catalogue & exemplaires** — indexation, affichage, codes-barres, jaquettes, transferts  
- **Circulation & périodiques** — aides de prêt, abonnements, parcours métier  
- **Accueil** — widgets et blocs configurables  
- **Outils de réseau** — pages internes (fréquentation, planning, cartographie, etc.)  
- **Aide** — guides et parcours de formation sur l’écran Koha  

Deux canaux de paquet : **stable** (usage courant) et **aperçu** (ajoute des pages encore en vérification, hors stable).

---

## Comment ça se comporte avec Koha

- Koha reste **la source de vérité** (notices, exemplaires, lecteurs, prêts, permissions).
- PMK s’ajoute en couche d’interface et de pages internes ; les actions métier passent par les écrans et API Koha quand c’est le cas.
- Configuration et données PMK sont stockées dans des **tables plugin natives** (pas de compte Firebase requis).
- Les intégrations externes (NEDAP, Electre, EmailJS, France Publications, etc.) restent **optionnelles**.

PimpMyKoha n’est **pas** :

- un fork ou un remplacement de Koha ;
- un OPAC / portail public ;
- un produit « tout allumé » à l’installation ;
- un substitut aux permissions, rapports SQL ou sauvegardes Koha.

---

## Un seul plugin, modules à la carte

Les modules partagent le même socle (configuration, permissions, hub d’administration). Les découper en de nombreux petits plugins multiplierait les versions, les migrations et les installations, pour un gain faible côté établissement.

La modularité attendue (« je ne veux qu’une partie ») est déjà là : **interrupteurs module par module**, canaux stable / aperçu, catalogue documenté.

---

## Pour aller plus loin

- Catalogue des modules : [CATALOGUE.md](CATALOGUE.md)  
- Installation : [INSTALLATION-PLUGIN.md](INSTALLATION-PLUGIN.md)  
- Manuel court : [manuel-utilisateur-pmk.md](manuel-utilisateur-pmk.md)  
- Dépôt : [github.com/Mikiflex83/PMK](https://github.com/Mikiflex83/PMK)

Chaque établissement reste responsable de son déploiement et de ses tests avant production.

*Michael Mundet — 2026-12-03*
