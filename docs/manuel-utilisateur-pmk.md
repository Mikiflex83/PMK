# Manuel utilisateur court — PimpMyKoha 0.5.3

Manuel destiné aux administrateurs Koha et aux validateurs. Pour le détail des modules, voir le [catalogue](../CATALOGUE.md). Pour l’installation complète, voir [INSTALLATION-PLUGIN.md](../INSTALLATION-PLUGIN.md).

> **Important.** PimpMyKoha est une couche d’extensions pour l’interface professionnelle Koha. Koha reste le logiciel métier. Chaque module reste éteint tant qu’il n’est pas activé. L’usage reste sous la responsabilité de l’établissement.

![Logo PimpMyKoha](media/pimp-my-koha.png)

---

## 1. Prérequis

| Élément | Valeur |
|---|---|
| Koha | **25.11.00** ou plus récent (intranet) |
| Paquet | `PimpMyKoha-v0.5.3.kpz` (canal **stable**) depuis les Releases GitHub |
| Aperçu (optionnel) | `PimpMyKoha-v0.5.3-preview.kpz` — ajoute les pages encore en vérification |
| Plugins Koha | `enable_plugins` activé ; droits pour installer des plugins |
| Sauvegarde | Koha + `IntranetUserJS` / `IntranetUserCSS` avant toute install |

Le canal stable **n’inclut pas** les pages qualité encore marquées en développement (désherbage, inventaire, qualité autorités / exemplaires / notices / comptes, éditeur XSLT).

---

## 2. Installer le KPZ

1. Sauvegarder l’instance (ou travailler sur une **copie** de production).
2. Si PMK tournait déjà **sans** plugin, préparer d’abord l’export décrit dans la transition (script `dev/migration/export-production.js`) — sinon ignorer cette étape.
3. Dans Koha : **Outils → Plugins** → téléverser le fichier `.kpz` stable.
4. Si les routes API ne répondent pas, redémarrer Plack (`koha-plack --restart` selon l’hébergeur).
5. Ouvrir **PimpMyKoha** depuis le menu de l’utilisateur (en haut à droite). Le plugin démarre ; **aucun module n’est allumé** par défaut.
6. Si vous avez un export d’ancienne installation : section **Ancienne installation** sur cette page → importer → contrôler.
7. Retirer l’éventuel **ancien chargeur** PMK d’`IntranetUserJS` (les deux ne doivent pas coexister), puis recharger les postes.

Configuration aussi accessible via :

`/cgi-bin/koha/mainpage.pl?pmk_admin=1`

Stockage : configurations et données PMK en **tables natives Koha**. Aucun compte Firebase n’est requis pour le plugin.

![Plugins Koha — PimpMyKoha 0.5.3 installé et activé](media/plugins-home-pmk.png)

*Capture KTD 25.11 : Administration → Plugins, entrée PimpMyKoha version 0.5.3.*

---

## 3. Activer un module

1. Ouvrir la page de configuration PimpMyKoha (menu utilisateur ou URL `pmk_admin=1`).
2. Dans le menu de gauche, rechercher le module (nom, fonction, mot-clé) ou parcourir les groupes (Acquisitions, Catalogue, Circulation, etc.).
3. Sélectionner le module → basculer **Activer / désactiver**.
4. Ajuster les réglages propres au module si besoin, puis enregistrer.
5. Tester le parcours Koha concerné avec **un seul** module nouveau à la fois.

Allumer un module **n’allume pas** les autres. Désactiver n’efface pas forcément tous les réglages déjà enregistrés (comportement documenté dans le catalogue / page admin).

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

Pour une validation kohaqa / KTD par un tiers : [VALIDATION-TIERCE.md](../VALIDATION-TIERCE.md).

---

## 7. Captures d’écran

### Disponibles dans ce dossier

| Fichier | Contenu |
|---|---|
| [`media/pimp-my-koha.png`](media/pimp-my-koha.png) | Logo / identité PMK |
| [`media/plugins-home-pmk.png`](media/plugins-home-pmk.png) | Outils → Plugins, PMK installé |
| [`media/admin-modules-off.png`](media/admin-modules-off.png) | Admin PMK, modules individuels éteints |
| [`media/koha-plugin-settings.png`](media/koha-plugin-settings.png) | Activation / réglage d’un module et page interne |

### À réaliser plus tard (ne bloque pas ce pack)

Sur une instance Koha 25.11 avec le KPZ stable installé :

1. **Menu utilisateur** — entrée PimpMyKoha.  
2. **Activation d’un module simple** — avant / après sur l’écran Koha concerné.  
3. **Hub** — `pmk_page=hub` (grille des pages).  
4. **Une page du quotidien** — ex. compteur de fréquentation ou rendez-vous.  
5. **Accueil Koha** — au moins un widget activé (ex. Liens utiles).  
6. *(Optionnel preview)* — une page « encore en vérification » avec son avertissement.

---

## 8. Liens dépôt

- [Index docs validateurs](README.md)  
- [Note d’intention](intention-pimpmykoha.md)  
- [README](../README.md)  
- [Catalogue](../CATALOGUE.md)  
- [Installation](../INSTALLATION-PLUGIN.md)  
- [Recette](../RECETTE-PLUGIN-KOHA.md)  
- [Releases](https://github.com/Mikiflex83/PMK/releases)

*Manuel pack validation BibLibre — 2026-12-02.*
