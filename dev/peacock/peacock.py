#!/usr/bin/env python3
"""Unique, muted VS Code window colors per project (uses the Peacock extension's settings).

  peacock-list                list all projects and their colors
  peacock-shuffle [folder]    new random color for one project (default: current folder)
  peacock-fix                 give every duplicate its own color

One script, three symlinks in ~/.local/bin: the name it is called by picks the action.
"""
import colorsys
import json
import math
import os
import random
import re
import shutil
import sqlite3
import sys
import urllib.parse
from pathlib import Path

HOME = Path.home()
USER = HOME / ".config/Code/User"
TEXT = "#e7e7e7"
QUEUE = 9          # colors prepared for projects that Peacock will color by itself
SIMILAR = 0.03     # OKLab distance below which two colors are hard to tell apart


# ---------------------------------------------------------------- colors

def rgb(color):
    return [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]


def linear(color):
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb(color)]


def oklab(color):
    """Color space where distance matches what the eye sees."""
    r, g, b = linear(color)
    l, m, s = (math.cbrt(v) for v in (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
                                      0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
                                      0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b))
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def lighten(color, percent=5):
    """Same calculation as Peacock uses for the activity bar."""
    h, l, s = colorsys.rgb_to_hls(*rgb(color))
    return "#" + "".join(f"{round(c * 255):02x}" for c in colorsys.hls_to_rgb(h, min(1, l + percent / 100), s))


def readable(color):
    def luminance(c):
        return sum(k * v for k, v in zip((0.2126, 0.7152, 0.0722), linear(c)))
    return (luminance(TEXT) + 0.05) / (luminance(color) + 0.05) >= 4.5


def new_color(used):
    """Random muted color, picked from the candidates farthest from all used ones."""
    candidates = []
    while len(candidates) < 400:
        channels = colorsys.hls_to_rgb(random.random(), random.uniform(0.21, 0.33), random.uniform(0.10, 0.42))
        color = "#" + "".join(f"{round(c * 255):02x}" for c in channels)
        if readable(lighten(color)) and color not in used:
            candidates.append(color)
    taken = [oklab(c) for c in used]
    room = {c: min((math.dist(oklab(c), t) for t in taken), default=1) for c in candidates}
    color = random.choice(sorted(room, key=room.get, reverse=True)[:12])
    return color, room[color]


# ---------------------------------------------------------------- settings files

def parse(text):
    """JSON with // comment lines and trailing commas, as VS Code allows."""
    return json.loads(re.sub(r",(\s*[}\]])", r"\1", re.sub(r"^\s*//.*$", "", text, flags=re.M)))


def color_file(folder):
    return Path(folder) / ".vscode/settings.json"


def local_projects():
    """Folders VS Code has opened that carry a color, longest-colored first."""
    known = json.loads((USER / "globalStorage/storage.json").read_text()).get("profileAssociations", {}).get("workspaces", {})
    found = {}
    for uri in known:
        if uri.startswith("file://"):
            folder = urllib.parse.unquote(uri[7:])
            try:
                found[folder] = parse(color_file(folder).read_text())["peacock.color"].lower()
            except (OSError, KeyError, ValueError):
                continue  # no settings, no color, or a file this script cannot read
    return dict(sorted(found.items(), key=lambda item: color_file(item[0]).stat().st_mtime))


def remote_projects():
    """Colors on servers cannot be read directly, but Peacock remembers them."""
    try:
        with sqlite3.connect(f"file:{USER}/globalStorage/state.vscdb?mode=ro", uri=True) as db:
            row = db.execute("select value from ItemTable where key = 'johnpapa.vscode-peacock'").fetchone()
    except sqlite3.Error:
        return {}
    picks = json.loads(row[0]).get("peacock.surpriseMeStartupSelections", {}) if row else {}
    return {urllib.parse.unquote(k.split("vscode-remote://", 1)[1]): v.lower() for k, v in picks.items() if "vscode-remote://" in k}


