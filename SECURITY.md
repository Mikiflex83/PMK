# Politique de sécurité

## Versions suivies

La dernière version publiée du plugin, série `0.5.x` (actuellement **0.5.3**), reçoit les corrections de sécurité. Le canal stable est l’asset `PimpMyKoha-stable.kpz` de la [release Latest](https://github.com/Mikiflex83/PMK/releases/latest) (`pmk-plugin-main-cafa8a9b07dc`). Le canal aperçu est `PimpMyKoha-preview.kpz` sur la même release. L’ancienne étiquette `v0.5.3` n’est plus la Latest. Les archives non-plugin ne sont plus publiées et ne reçoivent pas de maintenance.

## Signaler une vulnérabilité

Utilisez le bouton **Report a vulnerability** dans l’onglet Security du dépôt afin d’ouvrir un avis de sécurité privé. Si ce bouton n’est pas disponible, ouvrez une Issue qui demande un canal privé, sans publier le détail, la preuve de concept, des identifiants ou des données de production.

Indiquez si possible :

- la version PMK, le canal stable ou aperçu, et la version Koha ;
- les droits Koha nécessaires pour reproduire le problème ;
- les étapes de reproduction avec des données synthétiques ;
- l’impact observé et les mesures temporaires possibles.

Ne joignez jamais un export PMK de production, une base Koha, un cookie, une clé d’API, un mot de passe ou des informations concernant des lecteurs.

Le maintien d’un signalement privé permet d’analyser le problème et de préparer une correction avant sa divulgation. Une date de publication sera convenue selon la gravité et la disponibilité d’un correctif. Le traitement peut prendre du temps : il est fait par les mainteneurs du plugin, pas par l’équipe de sécurité de Koha. Un défaut de Koha lui-même se signale à https://koha-community.org/security/. Un défaut du plugin se signale ici.

## Périmètre

Les défauts des services tiers, de Koha ou de l’hébergement se signalent à leur mainteneur lorsqu’ils ne viennent pas du code PMK. Ils se signalent aussi ici lorsqu’une intégration de PMK en aggrave l’effet ou divulgue une information.

## Secrets

Le dépôt ne contient pas de mot de passe, de clé d’API ni de jeton. Les scripts d’une Koha locale lisent le compte professionnel dans `PMK_KOHA_USER` et `PMK_KOHA_PASSWORD`. Si une valeur a déjà été publiée, elle est retirée du fichier courant. L’historique Git n’est réécrit que sur décision explicite des mainteneurs, parce que cela casse le travail des autres contributeurs.

## Perl::Critic (profil Koha)

La CI exécute `perlcritic --profile dev/koha-perlcriticrc` sur `Koha/Plugin/PimpMyKoha.pm` et `Koha/Plugin/PimpMyKoha/*.pm`. Le fichier est un snapshot du `.perlcriticrc` communautaire Koha (pas le fichier privé `perlcritic/koha-perlcriticrc` de kohaqa BibLibre, non publié). La politique `PreventSQLInjection` reste un profil séparé (`dev/perlcritic-prevent-sqli.rc`).

## SQL

Les modules Perl du plugin doivent passer `Perl::Critic` avec la politique `ValuesAndExpressions::PreventSQLInjection` (profil `dev/perlcritic-prevent-sqli.rc`). Les noms de tables et colonnes sont des littéraux ou passent par `DBI->quote_identifier` ; les valeurs utilisent des placeholders.

## CSRF (actions à effet)

Les écritures staff qui utilisent la session cookie Koha doivent envoyer le jeton CSRF (meta `csrf-token` ou champ `csrf_token`), typiquement en en-tête `CSRF-TOKEN` / `X-CSRF-Token` pour l’API REST, ou en champ de formulaire pour les POST CGI.

Surfaces déjà couvertes (inventaire non exhaustif) :

- `assets/051-alert-doc-retour-perdu.js`, `119-multi-transfert.js`, `140-authorised-values-bulk-import.js`, `141-modif-grille-par-lot.js`, `146-checkout-status-correction-pmk.js`, `151-gestion-permissions.js`, pages 138 concernées, `PMK-abonnements-France-Publications-v0.1.0.js` ;
- `assets/145-pmk-edition-rapide-exemplaires.js` (PUT REST avec en-têtes CSRF).

Les lectures `GET` et les appels serveur-à-serveur (ex. NEDAP via `Nedap.pm`) n’utilisent pas ce jeton navigateur. Un inventaire exhaustif de toutes les écritures JS reste une dette Advent / store, hors mur `FAIL_ON : security` documenté.

## XSS (interface)

Helpers livrés :

- `Koha/Plugin/PimpMyKoha/escape.js` (chargé en premier par `bootstrap.js`) : `window.PMKEscape.escapeHtml`, `window.escapeHTML` (tagged template compatible avec `eslint-plugin-no-unsanitized`) ;
- le socle `000-pmk-config-firestore.js` expose aussi `PMKConfig.escapeHtml` / `escapeHTML`.

La CI GitHub exécute ESLint + `eslint-plugin-no-unsanitized` sur `Koha/Plugin/PimpMyKoha/**/*.js` (runtime + `assets/` shippés dans le KPZ ; vendor `assets/guides/vendor/` exclu — pas d’exclusion de `assets/`). Préférer `textContent` / DOM (`pmkSetHTML` / `PMKEscape.setHTML` via DOMParser pour du markup déjà composé) ; sinon le tagged template `escapeHTML\`…\${value}\`` (allowlist par défaut du plugin Mozilla, compatible kohaqa FAIL_ON security).

## Dépendances (osv-scanner)

La CI exécute `osv-scanner` **2.7.0** (`osv-scanner -r .`) sur le dépôt, aligné sur le rapport BibLibre (`FAIL_ON : security`). Les correctifs de dépendances npm du sous-arbre `tests/` (ex. eslint / minimatch) doivent garder ce scan vert.

## Client HTTP NEDAP (`Mojo::UserAgent`)

Le widget de fréquentation NEDAP (`Koha/Plugin/PimpMyKoha/Nedap.pm`) appelle `https://api.libnet.online/…` via `Mojo::UserAgent`.

- L’hôte et le chemin sont fixes ; RCR / dates / période sont validés ; la clé API reste côté serveur.
- La check store `dependency_allowlist` interdit notamment `LWP`, `HTTP::Tiny`, `IO::Socket` et `Net::*`. Elle ne liste pas `Mojo::UserAgent`. Koha 25.11 embarque déjà Mojolicious pour l’API plugins ; PMK réutilise ce client plutôt qu’introduire LWP/HTTP::Tiny.
- Si BibLibre ou le store exigent un autre wrapper HTTP Koha, remplacer uniquement `_user_agent` / l’appel GET dans `Nedap.pm` sans élargir la surface réseau.

