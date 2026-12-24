import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Shell from 'gi://Shell';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Notion} from './notion.js';

// Google Calendar web app installed from Brave
const CALENDAR_APP = 'brave-kjbdgfilnfhdoflbpgamdcdgpehopbep-Default.desktop';
const NOTION_APP = 'com.notion.app.desktop.notion.desktop'; // flatpak
const MAX_ROWS = 15;
const REFRESH_SECONDS = 300;
const LOCKED_RETRY_SECONDS = 20;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Marker color per database, matching their icons in Notion
const COLORS = {College: '#d27e99', Life: '#98bb6c'};
const colorOf = source => COLORS[source.name] ?? '#7e9cd8';

// Ask the token.js helper. The keyring must never be touched from this process,
// see the note in token.js. `timeout` guarantees that this always returns.
async function readToken(helper, unlock) {
    const argv = ['timeout', unlock ? '120' : '10', 'gjs', '-m', helper];
    if (unlock)
        argv.push('--unlock');
    const process = Gio.Subprocess.new(argv, Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
    const output = await new Promise((resolve, reject) => {
        process.communicate_utf8_async(null, null, (_, result) => {
            try {
                resolve(process.communicate_utf8_finish(result)[1].trim());
            } catch (e) {
                reject(e);
            }
        });
    });
    const code = process.get_if_exited() ? process.get_exit_status() : -1;
    return {token: code === 0 ? output : null, missing: code === 2};
}

// Open an installed app, or focus it if it is already running
function openApp(id) {
    const app = Shell.AppSystem.get_default().lookup_app(id);
    app?.activate();
    return Boolean(app);
}

// Panel icon that opens (or focuses) the calendar web app
function calendarButton() {
    const button = new PanelMenu.Button(0.5, 'Google Calendar', true);
    button.add_child(new St.Icon({icon_name: 'x-office-calendar-symbolic', style_class: 'system-status-icon'}));
    const click = new Clutter.ClickGesture();
    click.connect('recognize', () => {
        if (!openApp(CALENDAR_APP))
            Main.notify('Panel Pintas', 'Aplikasi Google Calendar tidak ditemukan');
    });
    button.add_action(click);
    return button;
}

const TasksButton = GObject.registerClass(
class TasksButton extends PanelMenu.Button {
    _init(helper) {
        super._init(0.5, 'Tugas Notion');
        this._helper = helper; // path of token.js
        this._busy = false;
        this._retry = 0;
        this._client = null;
        this._sources = [];
        this._target = null; // database that receives new tasks
        this._loadedAt = 0;
        this._alive = true;

        const box = new St.BoxLayout();
        box.add_child(new St.Icon({icon_name: 'object-select-symbolic', style_class: 'system-status-icon'}));
        this._count = new St.Label({text: '…', y_align: Clutter.ActorAlign.CENTER});
        box.add_child(this._count);
        this.add_child(box);

        this._list = new PopupMenu.PopupMenuSection();
        this.menu.addMenuItem(this._list);
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        const row = new PopupMenu.PopupBaseMenuItem({reactive: false, can_focus: false});
        this._entry = new St.Entry({hint_text: 'Tambah tugas…', can_focus: true, x_expand: true});
        this._entry.clutter_text.connect('activate', () => this._add());
        row.add_child(this._entry);
        // Click to choose which database receives the new task
        this._picker = new St.Button({style_class: 'button', can_focus: true, visible: false});
        this._picker.connect('clicked', () => {
            const next = this._sources.indexOf(this._target) + 1;
            this._setTarget(this._sources[next % this._sources.length]);
        });
        row.add_child(this._picker);
        this.menu.addMenuItem(row);
        this.menu.addAction('Segarkan', () => this.refresh());
        this.menu.addAction('Buka Notion', () => {
            if (!openApp(NOTION_APP))
                Gio.AppInfo.launch_default_for_uri('https://www.notion.so', null);
        });

        // Refresh on open, but not more than once a minute
        this.menu.connect('open-state-changed', (_, open) => {
            if (open && GLib.get_monotonic_time() - this._loadedAt > 60e6)
                this.refresh();
        });
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, REFRESH_SECONDS, () => {
            this.refresh();
            return GLib.SOURCE_CONTINUE;
        });
        this.refresh();
    }

    // Kept as a method so tests can swap in a fake server.
    // Returns null (and explains itself in the menu) when there is no token yet.
    async _makeClient(unlock) {
        const {token, missing} = await readToken(this._helper, unlock);
        if (token)
            return new Notion(token);
        if (!this._alive)
            return null;
        this._list.removeAll();
        if (missing) {
            this._count.text = '?';
            this._message('Token Notion belum dipasang (jalankan: tools panel-pintas)');
        } else {
            this._count.text = '🔒';
            this._message('Keyring masih terkunci');
            this._list.addAction('Buka kunci…', () => this.refresh(true));
            // Another app usually unlocks it soon after login, so look again shortly
            this._retry ||= GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, LOCKED_RETRY_SECONDS, () => {
                this._retry = 0;
                this.refresh();
                return GLib.SOURCE_REMOVE;
            });
        }
        return null;
    }

    _message(text) {
        this._list.addMenuItem(new PopupMenu.PopupMenuItem(text, {reactive: false}));
    }

    _setTarget(source) {
        this._target = source ?? null;
        this._entry.hint_text = source ? `Tambah ke ${source.name}…` : 'Tambah tugas…';
        this._picker.visible = this._sources.length > 1;
        if (source) {
            this._picker.label = source.name;
            this._picker.style = `color: ${colorOf(source)};`;
        }
    }

    async refresh(unlock = false) {
        if (this._busy)
            return;
        this._busy = true;
        try {
            this._client ??= await this._makeClient(unlock);
            if (!this._alive || !this._client)
                return;
            const sources = await this._client.sources();
            const tasks = await this._client.openTasks(sources);
            if (!this._alive)
                return;
            this._loadedAt = GLib.get_monotonic_time();
            this._list.removeAll();
            sources.sort((a, b) => a.name.localeCompare(b.name));
            const chosen = this._target?.id;
            this._sources = sources;
            this._setTarget(sources.find(s => s.id === chosen) ?? sources[0]);
            this._count.text = `${tasks.length}`;
            if (!this._target)
                this._message('Belum ada database yang dibagikan ke integrasi');
            else if (!tasks.length)
                this._message('Tidak ada tugas terbuka');
            tasks.slice(0, MAX_ROWS).forEach(task => this._addRow(task));
            if (tasks.length > MAX_ROWS)
                this._message(`${tasks.length - MAX_ROWS} lagi ada di Notion`);
        } catch (e) {
            this._fail(e);
        } finally {
            this._busy = false;
        }
    }

    _fail(error) {
        logError(error, 'panel-pintas');
        if (!this._alive)
            return;
        // Drop the client so a replaced token is picked up on the next try
        this._client?.destroy();
        this._client = null;
        this._loadedAt = 0;
        this._count.text = '!';
        this._list.removeAll();
        this._message(error.message);
    }

    // One task: click to tick it, click again to undo
    _addRow(task) {
        const item = new PopupMenu.PopupMenuItem('');
        item.label.x_expand = true;
        item.insert_child_at_index(new St.Label({
            text: '●', style: `color: ${colorOf(task.source)};`, y_align: Clutter.ActorAlign.CENTER,
        }), 1);
        const due = new St.Label({y_align: Clutter.ActorAlign.CENTER});
        if (task.due) {
            const [, month, day] = task.due.split('-').map(Number);
            due.text = `${day} ${MONTHS[month - 1]}`;
            const today = GLib.DateTime.new_now_local().format('%Y-%m-%d');
            due.style = task.due < today ? 'color: #e46876;' : 'color: #a6a69c;';
        }
        item.add_child(due);

        let done = false;
        const paint = () => (item.label.text = `${done ? '☑' : '☐'}  ${task.title}`);
        paint();
        // Replacing activate() keeps the menu open after a click
        item.activate = async () => {
            item.reactive = false;
            try {
                await this._client.setDone(task, !done);
                done = !done;
                if (this._alive) {
                    paint();
                    this._count.text = `${Number(this._count.text) + (done ? -1 : 1)}`;
                    item.reactive = true;
                }
            } catch (e) {
                this._fail(e);
            }
        };
        this._list.addMenuItem(item);
    }

    async _add() {
        const title = this._entry.text.trim();
        if (!title || !this._target)
            return;
        this._entry.text = '';
        try {
            await this._client.add(this._target, title);
            await this.refresh();
        } catch (e) {
            this._entry.text = title;
            this._fail(e);
        }
    }

    destroy() {
        this._alive = false;
        GLib.source_remove(this._timer);
        if (this._retry)
            GLib.source_remove(this._retry);
        this._client?.destroy();
        super.destroy();
    }
});

export default class PanelPintasExtension extends Extension {
    enable() {
        this._calendar = calendarButton();
        this._tasks = new TasksButton(`${this.path}/token.js`);
        Main.panel.addToStatusArea(`${this.uuid}-calendar`, this._calendar);
        Main.panel.addToStatusArea(`${this.uuid}-tasks`, this._tasks);
    }

    disable() {
        this._tasks.destroy();
        this._calendar.destroy();
        this._tasks = this._calendar = null;
    }
}
