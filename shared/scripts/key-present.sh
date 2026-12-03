#!/usr/bin/env bash
# key-present.sh: says whether a secret key is available, WITHOUT ever showing its value.
#
# Usage:   bash key-present.sh KEY_NAME [path/to/.env]
# Example: bash key-present.sh FAL_KEY project/.env
#
# Looks first in the session's environment variables, then in the given .env file
# (default: ./.env). Prints only "present (...)" or "absent".
#
# Exit codes: 0 = present, 1 = absent, 3 = wrong usage.
set -euo pipefail

key_name="${1:-}"
env_file="${2:-.env}"

if [[ -z "$key_name" || ! "$key_name" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
  echo "Usage: bash key-present.sh KEY_NAME [.env file]" >&2
  exit 3
fi

# 1) Environment variable: ${!key_name} reads the variable whose name is in key_name.
if [[ -n "${!key_name:-}" ]]; then
  echo "$key_name: present (session environment variable)"
  exit 0
fi

# 2) .env file: look for a line "NAME=value" (also with "export" in front) with a non-empty value.
if [[ -f "$env_file" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    line="${line#"${line%%[![:space:]]*}"}"          # strip leading spaces
    [[ "$line" == export\ * ]] && line="${line#export }"
    [[ "$line" == "$key_name="* ]] || continue
    value="${line#"$key_name="}"
    value="${value%\"}"; value="${value#\"}"; value="${value%\'}"; value="${value#\'}"
    if [[ -n "${value//[[:space:]]/}" ]]; then
      echo "$key_name: present (file $env_file)"
      exit 0
    fi
  done < "$env_file"
fi

echo "$key_name: absent"
exit 1
