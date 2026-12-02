# Manuel utilisateur court — PimpMyKoha

Manuel destiné aux **administrateurs Koha** (et aux validateurs). Koha reste le logiciel métier ; PimpMyKoha ajoute des extensions sur l’interface professionnelle. Chaque module reste **éteint** tant qu’il n’est pas activé. L’usage reste sous la responsabilité de l’établissement.

**Parcours recommandé :** installer le paquet → ouvrir PimpMyKoha → activer **un** module → tester l’écran Koha concerné → seulement ensuite passer au suivant.

- Détail des modules : [catalogue](CATALOGUE.md)
- Installation complète : [INSTALLATION-PLUGIN.md](INSTALLATION-PLUGIN.md)

![Logo PimpMyKoha](media/pimp-my-koha.png)

---

## 1. Prérequis

| Élément | Valeur |
|---|---|
| Koha | **25.11.00** ou plus récent (intranet) |
| Paquet | [`PimpMyKoha-stable.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-stable.kpz) (canal **stable**, release Latest [`pmk-plugin-main-cafa8a9b07dc`](https://github.com/Mikiflex83/PMK/releases/tag/pmk-plugin-main-cafa8a9b07dc)) |
| Aperçu (optionnel) | [`PimpMyKoha-preview.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-preview.kpz) — ajoute les pages encore en vérification |
| Version plugin | **0.5.3** (affichée dans Koha → Plugins) |
| Plugins Koha | `enable_plugins` activé ; droits pour installer des plugins |
| Sauvegarde | Koha + contenu exact d’`IntranetUserJS` / `IntranetUserCSS` avant toute install |

Le canal stable **n’inclut pas** les pages qualité encore marquées en développement (désherbage, inventaire, qualité autorités / exemplaires / notices / comptes, éditeur XSLT).

---

## 2. Installer le KPZ

1. Sauvegarder l’instance (ou travailler sur une **copie** de production).
2. Si PMK tournait déjà **sans** plugin, préparer d’abord l’export décrit dans la transition (script `dev/migration/export-production.js`) — sinon ignorer cette étape.
3. Dans Koha : **Outils → Plugins** → téléverser le fichier `.kpz` stable.
4. Si les routes API ne répondent pas, demander à l’hébergeur un redémarrage Plack (`koha-plack --restart` selon l’instance).
5. Ouvrir **PimpMyKoha** depuis le menu de l’utilisateur (en haut à droite). Le plugin démarre ; **aucun module n’est allumé** par défaut.
6. Si vous avez un export d’ancienne installation : section **Ancienne installation** sur cette page → importer → contrôler.
7. Retirer l’éventuel **ancien chargeur** PMK d’`IntranetUserJS` (les deux ne doivent pas coexister), puis recharger les postes (Ctrl+F5 / vidage cache navigateur).

Configuration aussi accessible via :

`/cgi-bin/koha/mainpage.pl?pmk_admin=1`

Stockage : configurations et données PMK en **tables natives Koha**. Aucun compte Firebase n’est requis pour le plugin.

![Plugins Koha — PimpMyKoha 0.5.3 installé et activé](media/plugins-home-pmk.png)

*Capture KTD 25.11 : Administration → Plugins, entrée PimpMyKoha version 0.5.3.*

---

## 3. Activer un module, puis tester

1. Ouvrir la page de configuration PimpMyKoha (menu utilisateur ou URL `pmk_admin=1`).
2. Dans le menu de gauche, rechercher le module (nom, fonction, mot-clé) ou parcourir les groupes (Acquisitions, Catalogue, Circulation, etc.).
3. Sélectionner le module → basculer **Activer / désactiver**.
4. Ajuster les réglages propres au module si besoin, puis **enregistrer**.
5. Ouvrir l’écran Koha concerné (ex. circulation, catalogue) et vérifier le comportement avec **un seul** module nouveau à la fois.
6. Si le résultat convient, passer au module suivant ; sinon désactiver et noter le cas pour la recette.

