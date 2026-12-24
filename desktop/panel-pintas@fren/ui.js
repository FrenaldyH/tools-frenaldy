// The Tugas window: a grouped task list; an opened task slides in over it.
// Small on purpose, because popup.js shows it as a popup under the panel button.
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gtk from 'gi://Gtk?version=4.0';
import Pango from 'gi://Pango';

import {publishCount} from './connect.js';

const REFRESH_SECONDS = 300;
const STALE_SECONDS = 60;
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const GROUP_ORDER = ['in progress', 'not started', 'on hold'];

// Notion option colors, softened for a dark window
const COLORS = {
    default: '#c8c093', gray: '#a6a69c', brown: '#b6927b', orange: '#ffa066', yellow: '#e6c384', green: '#98bb6c',
    blue: '#7e9cd8', purple: '#a48fd0', pink: '#d27e99', red: '#e46876',
};
const SOURCE_COLORS = {College: 'pink', Life: 'green'};
const css = Object.entries(COLORS).map(([name, color]) => `
    .chip.${name} { color: ${color}; background: alpha(${color}, .16); }
    button.chip.${name}.on { color: #1f1f28; background: ${color}; }
    .dot.${name} { color: ${color}; }`).join('') + `
    .chip { border-radius: 7px; padding: 1px 8px; font-size: .86em; font-weight: 600; min-height: 0; }
    button.chip { padding: 4px 10px; }
    .page-title { font-size: 1.5em; font-weight: 800; }
    .note { padding: 2px 0; }
    .note.heading { font-weight: 800; font-size: 1.12em; }`;

// Dates are plain 'YYYY-MM-DD' strings, which also sort correctly
const today = (plus = 0) => GLib.DateTime.new_now_local().add_days(plus).format('%Y-%m-%d');
const dateTime = day => GLib.DateTime.new_local(...day.split('-').map(Number), 0, 0, 0);
function showDate(day) {
    if (day === today())
        return 'Hari ini';
    if (day === today(1))
        return 'Besok';
    const [year, month, date] = day.split('-').map(Number);
    return `${date} ${MONTHS[month - 1]}${year === Number(today().slice(0, 4)) ? '' : ` ${year}`}`;
}

const label = (text, params = {}) => new Gtk.Label({label: text, xalign: 0, ...params});
const chip = (name, color = 'default') =>
    label(name, {css_classes: ['chip', color], valign: Gtk.Align.CENTER, ellipsize: Pango.EllipsizeMode.END, max_width_chars: 16});
const sourceDot = source => label('●', {css_classes: ['dot', SOURCE_COLORS[source.name] ?? 'blue'], tooltip_text: source.name});
const colorIn = (options, name) => options.find(o => o.name === name)?.color;

function clear(box) {
    while (box.get_first_child())
        box.remove(box.get_first_child());
}

