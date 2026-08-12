#!/usr/bin/env bash

set -euo pipefail

SOURCE_ROOT="${WEDDING_PREVIEWS_ROOT:-/Users/rgniadek/wedding-previews}"
REMOTE_NAME="${1:-}"
BUCKET_NAME="${2:-}"
MODE="${3:---dry-run}"
BASE_PREFIX="wedding-2026/previews"

if [[ -z "$REMOTE_NAME" || -z "$BUCKET_NAME" ]]; then
  echo "Usage: $0 <rclone-remote> <r2-bucket> [--dry-run|--upload]" >&2
  exit 2
fi

if [[ "$MODE" != "--dry-run" && "$MODE" != "--upload" ]]; then
  echo "Mode must be --dry-run or --upload." >&2
  exit 2
fi

if ! command -v rclone >/dev/null 2>&1; then
  echo "rclone is not installed. Install it with: brew install rclone" >&2
  exit 1
fi

if [[ ! -d "$SOURCE_ROOT" ]]; then
  echo "Source directory does not exist: $SOURCE_ROOT" >&2
  exit 1
fi

if ! rclone listremotes | grep -Fxq "${REMOTE_NAME}:"; then
  echo "rclone remote '${REMOTE_NAME}' is not configured." >&2
  exit 1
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

RCLONE_FLAGS=(
  --filter "+ *.jpg"
  --filter "+ *.JPG"
  --filter "- *"
  --s3-no-check-bucket
  --check-first
  --checksum
  --transfers 4
  --checkers 8
  --progress
  --stats 5s
)

if [[ "$MODE" == "--dry-run" ]]; then
  RCLONE_FLAGS+=(--dry-run)
  echo "DRY RUN — no remote objects will be written."
else
  echo "UPLOAD — files will be copied to the private R2 bucket."
fi

echo "Source: $SOURCE_ROOT"
echo "Target: ${REMOTE_NAME}:${BUCKET_NAME}/${BASE_PREFIX}/"
echo

for mapping in "${MAPPINGS[@]}"; do
  local_album="${mapping%%|*}"
  remote_album="${mapping#*|}"
  source_path="${SOURCE_ROOT}/${local_album}"
  target_path="${REMOTE_NAME}:${BUCKET_NAME}/${BASE_PREFIX}/${remote_album}"

  if [[ ! -d "$source_path" ]]; then
    echo "Missing expected album directory: $source_path" >&2
    exit 1
  fi

  echo "==> ${local_album} -> ${BASE_PREFIX}/${remote_album}/"
  rclone copy "$source_path" "$target_path" "${RCLONE_FLAGS[@]}"
done

echo
if [[ "$MODE" == "--dry-run" ]]; then
  echo "Dry run complete. Re-run with --upload after reviewing the output."
else
  echo "Upload complete. Run scripts/verify-wedding-previews-r2.sh next."
fi
