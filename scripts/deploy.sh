#!/bin/sh
# Copies the committed code to the server, builds it there and starts it.
#   HOST=root@your-server sh scripts/deploy.sh
# The first time, put the settings in /opt/ihsan/.env on the server (see README.md).
set -eu
cd "$(dirname "$0")/.."
: "${HOST:?Set HOST, such as root@your-server}"
DIR=/opt/ihsan
SSH="ssh -o BatchMode=yes ${SSH_CONTROL:+-o ControlPath=$SSH_CONTROL}"

[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first: only committed code is deployed."; exit 1; }
$SSH "$HOST" "test -f $DIR/.env" || { echo "$DIR/.env is missing on the server."; exit 1; }
git archive HEAD | $SSH "$HOST" "rm -rf $DIR/app && mkdir -p $DIR/app && tar -x -C $DIR/app"
$SSH "$HOST" "cd $DIR/app && mkdir -p ../rates && { [ -f ../rates/bajus-rates.json ] || cp src/lib/metals/bajus-rates.json ../rates/; } \
  && docker compose --env-file ../.env up -d --build --quiet-pull --remove-orphans \
  && install -m 644 scripts/ihsan.cron /etc/cron.d/ihsan \
  && for i in \$(seq 1 30); do sleep 2; curl -fsS -o /dev/null http://127.0.0.1:8791/ && echo 'up' && docker image prune -f --filter label=com.docker.compose.project=ihsan >/dev/null && exit 0; done; \
  docker compose --env-file ../.env logs --tail 40; exit 1"