export const TasksWindow = GObject.registerClass(
class TasksWindow extends Adw.ApplicationWindow {
    // connect(unlock) resolves to {client}, {missing} or {locked}
    constructor(application, connect) {
        super({application, title: 'Tugas', default_width: 460, default_height: 640, width_request: 360, height_request: 400});
        this._connect = connect;
        this._client = null;
        this._sources = [];
        this._tasks = [];
        this._recent = [];
        this._opened = null; // task shown on the right
        this._tab = 'Semua';
        this._loadedAt = 0;
        this._busy = false;

        const provider = new Gtk.CssProvider();
        provider.load_from_string(css);
        Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(), provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);

        this._stack = new Gtk.Stack({transition_type: Gtk.StackTransitionType.CROSSFADE});
        this._statusPage = new Adw.StatusPage();
        const statusView = new Adw.ToolbarView({content: this._statusPage});
        statusView.add_top_bar(new Adw.HeaderBar({show_end_title_buttons: false}));
        this._stack.add_named(statusView, 'status');
        this._stack.add_named(this._buildMain(), 'main');
        this._toasts = new Adw.ToastOverlay({child: this._stack});
        this.content = this._toasts;
        const narrow = new Adw.Breakpoint({condition: Adw.BreakpointCondition.parse('max-width: 720sp')});
        narrow.add_setter(this._split, 'collapsed', true);
        this.add_breakpoint(narrow);

        this._addShortcuts();
        this._timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, REFRESH_SECONDS, () => {
            this.refresh();
            return GLib.SOURCE_CONTINUE;
        });
        this.connect('notify::is-active', () => {
            if (this.is_active && GLib.get_monotonic_time() - this._loadedAt > STALE_SECONDS * 1e6)
                this.refresh();
        });
        this.connect('close-request', () => {
            GLib.source_remove(this._timer);
            this._client?.destroy();
            return false;
        });
        this._showStatus('Memuat tugas…', '', new Adw.Spinner());
        this.refresh();
    }

    _addShortcuts() {
        const keys = new Gtk.ShortcutController({scope: Gtk.ShortcutScope.GLOBAL});
        const add = (trigger, run) => keys.add_shortcut(new Gtk.Shortcut({
            trigger: Gtk.ShortcutTrigger.parse_string(trigger),
            action: Gtk.CallbackAction.new(() => {
                run();
                return true;
            }),
        }));
        add('<Control>n', () => this._newTitle.grab_focus());
        add('<Control>f', () => (this._search.search_mode_enabled = true));
        add('<Control>r|F5', () => this.refresh());
        add('<Control>w|<Control>q', () => this.close());
        // First back to the list, then hide
        add('Escape', () => this._split.show_content && this._split.collapsed ? (this._split.show_content = false) : this._hide());
        this.add_controller(keys);
    }

    _hide() {
        // A popup may not minimize itself, so popup.js does it on this signal
        Gio.DBus.session.emit_signal(null, '/id/fren/Tugas', 'id.fren.Tugas', 'Hide', null);
        this.minimize(); // used when the extension is off and this is a normal window
    }

    // ---------------------------------------------------------------- layout

    _buildMain() {
        this._tabs = new Adw.ToggleGroup({css_classes: ['round'], valign: Gtk.Align.CENTER});
        this._tabs.add(new Adw.Toggle({name: 'Semua', label: 'Semua'}));
        this._tabs.connect('notify::active-name', () => {
            this._tab = this._tabs.active_name;
            this._renderList();
        });

        this._searchEntry = new Gtk.SearchEntry({placeholder_text: 'Cari judul, role, atau jenis', hexpand: true});
        this._searchEntry.connect('search-changed', () => this._renderList());
        this._search = new Gtk.SearchBar({child: this._searchEntry, key_capture_widget: this});
        this._search.connect_entry(this._searchEntry);
        const searchButton = new Gtk.ToggleButton({icon_name: 'system-search-symbolic', tooltip_text: 'Cari (Ctrl+F)'});
        searchButton.bind_property('active', this._search, 'search-mode-enabled',
            GObject.BindingFlags.BIDIRECTIONAL | GObject.BindingFlags.SYNC_CREATE);
        const refreshButton = new Gtk.Button({icon_name: 'view-refresh-symbolic', tooltip_text: 'Segarkan (F5)'});
        refreshButton.connect('clicked', () => this.refresh());

        const header = new Adw.HeaderBar({title_widget: this._tabs, show_end_title_buttons: false});
        header.pack_start(searchButton);
        header.pack_start(refreshButton);

        this._groups = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 6,
            margin_start: 12, margin_end: 12, margin_top: 6, margin_bottom: 12});

        // New task: title plus the database it goes to
        this._newTitle = new Gtk.Entry({placeholder_text: 'Tambah tugas… (Ctrl+N)', hexpand: true});
        this._newTitle.connect('activate', () => this._addTask());
        this._newSource = new Gtk.DropDown({model: Gtk.StringList.new([]), tooltip_text: 'Database tujuan'});
        const addRow = new Gtk.Box({spacing: 6, margin_start: 12, margin_end: 12, margin_top: 8, margin_bottom: 8});
        addRow.append(this._newTitle);
        addRow.append(this._newSource);

        const list = new Adw.ToolbarView({content: new Gtk.ScrolledWindow({child: this._groups, vexpand: true,
            hscrollbar_policy: Gtk.PolicyType.NEVER})});
        list.add_top_bar(header);
        list.add_top_bar(this._search);
        list.add_bottom_bar(addRow);

        this._detail = new Adw.ToolbarView();
        this._detail.add_top_bar(new Adw.HeaderBar({show_title: false, show_end_title_buttons: false}));
        this._split = new Adw.NavigationSplitView({
            sidebar: new Adw.NavigationPage({title: 'Tugas', child: list}),
            content: new Adw.NavigationPage({title: 'Tugas', child: this._detail}),
            min_sidebar_width: 340, max_sidebar_width: 520, sidebar_width_fraction: .5,
        });
        this._showNoTask();
        return this._split;
    }

    _showStatus(title, description, child = null, icon_name = null) {
        this._statusPage.set({title, description, child, icon_name});
        this._stack.visible_child_name = 'status';
    }

    _toast(title, undo) {
        const toast = new Adw.Toast({title, use_markup: false, timeout: undo ? 6 : 4});
        if (undo) {
            toast.button_label = 'Urungkan';
            toast.connect('button-clicked', undo);
        }
        this._toasts.add_toast(toast);
    }

    // ------------------------------------------------------------------ data

    async refresh(unlock = false) {
        if (this._busy)
            return;
        this._busy = true;
        try {
            if (!this._client) {
                const {client, missing} = await this._connect(unlock);
                if (!client) {
                    this._explain(missing);
                    return;
                }
                this._client = client;
            }
            const sources = (await this._client.sources()).sort((a, b) => a.name.localeCompare(b.name));
            // The opened task stays the same object, so its page and its row never drift apart
            const before = JSON.stringify(this._opened);
            const keep = list => list.map(t => t.id === this._opened?.id ? Object.assign(this._opened, t) : t);
            [this._tasks, this._recent] = (await Promise.all(
                [this._client.openTasks(sources), this._client.recentlyDone(sources)])).map(keep);
            this._loadedAt = GLib.get_monotonic_time();
            this._setSources(sources);
            this._renderList();
            this._stack.visible_child_name = 'main';
            if (this._opened && JSON.stringify(this._opened) !== before)
                this._renderProperties();
        } catch (e) {
            if (this._loadedAt) {
                this._toast(e.message);
            } else {
                this._client = null; // a corrected token is read on the next try
                this._showStatus('Notion tidak terjangkau', e.message, this._retryButton('Coba lagi'), 'network-error-symbolic');
            }
        } finally {
            this._busy = false;
        }
    }

    _retryButton(text, unlock = false) {
        const button = new Gtk.Button({label: text, halign: Gtk.Align.CENTER, css_classes: ['pill', 'suggested-action']});
        button.connect('clicked', () => this.refresh(unlock));
        return button;
    }

    _explain(missing) {
        if (missing)
            this._showStatus('Token Notion belum dipasang', 'Jalankan simpan-token.py; langkahnya ada di: tools panel-pintas', this._retryButton('Coba lagi'), 'dialog-password-symbolic');
        else
            this._showStatus('Keyring masih terkunci', 'Token Notion tersimpan di sana.', this._retryButton('Buka kunci', true), 'channel-secure-symbolic');
    }

    _setSources(sources) {
        const names = sources.map(s => s.name);
        if (names.join() !== this._sources.map(s => s.name).join()) {
            this._sources.forEach(s => this._tabs.remove(this._tabs.get_toggle_by_name(s.name)));
            names.forEach(name => this._tabs.add(new Adw.Toggle({name, label: name})));
            this._newSource.model = Gtk.StringList.new(names);
            this._newSource.visible = names.length > 1;
        }
        this._sources = sources;
    }

    // Send one change to Notion, then show it. Nothing changes on screen if it fails.
    async _change(task, send, apply) {
        try {
            const result = await send();
            apply(result);
            this._renderList();
            if (this._opened?.id === task.id)
                this._renderProperties();
            return true;
        } catch (e) {
            this._toast(e.message);
            // Put the old values back
            this._renderList();
            if (this._opened?.id === task.id)
                this._renderProperties();
            return false;
        }
    }

    async _setStatus(task, name, canUndo = true) {
        const before = task.status;
        if (name === before)
            return;
        const isDone = status => task.source.done.includes(status);
        const ok = await this._change(task, () => this._client.setStatus(task, name), () => {
            task.status = name;
            if (isDone(before) !== isDone(name)) {
                this._tasks = this._tasks.filter(t => t.id !== task.id);
                this._recent = this._recent.filter(t => t.id !== task.id);
                (isDone(name) ? this._recent : this._tasks).unshift(task);
            }
        });
        if (ok && canUndo && isDone(name))
            this._toast(`${name}: ${task.title}`, () => this._setStatus(task, before, false));
    }

    async _addTask() {
        const title = this._newTitle.text.trim();
        const source = this._sources[this._newSource.selected];
        if (!title || !source)
            return;
        this._newTitle.sensitive = false;
        try {
            await this._client.add(source, title);
            this._newTitle.text = '';
            await this.refresh();
        } catch (e) {
            this._toast(e.message);
        } finally {
            this._newTitle.sensitive = true;
            this._newTitle.grab_focus();
        }
    }

    // ------------------------------------------------------------- task list

    _matches(task) {
        const words = this._searchEntry.text.toLowerCase().split(/\s+/).filter(Boolean);
        const text = [task.title, task.source.name, task.priority, ...Object.values(task.tags).flat()].join(' ').toLowerCase();
        return (this._tab === 'Semua' || task.source.name === this._tab) && words.every(word => text.includes(word));
    }

    _renderList() {
        clear(this._groups);
        publishCount(this._tasks.length);
        const byDue = (a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999');
        const groups = new Map();
        for (const task of this._tasks.filter(t => this._matches(t)).sort(byDue)) {
            const key = (task.status ?? '').toLowerCase(); // "On hold" and "On Hold" are one group
            groups.set(key, [...groups.get(key) ?? [], task]);
        }
        const rank = key => (GROUP_ORDER.indexOf(key) + 1) || 99;
        for (const key of [...groups.keys()].sort((a, b) => rank(a) - rank(b))) {
            const tasks = groups.get(key);
            const head = new Gtk.Box({spacing: 8, margin_top: 10, margin_start: 4});
            head.append(chip(tasks[0].status, colorIn(tasks[0].source.states, tasks[0].status)));
            head.append(label(`${tasks.length}`, {css_classes: ['dim-label']}));
            this._groups.append(head);
            this._groups.append(this._rows(tasks));
        }
        if (!groups.size)
            this._groups.append(label(this._searchEntry.text ? 'Tidak ada yang cocok' : 'Tidak ada tugas terbuka',
                {css_classes: ['dim-label'], xalign: .5, margin_top: 40, margin_bottom: 24}));

        const recent = this._recent.filter(t => this._matches(t));
        if (recent.length) {
            const expander = new Gtk.Expander({label: `Selesai 7 hari terakhir (${recent.length})`, margin_top: 14,
                child: this._rows(recent), expanded: this._showRecent ?? false});
            expander.connect('notify::expanded', () => (this._showRecent = expander.expanded));
            this._groups.append(expander);
        }
    }

    _rows(tasks) {
        const list = new Gtk.ListBox({css_classes: ['boxed-list'], selection_mode: Gtk.SelectionMode.NONE, margin_top: 4});
        tasks.forEach(task => list.append(this._row(task)));
        list.connect('row-activated', (_, row) => this._open(row.task));
        return list;
    }

    _row(task) {
        const {source} = task;
        const done = source.done.includes(task.status);
        const box = new Gtk.Box({spacing: 9, margin_top: 9, margin_bottom: 9, margin_start: 10, margin_end: 12});

        const check = new Gtk.CheckButton({active: done, valign: Gtk.Align.CENTER, tooltip_text: done ? 'Buka lagi' : 'Tandai selesai'});
        check.connect('toggled', () => {
            check.sensitive = false;
            this._setStatus(task, done ? source.states[0].name : source.finish);
        });
        box.append(check);
        box.append(sourceDot(source));

        const text = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 4, hexpand: true, valign: Gtk.Align.CENTER});
        text.append(label(task.title || '(tanpa judul)', {ellipsize: Pango.EllipsizeMode.END, tooltip_text: task.title,
            css_classes: done ? ['dim-label'] : []}));
        const chips = new Adw.WrapBox({child_spacing: 5, line_spacing: 4});
        if (task.priority)
            chips.append(chip(task.priority, colorIn(source.priorities, task.priority)));
        for (const {name, options} of source.tags)
            task.tags[name].forEach(tag => chips.append(chip(tag, colorIn(options, tag))));
        if (chips.get_first_child())
            text.append(chips);
        box.append(text);

        if (task.due)
            box.append(label(showDate(task.due), {valign: Gtk.Align.CENTER,
                css_classes: task.due < today() && !done ? ['error'] : ['dim-label']}));
        const row = new Gtk.ListBoxRow({child: box});
        row.task = task;
        return row;
    }

    // ------------------------------------------------------------- task page

    _showNoTask() {
        this._opened = null;
        this._detail.content = new Adw.StatusPage({icon_name: 'object-select-symbolic', title: 'Pilih tugas',
            description: 'Klik satu tugas untuk melihat dan mengubah isinya'});
    }

    _open(task) {
        this._opened = task;
        // The page takes the focus itself, so stray typing never lands in the title
        const page = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 14, focusable: true,
            margin_start: 20, margin_end: 20, margin_top: 4, margin_bottom: 20});
        this._props = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 12});
        this._notes = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 2});
        page.append(this._props);
        page.append(new Gtk.Separator());
        page.append(label('Catatan', {css_classes: ['heading']}));
        page.append(this._notes);
        page.append(this._noteEditor(task));
        const link = new Gtk.Button({halign: Gtk.Align.START, css_classes: ['flat'],
            child: new Adw.ButtonContent({icon_name: 'adw-external-link-symbolic', label: 'Buka di Notion'})});
        link.connect('clicked', () => Gio.AppInfo.launch_default_for_uri(`notion://www.notion.so/${task.id.replaceAll('-', '')}`, null));
        page.append(link);
        this._detail.content = new Gtk.ScrolledWindow({child: page, hscrollbar_policy: Gtk.PolicyType.NEVER});
        this._renderProperties();
        this._loadNotes(task);
        this._split.show_content = true;
        page.grab_focus();
    }

    _renderProperties() {
        const task = this._opened;
        const {source} = task;
        clear(this._props);

        const title = new Gtk.Text({text: task.title, placeholder_text: '(tanpa judul)', css_classes: ['page-title'],
            tooltip_text: 'Klik untuk mengganti judul'});
        const saveTitle = () => {
            const text = title.text.trim();
            if (text && text !== task.title)
                this._change(task, () => this._client.setTitle(task, text), () => (task.title = text));
        };
        title.connect('activate', saveTitle);
        const focus = new Gtk.EventControllerFocus();
        focus.connect('leave', saveTitle);
        title.add_controller(focus);
        this._props.append(title);

        const home = new Gtk.Box({spacing: 6});
        home.append(sourceDot(source));
        home.append(label(source.name));
        this._property('Database', home);
        this._property('Status', this._choices(source.states, [task.status], name => this._setStatus(task, name)));
        if (source.priorities.length)
            this._property('Prioritas', this._choices(source.priorities, [task.priority], name => {
                const next = name === task.priority ? null : name; // click again to clear
                this._change(task, () => this._client.setPriority(task, next), () => (task.priority = next));
            }));
        if (source.due)
            this._property('Tenggat', this._dueButton(task));
        for (const {name, options} of source.tags)
            this._property(name, this._choices(options, task.tags[name], tag => {
                const now = task.tags[name];
                const next = now.includes(tag) ? now.filter(t => t !== tag) : [...now, tag];
                this._change(task, () => this._client.setTags(task, name, next), () => (task.tags[name] = next));
            }));
    }

    _property(name, widget) {
        const row = new Gtk.Box({spacing: 10});
        row.append(label(name, {css_classes: ['dim-label'], width_request: 78, valign: Gtk.Align.START, margin_top: 4}));
        widget.hexpand = true;
        row.append(widget);
        this._props.append(row);
    }

    // Every option as a button; the chosen ones are filled
    _choices(options, chosen, choose) {
        const wrap = new Adw.WrapBox({child_spacing: 6, line_spacing: 6});
        for (const {name, color} of options) {
            const button = new Gtk.Button({label: name, css_classes: ['flat', 'chip', color, ...chosen.includes(name) ? ['on'] : []]});
            button.connect('clicked', () => {
                wrap.sensitive = false; // one change at a time
                choose(name);
                if (name === this._opened?.status)
                    wrap.sensitive = true; // same status again: nothing is sent
            });
            wrap.append(button);
        }
        return wrap;
    }

    _dueButton(task) {
        const button = new Gtk.MenuButton({halign: Gtk.Align.START,
            label: task.due ? `${DAYS[dateTime(task.due).get_day_of_week() % 7]}, ${showDate(task.due)}` : 'Belum ada'});
        const popover = new Gtk.Popover();
        const box = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 8});
        const set = day => {
            popover.popdown();
            this._change(task, () => this._client.setDue(task, day), date => {
                task.date = date;
                task.due = day;
            });
        };
        const quick = new Gtk.Box({spacing: 6, homogeneous: true});
        for (const [text, day] of [['Hari ini', today()], ['Besok', today(1)], ['+1 minggu', today(7)]]) {
            const item = new Gtk.Button({label: text});
            item.connect('clicked', () => set(day));
            quick.append(item);
        }
        box.append(quick);
        const calendar = new Gtk.Calendar();
        if (task.due)
            calendar.set_date(dateTime(task.due));
        box.append(calendar);
        const last = new Gtk.Box({spacing: 6, homogeneous: true});
        const save = new Gtk.Button({label: 'Pakai tanggal ini', css_classes: ['suggested-action']});
        save.connect('clicked', () => set(calendar.get_date().format('%Y-%m-%d')));
        const remove = new Gtk.Button({label: 'Hapus', sensitive: Boolean(task.due)});
        remove.connect('clicked', () => set(null));
        last.append(remove);
        last.append(save);
        box.append(last);
        popover.child = box;
        button.popover = popover;
        return button;
    }

    async _loadNotes(task) {
        clear(this._notes);
        this._notes.append(new Adw.Spinner({halign: Gtk.Align.START}));
        let notes = [];
        try {
            notes = await this._client.notes(task);
        } catch (e) {
            this._toast(e.message);
        }
        if (this._opened?.id !== task.id)
            return; // another task was opened meanwhile
        clear(this._notes);
        let number = 0;
        for (const note of notes) {
            number = note.type === 'numbered_list_item' ? number + 1 : 0;
            this._notes.append(this._noteLine(note, number));
        }
        if (!notes.length)
            this._notes.append(label('Belum ada catatan', {css_classes: ['dim-label']}));
    }

    _noteLine(note, number) {
        if (note.type === 'to_do') {
            const check = new Gtk.CheckButton({label: note.text, active: note.checked});
            check.connect('toggled', async () => {
                try {
                    await this._client.setChecked(note, check.active);
                } catch (e) {
                    this._toast(e.message);
                }
            });
            return check;
        }
        if (note.type === 'divider')
            return new Gtk.Separator({margin_top: 6, margin_bottom: 6});
        const mark = {bulleted_list_item: '•  ', numbered_list_item: `${number}.  `, quote: '│  ', toggle: '▸  '}[note.type] ?? '';
        const text = note.text === null ? `[${note.type.replaceAll('_', ' ')}: lihat di Notion]` : `${mark}${note.text}${note.nested ? '  …' : ''}`;
        return label(text, {wrap: true, wrap_mode: Pango.WrapMode.WORD_CHAR, selectable: true,
            css_classes: ['note', ...note.type.startsWith('heading') ? ['heading'] : [], ...note.text === null ? ['dim-label'] : []]});
    }

    _noteEditor(task) {
        const view = new Gtk.TextView({wrap_mode: Gtk.WrapMode.WORD_CHAR, top_margin: 8, bottom_margin: 8, left_margin: 10, right_margin: 10});
        const frame = new Gtk.ScrolledWindow({child: view, css_classes: ['card'], min_content_height: 64, max_content_height: 160, propagate_natural_height: true});
        const button = new Gtk.Button({label: 'Tambah catatan', halign: Gtk.Align.END, sensitive: false});
        view.buffer.connect('changed', () => (button.sensitive = view.buffer.text.trim() !== ''));
        button.connect('clicked', async () => {
            button.sensitive = false;
            try {
                await this._client.addNote(task, view.buffer.text.trim());
                view.buffer.text = '';
                await this._loadNotes(task);
            } catch (e) {
                this._toast(e.message); // the text stays, nothing is lost
                button.sensitive = true;
            }
        });
        const box = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 6});
        box.append(frame);
        box.append(button);
        return box;
    }
});
