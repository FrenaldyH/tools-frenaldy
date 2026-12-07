#!/usr/bin/env bash
# Recipe to (re)build the evillimiter venv — analogous to deephat's Modelfile.
# The venv (build output) lives in Sandbox, NOT in Tools; this script is the
# portable recipe that regenerates it.
#
# Usage:
#   bash install.sh            build the venv (fails if it already exists)
#   bash install.sh --force    remove the existing venv and rebuild it
set -euo pipefail

# Where the venv (build output) lives. Sandbox is for installs/experiments;
# Tools only holds this recipe, mirroring how deephat keeps its Modelfile here
# while the actual model lives in ollama's store.
VENV_DIR="$HOME/Sandbox/cyber-playground/evillimiter-venv"

# A venv is not relocatable: absolute paths are baked into the bin/ shebangs.
# So we never "mv" it — we rebuild. Refuse to clobber unless --force is given.
if [ -d "$VENV_DIR" ]; then
    if [ "${1:-}" == "--force" ]; then
        echo "==> Removing existing venv: $VENV_DIR"
        rm -rf "$VENV_DIR"
    else
        echo "venv already exists: $VENV_DIR"
        echo "Pass --force to rebuild it from scratch."
        exit 1
    fi
fi

# 1. Create an isolated venv. Ubuntu's PEP 668 blocks system-wide `sudo pip`,
#    so an isolated environment is the sanctioned way to install pip packages.
echo "==> Creating venv: $VENV_DIR"
python3 -m venv "$VENV_DIR"

# 2. Install evillimiter into the venv (no sudo: the venv is user-owned).
echo "==> Installing evillimiter"
"$VENV_DIR/bin/pip" install --quiet evillimiter

# 3. Pin setuptools < 81. evillimiter imports the old `pkg_resources` API, which
#    setuptools removed in >= 81 — newer setuptools would raise ModuleNotFoundError.
echo "==> Pinning setuptools<81 (restores pkg_resources)"
"$VENV_DIR/bin/pip" install --quiet "setuptools<81"

# Done. Running needs root: raw sockets for ARP + tc/iptables for shaping.
echo
echo "Done. Run with (root needed for raw sockets + tc/iptables):"
echo "  sudo $VENV_DIR/bin/evillimiter"
