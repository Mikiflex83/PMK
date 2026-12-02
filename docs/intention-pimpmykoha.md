# Note d’intention — PimpMyKoha (PMK)

**Public :** validateurs et relecteurs (dont BibLibre / kohaqa), équipes techniques Koha.  
**Produit :** plugin Koha `Koha::Plugin::PimpMyKoha`, version **0.5.3**, paquets Latest [`PimpMyKoha-stable.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-stable.kpz) / [`PimpMyKoha-preview.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-preview.kpz) ([release `pmk-plugin-main-cafa8a9b07dc`](https://github.com/Mikiflex83/PMK/releases/tag/pmk-plugin-main-cafa8a9b07dc), commit `cafa8a9`).  

**Cible :** interface professionnelle Koha **≥ 25.11**, UNIMARC, MariaDB.

---

## 1. Problème terrain

Dans une bibliothèque ou un réseau multi-sites, l’interface professionnelle Koha couvre le métier, mais le quotidien des agents laisse apparaître des frictions récurrentes :

- parcours longs ou peu guidés (saisie adhérent, exemplaires, transferts, périodiques) ;
- besoins d’aides locales (repères visuels, filtres, modèles, contrôles de saisie) sans modifier le cœur Koha ;
- outils internes de réseau (fréquentation, rendez-vous, journaux d’équipe, cartographie, restauration d’exemplaires) qui ne justifient pas un développement core ;
- reprise d’une ancienne personnalisation JS dispersée (IntranetUserJS) vers un mode installable, versionné et sans dépendance Firebase.

PimpMyKoha est né de ces usages (réseau type Dracénie, puis généralisation) : une **suite d’améliorations UX/métier** injectées dans l’intranet, configurables établissement par établissement.

---

## 2. Public

| Public | Usage attendu |
|---|---|
| Agents de circulation / catalogue / adhérents | Modules activés un par un selon le poste |
| Administrateurs Koha locaux | Installation KPZ, activation, réglages, pages internes |
| Hébergeurs / validateurs (BibLibre, etc.) | Recette, conformité plugin, KTD, revue de code |
| Communauté Koha | Réutilisation, relecture, corrections (projet ouvert, GPL-3.0-or-later) |

Le plugin est développé avec l’aide de l’IA par Michael Mundet (non développeur professionnel). Il est partagé pour être utilisé, relu et amélioré ; **chaque établissement reste responsable** de son déploiement.

---

## 3. Non-objectifs

PimpMyKoha **n’est pas** :

- un remplacement de Koha, ni un fork du cœur ;
- un OPAC / portail public (cible = intranet staff) ;
- un service SaaS externe obligatoire (stockage **natif Koha** ; pas de Firebase requis en mode plugin) ;
- un ensemble de correctifs core à merger dans Koha ;
- un produit « tout allumé » à l’installation : **chaque module reste éteint** jusqu’à activation explicite ;
- un substitut aux permissions, rapports SQL, valeurs autorisées et sauvegardes Koha.

Les intégrations facultatives (NEDAP, Electre, EmailJS, France Publications) restent optionnelles et dépendent des accès de l’établissement.

---

## 4. Koha reste la source de vérité

- Les données métier (notices, exemplaires, lecteurs, prêts, réserves, permissions) restent celles de **Koha**.
- PMK agit surtout en **couche d’interface** (hook `intranet_js`, pages `pmk_page=…`, widgets d’accueil) et en configuration / documents stockés dans des tables plugin (`koha_plugin_pimpmykoha_*`).
- L’enregistrement des actions critiques passe par les écrans et API Koha quand c’est le cas métier ; PMK ne « réécrit » pas Koha.
- Une mise à jour ou une désinstallation du plugin **ne supprime pas** les tables PMK ni l’historique associé : la sauvegarde Koha reste la référence.

---

## 5. Pourquoi un plugin unique (pas de split)

Préférence produit explicite : **garder un seul plugin**.

Les modules partagent un socle commun (configuration native, bootstrap, manifeste d’autoload, permissions API `pmk`, hub d’administration, pages et widgets). Un découpage multi-plugins multiplierait versions, migrations de tables, packaging KPZ et charge de validation, tout en reproduisant le même socle N fois.

La modularité attendue par un établissement qui « ne veut qu’une partie » est déjà fournie **à l’intérieur** du plugin :

- interrupteurs module par module (installation neuve = tout éteint) ;
- canaux **stable** / **aperçu** (pages qualité encore en vérification hors stable) ;
- catalogue documenté ([CATALOGUE.md](CATALOGUE.md)).

L’alternative retenue face à la suggestion « Keep It Simple / plusieurs petits plugins » est donc : **organisation plus claire + dédoublonnage dans un seul plugin** (layout source reconnu par kohaqa/KTD, réduction des hardcodes et duplications), plutôt qu’un éclatement immédiat.

---

## 6. Livrables et suite

Tous les guides ci-dessous sont sous `docs/` (chemins relatifs depuis ce fichier) :

- Catalogue et installation : [`CATALOGUE.md`](CATALOGUE.md), [`INSTALLATION-PLUGIN.md`](INSTALLATION-PLUGIN.md), [`README.md`](../README.md) racine.
- Pack documentation validation : note d’intention (ce document), [manuel utilisateur](manuel-utilisateur-pmk.md) (parcours installer → activer → tester), [index](README.md).
- Validation tierce (kohaqa / KTD) : [`VALIDATION-TIERCE.md`](VALIDATION-TIERCE.md).
- Suite technique : layout `Koha/Plugin/…` reconnu, install KTD depuis stage/KPZ, contrôles sécurité/qualité outillés — **avant** toute éventuelle réflexion satellite ultérieure.

---

*Document rédigé pour la validation BibLibre / kohaqa — 2026-12-02.*
