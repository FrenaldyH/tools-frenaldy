#!/usr/bin/env bash
# Runs the peacock-* commands against a made-up home folder; the real settings are not touched
set -eu
here=$(dirname "$(readlink -f "$0")"); H=$(mktemp -d); U=$H/.config/Code/User; mkdir -p "$U/globalStorage"
HOME=$H python3 - <<'PY'
import json, os, sqlite3
h = os.environ["HOME"]; u = h + "/.config/Code/User"
names = [f"p{i:02}" for i in range(30)]
for i, n in enumerate(names):                      # 30 projects, 10 of them with the same color
    os.makedirs(f"{h}/{n}/.vscode")
    json.dump({"editor.tabSize": 2, "peacock.color": "#5a3743" if i < 10 else f"#2d4f{i + 16:02x}"}, open(f"{h}/{n}/.vscode/settings.json", "w"))
os.makedirs(h + "/kosong"); os.makedirs(h + "/komentar/.vscode"); open(h + "/komentar/.vscode/settings.json", "w").write('{\n  // mine\n  "peacock.color": "#111111"\n}')
json.dump({"profileAssociations": {"workspaces": {f"file://{h}/{n}": "x" for n in names + ["kosong", "komentar", "sudah-dihapus"]}}}, open(u + "/globalStorage/storage.json", "w"))
open(u + "/settings.json", "w").write('{\n    // keep me\n    "peacock.favoriteColors": [\n        {\n            "name": "a",\n            "value": "#5a3743"\n        }\n    ],\n    "editor.fontSize": 15,\n}\n')
db = sqlite3.connect(u + "/globalStorage/state.vscdb"); db.execute("create table ItemTable(key, value)")
db.execute("insert into ItemTable values('johnpapa.vscode-peacock', ?)", [json.dumps({"peacock.surpriseMeStartupSelections": {"workspaceFolder:vscode-remote://ssh-remote%2Bx/home/a/infra": "#5a3743"}})]); db.commit()
PY
export HOME=$H
for name in list shuffle fix; do ln -s "$here/peacock.py" "$H/peacock-$name"; done
"$H/peacock-list" | grep -c KEMBAR | grep -qx 11 && echo "ok  11 kembar terdeteksi, termasuk yang di server"
"$H/peacock-fix" | grep -q "10 proyek diganti" && echo "ok  10 diganti, warna server dibiarkan"
"$H/peacock-list" | grep -q "32 proyek, semua warnanya berbeda" && echo "ok  semua unik"
grep -q '"editor.tabSize": 2' "$H/p00/.vscode/settings.json" && echo "ok  pengaturan lain di proyek tetap ada"
grep -q "// keep me" "$U/settings.json" && grep -c '"name": "Redup' "$U/settings.json" | grep -qx 9 && echo "ok  antrean 9 warna baru, komentar tetap ada"
(cd "$H/kosong" && "$H/peacock-shuffle" >/dev/null) && grep -q peacock.color "$H/kosong/.vscode/settings.json" && echo "ok  acak di folder tanpa warna"
before=$(cat "$H/komentar/.vscode/settings.json"); ! "$H/peacock-shuffle" "$H/komentar" 2>/dev/null; [ "$before" = "$(cat "$H/komentar/.vscode/settings.json")" ] && echo "ok  berkas berkomentar tidak dirusak"
python3 - <<'PY'
import glob, json, os, re
h = os.environ["HOME"]; used = [json.load(open(f))["peacock.color"] for f in glob.glob(h + "/p*/.vscode/settings.json")]
queue = re.findall(r'"value": "(#\w+)"', open(h + "/.config/Code/User/settings.json").read())
assert len(set(queue)) == 9 and not set(queue) & set(used); print("ok  antrean tidak memakai warna yang sudah dipakai")
PY
"$H/peacock-fix" --help | grep -q peacock-shuffle && ! "$H/peacock-fix" salah >/dev/null && echo "ok  bantuan tampil, argumen salah ditolak"
