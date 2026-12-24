// Drives the real window against the fake server. Needs a display:
//   gjs -m ui.test.js
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';
import System from 'system';

import {startMock} from './mock.js';
import {Notion} from './notion.js';
import {TasksWindow} from './ui.js';

const wait = ms => new Promise(resolve => GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => (resolve(), GLib.SOURCE_REMOVE)));
const shots = GLib.getenv('SHOTS'); // folder where an outside helper takes screenshots
async function shot(name) {
    if (!shots)
        return;
    await wait(700);
    GLib.file_set_contents(`${shots}/${name}.req`, '');
    for (let i = 0; i < 40 && GLib.file_test(`${shots}/${name}.req`, GLib.FileTest.EXISTS); i++)
        await wait(100);
}
function check(ok, what) {
    if (!ok)
        throw new Error(`GAGAL: ${what}`);
    print(`ok  ${what}`);
}
// All widgets below a widget, in order
function* walk(widget) {
    yield widget;
    for (let child = widget.get_first_child(); child; child = child.get_next_sibling())
        yield* walk(child);
}
const find = (root, type, test) => [...walk(root)].find(w => w instanceof type && test(w));

const mock = startMock();
let locked = true;
const connect = async () => locked ? {locked: true} : {client: new Notion('x', mock.base)};
const app = new Adw.Application({application_id: 'id.fren.TugasUji', flags: 32 /* NON_UNIQUE */});
let failed = false;

async function run(win) {
    const page = id => mock.pages.find(p => p.id === id).properties;
    const row = id => find(win._groups, Gtk.ListBoxRow, r => r.task.id === id);
    const press = async (root, text) => { find(root, Gtk.Button, b => b.label === text).emit('clicked'); await wait(400); };

    await wait(500);
    check(win._statusPage.title.includes('terkunci'), 'keyring terkunci dijelaskan');
    locked = false;
    await press(win._statusPage, 'Buka kunci');
    check(win._stack.visible_child_name === 'main' && win._tasks.length === 3 && win._recent.length === 1, 'daftar termuat');
    const heads = [...walk(win._groups)].filter(w => w.has_css_class?.('chip') && w.parent.parent === win._groups).map(w => w.label);
    check(heads.join() === 'In progress,Not started', 'kelompok per status');

    row('p1').emit('activate');
    await wait(500);
    check(win._opened.id === 'p1' && find(win._notes, Gtk.Label, l => l.label === 'Catatan rapat'), 'halaman dan catatan terbuka');
    check(!(win.focus_widget instanceof Gtk.Text), 'judul tidak tersorot saat dibuka');
    await shot('jendela');

    await press(win._props, 'On hold');
    await press(win._props, 'High');
    await press(win._props, 'Aslab');
    check(page('p1').Status.status.name === 'On hold' && page('p1').Priority.select.name === 'High' &&
        page('p1').Role.multi_select.map(r => r.name).join() === 'Asdos,Aslab', 'status, prioritas, role');
    await press(win._props, 'High');
    await press(win._props, 'Asdos');
    check(page('p1').Priority.select === null && page('p1').Role.multi_select.length === 1, 'klik lagi untuk melepas');

    const popover = () => find(win._props, Gtk.MenuButton, () => true).popover;
    await press(popover(), 'Besok');
    const tomorrow = GLib.DateTime.new_now_local().add_days(1).format('%Y-%m-%d');
    check(page('p1').Deadline.date.start === tomorrow, 'tanggal cepat');
    find(popover(), Gtk.Calendar, () => true).set_date(GLib.DateTime.new_local(2027, 2, 28, 0, 0, 0));
    await press(popover(), 'Pakai tanggal ini');
    check(page('p1').Deadline.date.start === '2027-02-28', 'tanggal dari kalender');
    await press(popover(), 'Hapus');
    check(page('p1').Deadline.date === null, 'hapus tanggal');

    const title = find(win._props, Gtk.Text, () => true);
    title.text = 'Judul <baru> & rapi';
    title.emit('activate');
    await wait(400);
    check(page('p1')['Task name'].title[0].plain_text === 'Judul <baru> & rapi' && find(row('p1'), Gtk.Label, l => l.label === 'Judul <baru> & rapi'), 'ganti judul');

    find(win._detail, Gtk.TextView, () => true).buffer.text = 'Catatan dari jendela';
    await press(win._detail, 'Tambah catatan');
    check(mock.blocks.at(-1).paragraph.rich_text[0].plain_text === 'Catatan dari jendela' &&
        find(win._notes, Gtk.Label, l => l.label === 'Catatan dari jendela'), 'tambah catatan');
    find(win._notes, Gtk.CheckButton, c => c.label === 'Kirim rekap').active = true;
    await wait(300);
    check(mock.blocks[2].to_do.checked, 'centang di catatan');

    find(row('p2'), Gtk.CheckButton, () => true).active = true;
    await wait(500);
    check(page('p2').Status.status.name === 'Done' && win._tasks.length === 2 && win._recent.length === 2, 'centang tugas');
    const [, saved] = GLib.file_get_contents(`${GLib.get_user_runtime_dir()}/tugas-count`);
    check(new TextDecoder().decode(saved) === '2', 'angka untuk panel');
    await shot('selesai');
    find(win._toasts, Gtk.Button, b => b.label === 'Urungkan').emit('clicked');
    await wait(500);
    check(page('p2').Status.status.name === 'Not started' && win._tasks.length === 3, 'urungkan');

    win._newSource.selected = 1;
    win._newTitle.text = 'Beli sabun';
    win._newTitle.emit('activate');
    await wait(700);
    check(mock.pages.at(-1).ds === 'life' && win._tasks.length === 4, 'tambah tugas ke Life');

    win._tabs.active_name = 'Life';
    check(!row('p1') && row('p3'), 'tab per database');
    win._tabs.active_name = 'Semua';
    win._searchEntry.text = 'sabun';
    await wait(400);
    check(row(mock.pages.at(-1).id) && !row('p3'), 'pencarian');
    win._searchEntry.text = '';

    // The open page and its row must stay one object after a refresh
    await win.refresh();
    check(win._opened === win._tasks.find(t => t.id === 'p1'), 'halaman tetap sama setelah segarkan');
    mock.server.disconnect();
    await press(win._props, 'In progress');
    check(win._opened.status === 'On hold' && find(win._toasts, Gtk.Label, l => /refused|Could not connect/i.test(l.label)), 'gagal kirim: nilai lama kembali, ada pesan');

    await shot('detail');
    find(win._detail, Gtk.Button, w => w.icon_name === 'go-previous-symbolic')?.emit('clicked');
    win._split.show_content = false;
    await wait(500);
    await shot('daftar');
}

app.connect('activate', () => {
    const win = new TasksWindow(app, connect);
    win.present();
    run(win).catch(e => {
        failed = true;
        printerr(`${e.message}\n${e.stack}`);
    }).finally(() => app.quit());
});
await app.runAsync([]);
System.exit(failed ? 1 : 0);
