#!/usr/bin/env bash

set -euo pipefail

SOURCE_ROOT="${WEDDING_PREVIEWS_ROOT:-/Users/rgniadek/wedding-previews}"
REMOTE_NAME="${1:-}"
BUCKET_NAME="${2:-}"
BASE_PREFIX="wedding-2026/previews"

if [[ -z "$REMOTE_NAME" || -z "$BUCKET_NAME" ]]; then
  echo "Usage: $0 <rclone-remote> <r2-bucket>" >&2
  exit 2
fi

MAPPINGS=(
  "Details|details"
  "Getting Ready|getting-ready"
  "Ceremony|ceremony"
  "Family|portraits/family"
  "Wedding Party|portraits/wedding-party"
  "Us|portraits/us"
  "Reception|reception"
  "Exit|exit"
)

for mapping in "${MAPPINGS[@]}"; do
  local_album="${mapping%%|*}"
  remote_album="${mapping#*|}"
  source_path="${SOURCE_ROOT}/${local_album}"
  target_path="${REMOTE_NAME}:${BUCKET_NAME}/${BASE_PREFIX}/${remote_album}"

  echo "==> Verifying ${local_album}"
  rclone check "$source_path" "$target_path" \
    --filter "+ *.jpg" \
    --filter "+ *.JPG" \
    --filter "- *" \
    --s3-no-check-bucket \
    --one-way \
    --checkers 8 \
    --progress
done

echo "All eight albums match their R2 destinations."