def save_color(folder, color):
    file = color_file(folder)
    text = file.read_text() if file.exists() else "{}"
    try:
        settings = json.loads(text)
    except ValueError:
        sys.exit(f"{file} berisi komentar, jadi tidak saya ubah. Pakai Peacock: Change to a Favorite Color.")
    light, dim = lighten(color), TEXT + "99"
    colors = settings.setdefault("workbench.colorCustomizations", {})
    for bar in ("activityBar", "activityBarTop"):
        colors.update({f"{bar}.activeBackground": light, f"{bar}.background": light, f"{bar}.activeBorder": TEXT,
                       f"{bar}.foreground": TEXT, f"{bar}.inactiveForeground": dim})
    colors.update({
        "commandCenter.border": dim, "commandCenter.foreground": TEXT, "sash.hoverBorder": light,
        "statusBar.background": color, "statusBar.debuggingBackground": color, "statusBar.debuggingForeground": TEXT,
        "statusBar.foreground": TEXT, "statusBar.inactiveBackground": color, "statusBarItem.hoverBackground": light,
        "statusBarItem.remoteBackground": light, "statusBarItem.remoteForeground": TEXT,
        "titleBar.activeBackground": color, "titleBar.activeForeground": TEXT,
        "titleBar.inactiveBackground": color + "99", "titleBar.inactiveForeground": dim})
    settings["peacock.color"] = color
    file.parent.mkdir(exist_ok=True)
    file.write_text(json.dumps(settings, indent=4, ensure_ascii=False) + "\n")


def refill_queue(used):
    """Replace Peacock's favorites by unused colors, so new projects start out unique."""
    file = USER / "settings.json"
    text = file.read_text()
    used, queue = set(used), []
    for number in range(1, QUEUE + 1):
        color, _ = new_color(used)
        used.add(color)
        queue.append({"name": f"Redup {number}", "value": color})
    block = json.dumps(queue, indent=4).replace("\n", "\n    ")
    text, count = re.subn(r'"peacock\.favoriteColors": \[.*?\n    \]', lambda _: f'"peacock.favoriteColors": {block}', text, flags=re.S)
    if count != 1:
        sys.exit("Daftar peacock.favoriteColors tidak ditemukan di settings.json; antrean warna tidak diubah.")
    parse(text)  # never write a file VS Code cannot read
    shutil.copy(file, file.with_name("settings.json.bak-peacock"))
    file.write_text(text)


# ---------------------------------------------------------------- commands

def swatch(color):
    return "\033[48;2;{};{};{}m      \033[0m".format(*(round(c * 255) for c in rgb(color)))


def short(folder):
    return str(folder).replace(str(HOME), "~", 1)


def show():
    projects = [(short(f), c) for f, c in local_projects().items()] + [(f"{f} (server)", c) for f, c in remote_projects().items()]
    colors = [c for _, c in projects]
    for name, color in projects:
        print(swatch(color), color, name, "  <- KEMBAR" if colors.count(color) > 1 else "")
    double = len(colors) != len(set(colors))
    print("\nAda yang kembar. Jalankan: peacock-fix" if double else f"\n{len(colors)} proyek, semua warnanya berbeda.")


def recolor(folder):
    used = {c for f, c in local_projects().items() if f != str(folder)} | set(remote_projects().values())
    color, room = new_color(used)
    save_color(folder, color)
    print(swatch(color), color, short(folder), "  (mirip dengan warna lain; pilihan yang tersisa sedikit)" if room < SIMILAR else "")


def main(command, args):
    if any(a.startswith("-") for a in args):
        print(__doc__.strip())
        sys.exit(0 if args[0] in ("-h", "--help") else 2)
    if command == "peacock-shuffle" and len(args) <= 1:
        folder = Path(args[0] if args else ".").resolve()
        if not folder.is_dir():
            sys.exit(f"Folder tidak ada: {folder}")
        recolor(folder)
        extra = {str(folder): parse(color_file(folder).read_text())["peacock.color"]}
        refill_queue({*local_projects().values(), *remote_projects().values(), *extra.values()})
    elif command == "peacock-fix" and not args:
        seen, fixed = set(remote_projects().values()), 0
        for folder, color in local_projects().items():
            if color in seen:
                recolor(folder)
                fixed += 1
            seen.add(color)
        refill_queue({*local_projects().values(), *remote_projects().values()})
        print(f"{fixed} proyek diganti." if fixed else "Tidak ada yang kembar.")
    elif command == "peacock-list" and not args:
        show()
    else:
        print(__doc__.strip())
        sys.exit(2)


if __name__ == "__main__":
    main(Path(sys.argv[0]).name, sys.argv[1:])
