// Two panel buttons, each with a popup: the calendar web app, and Tugas with its open-task count.
// Nothing here talks to Notion or to the keyring: that code runs in other processes,
// because a mistake inside GNOME Shell takes the whole desktop down (see audit-perubahan.md).
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

import {AppPopup} from './popup.js';

// Google Calendar web app installed from Brave
const CALENDAR_APP = 'brave-kjbdgfilnfhdoflbpgamdcdgpehopbep-Default.desktop';
const CALENDAR_SIZE = [1080, 760];
const TASKS_APP = 'id.fren.Tugas.desktop';
const REFRESH_SECONDS = 300;
const LOCKED_RETRY_SECONDS = 20;
const PROBLEMS = {2: '?', 3: '🔒'}; // exit codes of count.js; anything else shows '!'

// Panel icon that runs an action when clicked
function iconButton(name, icon, action) {
    const button = new PanelMenu.Button(0.5, name, true);
    const box = new St.BoxLayout();
    box.add_child(new St.Icon({icon_name: icon, style_class: 'system-status-icon'}));
    button.add_child(box);
    const click = new Clutter.ClickGesture();
    click.connect('recognize', action);
    button.add_action(click);
    button.box = box;
    return button;
}

export default class PanelPintasExtension extends Extension {
    enable() {
        this._calendar = iconButton('Google Calendar', 'x-office-calendar-symbolic', () => this._calendarPopup.toggle());
        this._tasks = iconButton('Tugas', 'object-select-symbolic', () => this._popup.toggle());
        this._count = new St.Label({text: '…', y_align: Clutter.ActorAlign.CENTER});
        this._tasks.box.add_child(this._count);
        Main.panel.addToStatusArea(`${this.uuid}-calendar`, this._calendar);
        Main.panel.addToStatusArea(`${this.uuid}-tasks`, this._tasks);

        this._calendarPopup = new AppPopup(this._calendar, 'Google Calendar', CALENDAR_APP, CALENDAR_SIZE);
        this._popup = new AppPopup(this._tasks, 'Tugas', TASKS_APP);
        // Sent by the Tugas window on Escape, because a popup may not minimize itself
        this._signal = Gio.DBus.session.signal_subscribe('id.fren.Tugas', 'id.fren.Tugas', 'Hide', '/id/fren/Tugas', null,
            Gio.DBusSignalFlags.NONE, () => this._popup.hide());
        this._settings = this.getSettings();
        Main.wm.addKeybinding('toggle-tasks', this._settings, Meta.KeyBindingFlags.IGNORE_AUTOREPEAT,
            Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW, () => this._popup.toggle());

        // count.js and the window both write the number to this file
        this._file = Gio.File.new_for_path(`${GLib.get_user_runtime_dir()}/tugas-count`);
        this._monitor = this._file.monitor_file(Gio.FileMonitorFlags.NONE, null);
        this._monitor.connect('changed', () => this._showCount());
        this._stop = new Gio.Cancellable();
        this._update();
    }

    disable() {
        Main.wm.removeKeybinding('toggle-tasks');
        Gio.DBus.session.signal_unsubscribe(this._signal);
        this._popup.destroy();
        this._calendarPopup.destroy();
        this._stop.cancel();
        this._monitor.cancel();
        if (this._timer)
            GLib.source_remove(this._timer);
        this._tasks.destroy();
        this._calendar.destroy();
        this._popup = this._calendarPopup = this._settings = this._stop = this._monitor = this._file = this._timer = this._tasks = this._calendar = this._count = null;
    }

    _showCount() {
        this._file.load_contents_async(this._stop, (file, result) => {
            try {
                this._count.text = new TextDecoder().decode(file.load_contents_finish(result)[1]);
            } catch {
                // Disabled meanwhile, or the file is being replaced; the next change fires again
            }
        });
    }

    // Let count.js ask Notion, then plan the next round
    _update() {
        this._timer = 0;
        const process = Gio.Subprocess.new(['timeout', '40', 'gjs', '-m', `${this.path}/count.js`], Gio.SubprocessFlags.STDERR_SILENCE);
        process.wait_async(this._stop, (_, result) => {
            try {
                process.wait_finish(result);
            } catch {
                return; // disabled meanwhile
            }
            const code = process.get_if_exited() ? process.get_exit_status() : 1;
            if (code === 0)
                this._showCount();
            else
                this._count.text = PROBLEMS[code] ?? '!';
            this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, code === 3 ? LOCKED_RETRY_SECONDS : REFRESH_SECONDS, () => {
                this._update();
                return GLib.SOURCE_REMOVE;
            });
        });
    }
}