Allumer un module **n’allume pas** les autres. Désactiver n’efface pas forcément tous les réglages déjà enregistrés (voir le catalogue / la page admin du module).

![Page d’accueil admin — modules individuels éteints](media/admin-modules-off.png)

*Après une install neuve : le plugin est lancé, chaque module du menu reste **Disabled** jusqu’à activation explicite.*

![Réglages d’un module — liste et activation](media/koha-plugin-settings.png)

*Barre latérale des modules, interrupteur Enabled, zone de configuration d’une page interne.*

---

## 4. Hub des pages internes

Accueil des pages PMK :

`/cgi-bin/koha/mainpage.pl?pmk_page=hub`

Les pages s’ouvrent aussi depuis le menu **Outils** (haut d’écran) et depuis des liens sur l’accueil Koha, selon configuration.

### Outils du quotidien (canal stable)

| Page | Rôle |
|---|---|
| Compteur de fréquentation | Saisie et suivi de fréquentation |
| Journaux de suivis | Journaux d’équipe (distincts du journal Koha) |
| Restauration d’exemplaires | Recherche / restauration d’exemplaires supprimés |
| Rendez-vous et sondages | Créneaux, rendez-vous, sondages |
| Cartographie des adhérents | Domiciles, sites, échanges entre sites |
| Modification de grille par lot | Grille de catalogage sur plusieurs notices |
| Bibliographies et publications | Bibliographies depuis listes, paniers, etc. |
| Modification par lot de permissions | Droits sur une catégorie de personnel |

### Pages aperçu uniquement

Qualité des autorités / exemplaires / notices / comptes, inventaire, désherbage, éditeur XSLT — présentes seulement dans le KPZ **preview**, avec avertissement.

---

## 5. Widgets d’accueil

1. Activer le module **Widgets et blocs d’accueil** (et éventuellement **Liens utiles — widget**).
2. Sur la page d’accueil professionnelle Koha, chaque bloc reste éteint tant qu’il n’est pas activé dans ses réglages.
3. Un administrateur peut configurer un bloc directement sur le widget (contenu, planning, etc.).

Blocs prévus :

- Fréquentation  
- Rendez-vous  
- Circulation et abonnements  
- Liens utiles  
- Planning des services (ex. navette / médiabus)

---

## 6. Limites utiles pour la recette

- NEDAP, France Publications, Electre, EmailJS : **facultatifs**, accès établissement requis.
- Les contrôles automatiques du dépôt (build KPZ, régressions Node, etc.) **ne remplacent pas** une recette sur copie : droits Koha, rapports SQL, matériel, CSP/réseau.
- Une réinstall / désinstall **ne vide pas** les tables PMK ; une sauvegarde Koha reste nécessaire.
- Ne pas publier d’exports contenant des données de production.

Pour une validation kohaqa / KTD par un tiers : [VALIDATION-TIERCE.md](VALIDATION-TIERCE.md).

---

## 7. Captures d’écran

Quatre captures fournies dans ce dossier (pas de galerie module par module) :

| Fichier | Contenu |
|---|---|
| [`media/pimp-my-koha.png`](media/pimp-my-koha.png) | Logo / identité PMK |
| [`media/plugins-home-pmk.png`](media/plugins-home-pmk.png) | Outils → Plugins, PMK installé |
| [`media/admin-modules-off.png`](media/admin-modules-off.png) | Admin PMK, modules individuels éteints |
| [`media/koha-plugin-settings.png`](media/koha-plugin-settings.png) | Activation / réglage d’un module et page interne |

---

## 8. Liens dépôt

- [Index docs validateurs](README.md)  
- [Note d’intention](intention-pimpmykoha.md)  
- [README](../README.md)  
- [Catalogue](CATALOGUE.md)  
- [Installation](INSTALLATION-PLUGIN.md)  
- [Recette](RECETTE-PLUGIN-KOHA.md)  
- [Release Latest](https://github.com/Mikiflex83/PMK/releases/latest) (`pmk-plugin-main-cafa8a9b07dc`, commit `cafa8a9`)

*Manuel pack validation BibLibre — 2026-12-02.*
