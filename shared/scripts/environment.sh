#!/usr/bin/env bash
# environment.sh: checks that the computer (or workspace) has the programs the plugin needs, and for
# each missing one says how to install it. Never shows secret keys.
#
# Usage:   bash environment.sh            basic checks (websites)
#          bash environment.sh --film     adds programs for cinematic sites
#
# Exit codes: 0 = everything required is present, 1 = something required is missing.
set -uo pipefail

needs_film_tools=false
[[ "${1:-}" == "--film" ]] && needs_film_tools=true

operating_system="$(uname -s)"
missing_required=0

install_hint() {
  # Install hint for program $1, by operating system.
  local program="$1"
  case "$operating_system:$program" in
    Darwin:node)    echo "download from https://nodejs.org (LTS) or: brew install node" ;;
    Darwin:gh)      echo "brew install gh" ;;
    Darwin:ffmpeg)  echo "brew install ffmpeg" ;;
    Darwin:python3) echo "brew install python" ;;
    Darwin:git)     echo "xcode-select --install" ;;
    Linux:node)     echo "https://nodejs.org (LTS) or your distribution's package manager" ;;
    Linux:gh)       echo "https://cli.github.com (instructions for your distribution)" ;;
    Linux:ffmpeg)   echo "sudo apt install ffmpeg (Debian/Ubuntu)" ;;
    Linux:python3)  echo "sudo apt install python3" ;;
    Linux:git)      echo "sudo apt install git" ;;
    MINGW*:*|MSYS*:*|CYGWIN*:*) echo "winget install $program (or the official installer)" ;;
    *:chrome)       echo "install Google Chrome, or set CHROME_PATH to the browser path" ;;
    *)              echo "see the official documentation of $program" ;;
  esac
}

check_program() {
  # $1 = command, $2 = what it is for, $3 = required|optional
  local program="$1" purpose="$2" importance="$3"
  if command -v "$program" >/dev/null 2>&1; then
    local version
    local version_flag="--version"
    [[ "$program" == ffmpeg || "$program" == ffprobe ]] && version_flag="-version"
    version="$("$program" "$version_flag" 2>/dev/null | head -n 1)"
    printf "  OK       %-8s %s\n" "$program" "${version:-installed}"
  else
    printf "  MISSING  %-8s needed for: %s\n           how to install: %s\n" \
      "$program" "$purpose" "$(install_hint "$program")"
    [[ "$importance" == "required" ]] && missing_required=1
  fi
}

find_chrome() {
  local candidates=(
    "${CHROME_PATH:-}"
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    "/Applications/Chromium.app/Contents/MacOS/Chromium"
    "/usr/bin/google-chrome" "/usr/bin/google-chrome-stable"
    "/usr/bin/chromium" "/usr/bin/chromium-browser" "/snap/bin/chromium"
    "/c/Program Files/Google/Chrome/Application/chrome.exe"
    "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
  )
  local candidate
  for candidate in "${candidates[@]}"; do
    [[ -n "$candidate" && -x "$candidate" ]] && { echo "$candidate"; return 0; }
  done
  return 1
}

echo "Environment check ($operating_system)"
echo
echo "Basic programs:"
check_program node    "build and test sites (Astro, Next.js, check scripts, hooks)" required
check_program npm     "install site libraries" required
check_program git     "save project versions" required
check_program python3 "image, cost and check scripts" required
check_program gh      "connect GitHub (recipe library, publishing)" optional

if command -v node >/dev/null 2>&1; then
  node_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  if (( node_major < 20 )); then
    echo "  WARNING: Node $node_major is old; modern frameworks need at least 20."
    missing_required=1
  fi
fi

if chrome_path="$(find_chrome)"; then
  printf "  OK       %-8s %s\n" "chrome" "$chrome_path"
else
  printf "  MISSING  %-8s needed for: screenshots and automated checks\n           how to install: %s\n" \
    "chrome" "$(install_hint chrome)"
fi

if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    echo "  OK       GitHub: already logged in"
  else
    echo "  TO DO    GitHub: not logged in yet (command: gh auth login)"
  fi
fi

if command -v blender >/dev/null 2>&1; then
  echo "  OK       blender  (optional: 3D plates with Cinematic UI rigs)"
fi

if $needs_film_tools; then
  echo
  echo "Programs for cinematic sites:"
  check_program ffmpeg  "assemble clips and extract frames" required
  check_program ffprobe "read clip duration and resolution" required
fi

echo
if (( missing_required )); then
  echo "Result: something required is missing (see above)."
  exit 1
fi
echo "Result: everything required is present."
exit 0
