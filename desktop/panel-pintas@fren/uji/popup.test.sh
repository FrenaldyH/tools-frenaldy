#!/usr/bin/env bash
# Tests both panel popups in a separate, invisible GNOME session with real mouse clicks.
#   popup.test.sh          stand-in: a GTK window with the calendar's application id
#   popup.test.sh brave    the real Brave, with an empty throwaway profile and a local page
set -u
here=$(dirname "$(readlink -f "$0")"); src=$(dirname "$here"); kind=${1:-gtk}
T=$(mktemp -d "${TMPDIR:-/tmp}/popup-$kind-XXXX")
id=brave-kjbdgfilnfhdoflbpgamdcdgpehopbep-Default
ext=$T/home/.local/share/gnome-shell/extensions; apps=$T/home/.local/share/applications
mkdir -p "$ext/probe@test" "$apps" "$T/home/.config/glib-2.0/settings" "$T/run"; chmod 700 "$T/run"
cp -rL "$src" "$ext/panel-pintas@fren"; cp "$here/probe.js" "$ext/probe@test/extension.js"
echo '{"uuid":"probe@test","name":"probe","description":"test","shell-version":["50"]}' > "$ext/probe@test/metadata.json"
# Tugas runs on made-up tasks, but under its real application id
sed -i "s/const id = demo ? .*/const id = 'id.fren.Tugas';/" "$ext/panel-pintas@fren/app.js"
printf '[Desktop Entry]\nType=Application\nName=Tugas\nExec=gjs -m %s/app.js --demo\nStartupWMClass=id.fren.Tugas\n' "$ext/panel-pintas@fren" > "$apps/id.fren.Tugas.desktop"
if [ "$kind" = brave ]; then
    run="/opt/brave.com/brave/brave-browser --user-data-dir=$T/profil --no-first-run --password-store=basic --disable-background-networking --disable-component-update --disable-sync --ozone-platform=wayland --app=file://$here/kalender.html"
    # A --app window has its own id, so accept any Brave window here
    sed -i "s/?\.id === this\._appId;/?.id === this._appId || (this._size \&\& window.wm_class?.startsWith('brave'));/" "$ext/panel-pintas@fren/popup.js"
    buttons="${BUTTONS:-78 48 17}"; bar=${BAR:-13}
else
    cat > "$T/kalender.js" <<JS
import Gtk from 'gi://Gtk?version=4.0'; import GLib from 'gi://GLib';
GLib.set_prgname('$id'); Gtk.init();
const w = new Gtk.Window({title: 'Kalender tiruan', default_width: 700, default_height: 500}); const loop = new GLib.MainLoop(null, false);
w.connect('close-request', () => (loop.quit(), false)); w.maximize(); w.present(); loop.run();
JS
    run="gjs -m $T/kalender.js"; buttons="${BUTTONS:-90 55 20}"; bar=${BAR:-20}
fi
printf '[Desktop Entry]\nType=Application\nName=Google Calendar\nExec=%s\nStartupWMClass=%s\n' "$run" $id > "$apps/$id.desktop"
printf "[org/gnome/shell]\nenabled-extensions=['panel-pintas@fren','probe@test']\nwelcome-dialog-last-shown-version='99'\n[org/gnome/desktop/interface]\ncolor-scheme='prefer-dark'\n[org/gnome/desktop/wm/preferences]\nbutton-layout=':minimize,maximize,close'\n" > "$T/home/.config/glib-2.0/settings/keyfile"
cat > "$T/session.sh" <<SH
ulimit -c 0
gnome-shell --headless --virtual-monitor 1920x1080 --wayland-display=uji --no-x11 >$T/shell.log 2>&1 &
for i in \$(seq 110); do grep -q "PROBE SELESAI" $T/shell.log 2>/dev/null && break; sleep .5; done
kill \$(jobs -p) 2>/dev/null; wait 2>/dev/null
SH
env -i PATH=/usr/bin:/bin LANG=C.UTF-8 USER="$USER" T="$T" KIND="$kind" BUTTONS="$buttons" BAR="$bar" HOME="$T/home" XDG_CONFIG_HOME="$T/home/.config" \
    XDG_DATA_HOME="$T/home/.local/share" XDG_CACHE_HOME="$T/home/.cache" XDG_RUNTIME_DIR="$T/run" XDG_SESSION_TYPE=wayland GSETTINGS_BACKEND=keyfile \
    timeout -k 3 65 dbus-run-session -- bash "$T/session.sh" >"$T/bus.log" 2>&1
grep -oE "PROBE.*" "$T/shell.log" | sed "s/^PROBE/[$kind]/"
sed '/PROBE SELESAI/,$d' "$T/shell.log" | grep -A3 -E "JS ERROR|cannot be minimized" | head -8
echo "[$kind] log dan gambar: $T"
