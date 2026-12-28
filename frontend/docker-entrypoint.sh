#!/bin/sh
set -eu
: "${API_ORIGIN:=http://127.0.0.1:8000}"
envsubst '${API_ORIGIN}' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
nginx -t
exec nginx -g 'daemon off;'
