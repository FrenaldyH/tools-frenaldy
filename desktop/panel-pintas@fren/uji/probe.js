// Runs inside the isolated test shell (see popup.test.sh) and prints PROBE lines
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const T = GLib.getenv('T'), KIND = GLib.getenv('KIND');
const wait = ms => new Promise(resolve => GLib.timeout_add(0, ms, () => (resolve(), false)));
const now = () => GLib.get_monotonic_time();
let failed = 0;
const check = (ok, what, detail = '') => { failed += ok ? 0 : 1; console.log(`PROBE ${ok ? 'ok   ' : 'GAGAL'} ${what}${ok ? '' : ` -> ${detail}`}`); };
async function shot(name) {
    const stream = Gio.File.new_for_path(`${T}/${name}.png`).replace(null, false, 0, null);
    await new Shell.Screenshot().screenshot(false, stream);
    stream.close(null);
}

async function run() {
    const seat = Clutter.get_default_backend().get_default_seat();
    const keyboard = seat.create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);
    const pointer = seat.create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
    while (Main.layoutManager._startingUp)
        await wait(100);
    await wait(1200);
    Main.overview.hide();
    pointer.notify_absolute_motion(now(), 300, 900);
    await wait(1000);
    const click = async (x, y) => {
        pointer.notify_absolute_motion(now(), x, y);
        await wait(200);
        pointer.notify_button(now(), Clutter.BUTTON_PRIMARY, Clutter.ButtonState.PRESSED);
        await wait(80);
        pointer.notify_button(now(), Clutter.BUTTON_PRIMARY, Clutter.ButtonState.RELEASED);
        await wait(900);
    };
    const press = async (...keys) => {
        for (const key of keys) { keyboard.notify_keyval(now(), key, 1); await wait(50); }
        for (const key of keys.reverse()) { keyboard.notify_keyval(now(), key, 0); await wait(30); }
        await wait(800);
    };
    const extension = Main.extensionManager.lookup('panel-pintas@fren');
    const {_calendarPopup: calendar, _popup: tasks, _calendar: calendarButton, _tasks: tasksButton} = extension.stateObj;
    const panel = actor => { const [x, y] = actor.get_transformed_position(), [w, h] = actor.get_transformed_size(); return click(x + w / 2, y + h / 2); };
    const state = popup => {
        const w = popup._window;
        if (!w) return 'tertutup';
        if (w.minimized) return `sembunyi${w.skip_taskbar ? '' : ' TAPI TERDAFTAR'}`;
        const r = w.get_frame_rect();
        return `${w.is_maximized() ? 'penuh' : 'buka'}${global.display.focus_window === w ? '' : ' TANPA FOKUS'} ${r.x},${r.y} ${r.width}x${r.height}`;
    };
    const until = async (popup, test) => { for (let i = 0; i < 50 && !test(state(popup)); i++) await wait(200); await wait(700); };
    const opened = s => s.startsWith('buka') && !s.includes('TANPA');
    const calendarOpen = s => s === 'buka 834,38 1080x760';

    await panel(calendarButton);
    await until(calendar, opened);
    check(calendarOpen(state(calendar)), 'ikon membuka kalender', state(calendar));
    await shot(`${KIND}-buka`);
    const frame = () => calendar._window.get_frame_rect();
    // Title bar buttons of the app itself: minimize, maximize, close from left to right
    const [minimize, maximize, close] = GLib.getenv('BUTTONS').split(' ').map(Number);
    const bar = Number(GLib.getenv('BAR'));
    const titleButton = offset => { const r = frame(); return click(r.x + r.width - offset, r.y + bar); };
    for (const round of [1, 2, 3]) {
        await titleButton(minimize);
        check(state(calendar) === 'sembunyi', `minimize ke-${round}`, state(calendar));
        await panel(calendarButton);
        check(calendarOpen(state(calendar)), `dibuka lagi ke-${round}`, state(calendar));
    }
    await titleButton(maximize);
    check(state(calendar).startsWith('penuh'), 'maximize', state(calendar));
    await shot(`${KIND}-penuh`);
    await titleButton(maximize);
    check(state(calendar).startsWith('buka 8'), 'maximize lagi mengembalikan', state(calendar));
    await titleButton(maximize);
    await panel(calendarButton);
    check(state(calendar) === 'sembunyi', 'ikon menutup saat penuh', state(calendar));
    await panel(calendarButton);
    check(calendarOpen(state(calendar)), 'setelah penuh, terbuka sebagai popup', state(calendar));
    await titleButton(close);
    await wait(700);
    check(state(calendar) === 'tertutup', 'tombol X', state(calendar));
    await panel(calendarButton);
    await until(calendar, opened);
    check(calendarOpen(state(calendar)), 'dibuka baru setelah X', state(calendar));
    await shot(`${KIND}-baru`);
    await panel(tasksButton);
    await until(tasks, opened);
    check(opened(state(tasks)) && state(calendar) === 'sembunyi', 'Tugas menggantikan kalender', `${state(tasks)} | ${state(calendar)}`);
    await press(Clutter.KEY_Escape);
    check(state(tasks) === 'sembunyi', 'Esc menutup Tugas', state(tasks));
    await press(Clutter.KEY_Super_L, Clutter.KEY_t);
    check(opened(state(tasks)), 'Super+T membuka Tugas', state(tasks));
    await click(60, 1000);
    check(state(tasks) === 'sembunyi', 'klik desktop kosong', state(tasks));
    await press(Clutter.KEY_Super_L, Clutter.KEY_c);
    check(calendarOpen(state(calendar)), 'Super+C membuka kalender', state(calendar));
    await press(Clutter.KEY_Super_L, Clutter.KEY_t);
    check(opened(state(tasks)) && state(calendar) === 'sembunyi', 'Super+T saat kalender terbuka', `${state(tasks)} | ${state(calendar)}`);
    await press(Clutter.KEY_Super_L, Clutter.KEY_c);
    await press(Clutter.KEY_Super_L, Clutter.KEY_c);
    check(state(calendar) === 'sembunyi', 'Super+C lagi menutup kalender', state(calendar));
    await panel(calendarButton);
    const window = calendar._window;
    Main.extensionManager.disableExtension('panel-pintas@fren');
    await wait(400);
    check(!extension.error && !window.skip_taskbar && !window.is_above(), 'extension dimatikan', extension.error);
    console.log(`PROBE SELESAI gagal=${failed}`);
}

export default class {
    enable() { run().catch(e => console.log(`PROBE SELESAI ERROR ${e} ${e.stack}`)); }
    disable() {}
}
