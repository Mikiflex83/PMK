# Installer PimpMyKoha

Installez le KPZ **stable** de la release GitHub **Latest** : [`pmk-plugin-main-cafa8a9b07dc`](https://github.com/Mikiflex83/PMK/releases/tag/pmk-plugin-main-cafa8a9b07dc) (commit `cafa8a9`) — fichier [`PimpMyKoha-stable.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-stable.kpz). Ce canal ne contient pas les pages encore marquées en développement. L’asset [`PimpMyKoha-preview.kpz`](https://github.com/Mikiflex83/PMK/releases/download/pmk-plugin-main-cafa8a9b07dc/PimpMyKoha-preview.kpz) ajoute ces pages, avec leur avertissement. L’ancienne étiquette `v0.5.3` n’est plus la Latest.

> [!IMPORTANT]
> PimpMyKoha est développé entièrement à l’aide de l’intelligence artificielle, par Michael Mundet, qui n’est pas développeur. Il est partagé avec la communauté Koha pour être utilisé, relu, corrigé et amélioré. Le développement est toujours en cours. Son utilisation reste sous la responsabilité de chaque établissement.

Le paquet se télécharge depuis la [release Latest](https://github.com/Mikiflex83/PMK/releases/latest). Il est prévu pour Koha 25.11 professionnel, UNIMARC et MariaDB 10.11. Les limites figurent dans [la recette](RECETTE-PLUGIN-KOHA.md).

Installer **uniquement** depuis un KPZ ou un stage produit par `plugin/build.py` (jamais depuis le clone brut seul) : le manifeste et le bundle d’autoload sont générés à la construction. Pour une validation kohaqa / KTD par un tiers, suivre [VALIDATION-TIERCE.md](VALIDATION-TIERCE.md).

1. Sauvegarder Koha, les fichiers personnalisés et le contenu exact d’IntranetUserJS/IntranetUserCSS. Commencer sur une copie de la production.
2. Si PMK fonctionne déjà sans plugin, exécuter d’abord `dev/migration/export-production.js` comme décrit dans [la procédure de transition](TRANSITION-NON-PLUGIN-VERS-PLUGIN.md). Conserver le JSON privé et vérifier qu’il est complet.
3. Vérifier que les plugins sont autorisés (`enable_plugins`), puis téléverser le KPZ dans **Outils → Plugins** avec les permissions nécessaires. Koha peut nécessiter un rechargement des routes par redémarrage de Plack (`koha-plack --restart <instance>`).
4. Contrôler que `/api/v1/contrib/pmk/static/bootstrap.js` répond en session professionnelle. Sans manifeste dans le paquet, le bootstrap affiche une alerte.
5. Ouvrir **PimpMyKoha** dans le menu de l’utilisateur. Le plugin démarre tout de suite. Chaque module reste éteint tant qu’il n’est pas activé. Une mise à jour conserve l’état déjà choisi.
6. Pour une transition, ouvrir **Ancienne installation** sur cette page, importer le fichier de sauvegarde, puis vérifier la relecture. Une installation neuve n’a rien à importer.
7. Après la recette, retirer uniquement l’ancien chargeur PMK d’IntranetUserJS s’il est encore présent. Recharger les postes. Les deux chargeurs ne doivent pas exécuter PMK simultanément.
8. La configuration courante est accessible depuis l’interface PMK et `/cgi-bin/koha/mainpage.pl?pmk_admin=1`. L’accueil des pages internes est `/cgi-bin/koha/mainpage.pl?pmk_page=hub`.

Le stockage des configurations, listes, rendez-vous, journal, compteurs et anciens référentiels Firebase est natif Koha. Aucun compte, SDK ni service Firebase n’est requis par le plugin, y compris pour les Autorités. Le script d’export historique, séparé et manuel, lit les anciens services uniquement pour préparer leur reprise.

Le gestionnaire **Données des modules — import / export** reste disponible pour les reprises individuelles. La transition globale suit une procédure distincte qui conserve l’ordre et les valeurs effectives de l’ancienne installation. Voir [Stockages natifs](MIGRATION-STOCKAGES-NATIFS.md) et [Transition complète](TRANSITION-NON-PLUGIN-VERS-PLUGIN.md).

Une réinstallation, une mise à jour ou la désinstallation ne supprime pas les tables PMK ni leurs historiques. Le JSON de migration ne remplace pas une sauvegarde complète de Koha.

Les intégrations facultatives, notamment NEDAP, Electre, EmailJS et France Publications, conservent leurs prérequis. Leur qualification avec des accès réels et les équipements physiques reste distincte des essais locaux. Leurs limites sont documentées dans [la matrice de compatibilité](dev/COMPATIBILITE-PLUGIN-0.4.0.md).
