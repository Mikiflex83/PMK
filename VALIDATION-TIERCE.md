# Validation tierce — PimpMyKoha

Procédure copy-paste pour un relecteur externe (BibLibre, kohaqa, KTD vanilla).
Un seul plugin : `Koha::Plugin::PimpMyKoha`. Pas de split multi-plugins.

## 1. Reconnaître le dépôt (kohaqa)

Le clone Git expose le layout communautaire à la racine :

```text
Koha/Plugin/PimpMyKoha.pm          ← use base qw(Koha::Plugins::Base);
Koha/Plugin/PimpMyKoha/…           ← modules, templates, assets plugin
.kohaqarc
.codespell-ignore
```

Contrôle rapide sans Koha :

```bash
test -f Koha/Plugin/PimpMyKoha.pm
grep -q 'Koha::Plugins::Base' Koha/Plugin/PimpMyKoha.pm
prove -v t/00-boundaries.t t/02-ktd-toolkit.t t/03-migration-request.t
```

kohaqa (profil `plugins`) doit trouver un `.pm` sous `Koha/Plugin/` contenant
`Koha::Plugins::Base`. Les sources JavaScript numérotées restent à la racine du
monorepo et sont emballées dans le KPZ par `plugin/build.py` ; elles ne font pas
partie du critère de détection Perl.

## 2. Construire un stage / KPZ installable

Ne jamais monter le clone brut comme plugins dir sans build : le manifeste et
`assets/pmk-autoload.js` sont générés.

```bash
python3 plugin/build.py \
  --channel stable \
  --stage /tmp/pmk-stage \
  --output /tmp/PimpMyKoha-stable.kpz

test -f /tmp/pmk-stage/Koha/Plugin/PimpMyKoha.pm
test -f /tmp/pmk-stage/Koha/Plugin/PimpMyKoha/manifest.json
```

Canal `preview` : mêmes commandes avec `--channel preview`.

## 3. Installer sur KTD (≥ 25.11)

### Option A — KPZ dans l’interface

1. Instance KTD Koha **25.11+**, `enable_plugins` actif, **sans** ancien chargeur PMK dans `IntranetUserJS`.
2. **Outils → Plugins** : téléverser `/tmp/PimpMyKoha-stable.kpz`.
3. Redémarrer Plack si les routes API ne répondent pas :
   `koha-plack --restart <instance>`.
4. Vérifier :
   - Administration → Plugins affiche **PimpMyKoha** ;
   - `/api/v1/contrib/pmk/static/bootstrap.js` répond en session staff (HTTP 200) ;
   - console navigateur : pas d’alerte « Manifeste PMK inaccessible » ni « déjà chargé ».

### Option B — Stage monté via les helpers KTD (`ktd --plugins`)

KTD monte `$PLUGINS_DIR` sur `/kohadevbox/plugins`. Le stage PMK **doit** donc
être exactement `$PLUGINS_DIR/pmk` (basename `pmk`). Ne pas pointer
`PMK_PLUGIN_STAGE` vers `/tmp/…` avec ces helpers : le conteneur ne verrait pas
ce chemin.

```bash
# Depuis le clone PMK (chemins par défaut : ~/git/koha-plugins/pmk)
bash dev/koha/setup-ktd.sh               # clone KTD/Koha 25.11 si besoin + rebuild stage
bash dev/koha/ktd-pmk.sh up -d
bash dev/koha/ktd-pmk.sh --wait-ready 900
# Installer depuis le stage monté :
#   docker exec pmk-koha-1 koha-shell kohadev -c \
#     'cd /kohadevbox/koha && perl misc/devel/install_plugins.pl --include Koha::Plugin::PimpMyKoha'
#   docker exec pmk-koha-1 koha-plack --restart kohadev
bash dev/koha/run-ktd-plan.sh
```

Pour un stage ailleurs, garder le basename `pmk` et exporter le parent comme
`PLUGINS_DIR`, ou :

```bash
export PMK_PLUGIN_STAGE="${HOME}/travail/koha-plugins/pmk"  # → PLUGINS_DIR=…/koha-plugins
```

### Option C — Compose isolé (`dev/koha/compose.yml`)

Ici le stage est monté explicitement via `PMK_PLUGIN_STAGE` (peut être `/tmp/…`) :

```bash
python3 plugin/build.py --channel stable --stage /tmp/pmk-stage --output /tmp/PimpMyKoha-stable.kpz
export PMK_KOHA_SOURCE=/chemin/koha-25.11
export PMK_PLUGIN_STAGE=/tmp/pmk-stage
docker compose -f dev/koha/compose.yml up -d
docker compose -f dev/koha/compose.yml exec -T koha bash < dev/koha/install-plugin.sh
```

Variables d’environnement (aucune valeur machine-auteur hardcodée) :

| Variable | Rôle |
|---|---|
| `PMK_ROOT` | Racine du clone (détectée depuis les scripts si absente) |
| `PLUGINS_DIR` | Parent monté par `ktd --plugins` (défaut `~/git/koha-plugins`) |
| `PMK_PLUGIN_STAGE` | Doit être `$PLUGINS_DIR/pmk` avec les helpers KTD ; libre avec compose isolé |
| `PROJECTS_DIR` / `KTD_HOME` / `SYNC_REPO` | Chemins KTD / sources Koha |
| `PMK_KOHA_USER` / `PMK_KOHA_PASSWORD` | Compte staff pour le smoke HTTP |
| `PMK_KOHA_IMAGE` | Image (`koha/koha-testing:25.11` ; variante flat locale optionnelle) |

## 4. Checklist smoke après install

- [ ] Koha ≥ 25.11 (`minimum_version` du plugin)
- [ ] Instance propre : pas de `window.PMKConfig` legacy
- [ ] `enable_plugins` + plugin listé
- [ ] Plack redémarré ; static bootstrap HTTP 200 authentifié
- [ ] `manifest.json` présent dans le stage/KPZ
- [ ] Event / chargement sans erreur manifeste

## 5. Contrôles sécurité (rejeu local type kohaqa)

```bash
# PreventSQLInjection (policy 2.000001)
perlcritic --profile dev/perlcritic-prevent-sqli.rc \
  Koha/Plugin/PimpMyKoha.pm Koha/Plugin/PimpMyKoha/*.pm

# eslint + no-unsanitized sur le périmètre plugin (base Koha/)
( cd tests && npm ci )
npx --prefix tests eslint -c eslint.config.mjs Koha/Plugin/PimpMyKoha/**/*.js
# équivalent : ( cd tests && npm run lint:security )
```

Voir [SECURITY.md](SECURITY.md) pour NEDAP/`Mojo::UserAgent` et la dette XSS des modules JS racine.

## 6. Hors périmètre de cette procédure

- Remédiation exhaustive `innerHTML` sur les ~119 JS racine (dette documentée)
- osv-scanner / cpan-audit (à ajouter si BibLibre les active)
- Réorganisation de l’arbre JS racine
- Split multi-plugins (exclu volontairement : un seul plugin)

Voir aussi [INSTALLATION-PLUGIN.md](INSTALLATION-PLUGIN.md), [PLUGIN-KOHA-PMK.md](PLUGIN-KOHA-PMK.md) et [dev/koha/PLAN-KTD.md](dev/koha/PLAN-KTD.md).
