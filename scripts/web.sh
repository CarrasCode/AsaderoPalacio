#!/usr/bin/env bash
# One pass of the site's automation (see .gitea/workflows/web.yml):
#   1. reads the opening hours from Google; if that fails, uses the last answer;
#   2. publishes when the code or the hours are not the published ones, or PUBLISH=true;
#   3. checks the site and tells Telegram about problems (scripts/vigilancia.mjs).
# A failed publication is tried again in the next pass.
#
# STATE keeps the last Google answer, what was published and the problems already told.
set -uo pipefail
cd "$(dirname "$0")/.."

STATE=${STATE:-/estado}
answer=$STATE/google-location.json
published=$STATE/publicado
hours=src/data/horario-google.ts
export npm_config_store_dir=$STATE/pnpm
mkdir -p "$STATE"
# Keys of a pass that was killed; there is never more than one pass at a time.
rm -rf /dev/shm/asadero-web-*

# Google only allows temporary storage: 30 days at most.
find "$STATE" -maxdepth 2 \( -name google-location.json -o -name cierres.json \) -mtime +28 -delete

export HORARIO=ok PUBLICAR=ok
ready=true
if node scripts/google-location.mjs "$answer.new" && node scripts/google-hours.mjs "$answer.new"; then
  mv "$answer.new" "$answer"
  # Closed days for the sales dashboard on the same machine, which only reads this file. The
  # site does not depend on it.
  node scripts/closures.mjs "$answer" "$STATE/cierres/cierres.json" || echo 'Closed days for the dashboard not written'
else
  HORARIO=fallo
  rm -f "$answer.new"
  [ -f "$answer" ] && node scripts/google-hours.mjs "$answer" || ready=false
fi

# The site's dependencies do not inherit the credentials. It is not a full wall: they run as the
# same user. A stalled build ends as a failed publication, which the monitor counts.
build() (
  unset "${!GOOGLE_@}" "${!DEPLOY_@}" "${!TELEGRAM_@}" HEALTHCHECK_URL
  timeout -k 10 240 pnpm install --frozen-lockfile --reporter=append-only &&
    timeout -k 10 120 pnpm astro build && [ -s dist/index.html ]
)

# Pages last, so they never ask for a file that is not there yet.
pack() (
  cd dist && { find . -type f ! -name '*.html' -print0; find . -type f -name '*.html' -print0; } |
    tar -c --null --files-from=-
)

publish() {
  build || return 1
  local keys
  keys=$(mktemp -d /dev/shm/asadero-web-XXXXXX) || return 1 # memory: gone if the machine stops
  (
    trap 'rm -rf "$keys"' EXIT
    umask 077
    printf '%s\n' "$DEPLOY_KEY" > "$keys/key"
    printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$keys/hosts"
    # The server ties this key to one command: unpack into the web folder.
    pack | timeout -k 10 300 ssh -T -i "$keys/key" -p "$DEPLOY_PORT" -o BatchMode=yes -o IdentitiesOnly=yes \
      -o ConnectTimeout=20 -o ServerAliveInterval=15 -o UserKnownHostsFile="$keys/hosts" "$DEPLOY_USER@$DEPLOY_HOST"
  )
}

commit=$(git rev-parse HEAD)
sum=$(sha256sum < "$hours")
old_commit='' old_sum=''
if [ -f "$published" ]; then { read -r old_commit; read -r old_sum; } < "$published"; fi

# Without any answer of Google the hours are the empty ones of the repository: publishing them
# would remove the special days from the site, so it waits.
wanted=false
if [ "${PUBLISH:-}" = true ] || [ "$commit" != "$old_commit" ]; then wanted=true; fi
if [ "$ready" = true ] && [ "$sum" != "$old_sum" ]; then wanted=true; fi

if [ "$wanted" = true ] && [ "$ready" = false ]; then
  PUBLICAR=fallo
  echo 'No opening hours: the site is not published until Google answers' >&2
elif [ "$wanted" = true ]; then
  # Until it ends well nothing is known about the site: any later pass publishes again.
  rm -f "$published"
  if publish; then
    printf '%s\n%s\n' "$commit" "$sum" > "$published"
    echo 'Site published'
  else
    PUBLICAR=fallo
    echo 'The site was not published' >&2
  fi
else
  echo 'Nothing to publish'
fi

node scripts/vigilancia.mjs "$STATE/vigilancia.json" || exit 1
# Tells healthchecks.io that this machine is alive.
if [ -n "${HEALTHCHECK_URL:-}" ]; then
  printf 'url = "%s"\n' "$HEALTHCHECK_URL" | curl -fsS --max-time 10 --retry 2 -o /dev/null --config - || true
fi
[ "$HORARIO" = ok ] && [ "$PUBLICAR" = ok ]
