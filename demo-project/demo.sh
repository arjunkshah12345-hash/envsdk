#!/bin/bash
# envsdk demo — press Q W E R T Y to run commands
# Each key shows + runs instantly. Press in order for a perfect demo.

cd "$(dirname "$0")"

run() {
  echo ""
  echo "$ $1"
  eval "$1"
  echo ""
}

show_help() {
  echo ""
  echo "╔══════════════════════════════════════╗"
  echo "║    envsdk recording shortcuts        ║"
  echo "╠══════════════════════════════════════╣"
  echo "║  Q  validate  ✓ green checkmark      ║"
  echo "║  W  diff      compare local/remote    ║"
  echo "║  E  push      dry-run (safe preview)  ║"
  echo "║  R  push      for real                ║"
  echo "║  T  pull      fetch from platform     ║"
  echo "║  Y  validate  broken → fix → valid    ║"
  echo "║                                      ║"
  echo "║  H  help     Esc quit                ║"
  echo "╚══════════════════════════════════════╝"
  echo ""
}

show_help

while true; do
  read -rsn1 key
  key_lower="${key,,}"
  case "$key_lower" in
    q) run "npx envsdk validate" ;;
    w) run "npx envsdk diff testing" ;;
    e) run "npx envsdk push testing --dry-run" ;;
    r) run "npx envsdk push testing" ;;
    t) run "npx envsdk pull testing" ;;
    y) run "npx envsdk validate --env .env.invalid"
       echo "  → now with the .env fixed..."
       sleep 0.8
       run "npx envsdk validate" ;;
    h) show_help ;;
    $'\e') echo ""
       break ;;
  esac
done

echo "Demo done."
