#!/usr/bin/env bash
# Resolve PLUGINS_DIR + STAGE for the named KTD project (pmk).
# KTD --plugins mounts $PLUGINS_DIR at /kohadevbox/plugins ; the PMK stage
# must therefore be exactly $PLUGINS_DIR/pmk (directory basename "pmk").
#
# Sourced by setup-ktd.sh, ktd-pmk.sh and run-ktd-plan.sh.
# Inputs (optional): PMK_PLUGIN_STAGE, PLUGINS_DIR, PROJECTS_DIR / HOME.
# Outputs: PLUGINS_DIR, STAGE (absolute paths).

PROJECTS_DIR="${PROJECTS_DIR:-${HOME}/git}"

if [ -n "${PMK_PLUGIN_STAGE:-}" ]; then
  mkdir -p "${PMK_PLUGIN_STAGE}"
  STAGE="$(cd "${PMK_PLUGIN_STAGE}" && pwd)"
  if [ "$(basename "${STAGE}")" != "pmk" ]; then
    echo "PMK_PLUGIN_STAGE must end with /pmk (KTD mounts \$PLUGINS_DIR/pmk as /kohadevbox/plugins/pmk)." >&2
    echo "Got: ${STAGE}" >&2
    echo "Example: export PMK_PLUGIN_STAGE=\"\${HOME}/git/koha-plugins/pmk\"" >&2
    exit 1
  fi
  PLUGINS_DIR="$(dirname "${STAGE}")"
else
  PLUGINS_DIR="${PLUGINS_DIR:-${PROJECTS_DIR}/koha-plugins}"
  mkdir -p "${PLUGINS_DIR}/pmk"
  STAGE="$(cd "${PLUGINS_DIR}/pmk" && pwd)"
  PLUGINS_DIR="$(cd "${PLUGINS_DIR}" && pwd)"
fi

export PLUGINS_DIR STAGE
