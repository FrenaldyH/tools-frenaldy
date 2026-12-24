// Makes the Tugas window behave like a panel popup: it sits under its button, hides when
// it loses the focus, and stays out of Alt+Tab, the dock and the overview.
// The window itself is a separate process; hiding keeps unsaved text.
import Gio from 'gi://Gio';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const GAP = 6; // pixels between the panel and the popup

export class AppPopup {
    constructor(button, appId) {
        this._button = button;
        this._appId = appId;
        this._window = null;
        this._hadFocus = false; // a window that is still starting must not be hidden
        global.window_manager.connectObject('map', (_, actor) => {
            if (this._isOurs(actor.meta_window))
                this._adopt(actor.meta_window);
        }, this);
        global.display.connectObject(
            'notify::focus-window', () => this._focusChanged(),
            'grab-op-end', (_, window) => window === this._window && this._place(), this);
        this._signal = Gio.DBus.session.signal_subscribe('id.fren.Tugas', 'id.fren.Tugas', 'Hide', '/id/fren/Tugas', null,
            Gio.DBusSignalFlags.NONE, () => this._window && this._hide());
        // Already running, for example when the extension is switched off and on
        const running = global.get_window_actors().map(a => a.meta_window).find(w => this._isOurs(w));
        if (running)
            this._adopt(running);
    }

    destroy() {
        Gio.DBus.session.signal_unsubscribe(this._signal);
        global.window_manager.disconnectObject(this);
        global.display.disconnectObject(this);
        if (this._window) { // give it back as a normal window
            this._window.disconnectObject(this);
            this._window.show_in_window_list();
            this._window.unmake_above();
        }
        this._window = null;
    }

    toggle() {
        if (this._window && !this._window.minimized && this._hadFocus)
            this._hide();
        else if (this._window)
            this._show();
        else
            this._launch();
    }

    _launch() {
        const app = Shell.AppSystem.get_default().lookup_app(this._appId);
        if (app)
            app.activate();
        else
            Main.notify('Panel Pintas', 'Aplikasi Tugas tidak ditemukan');
    }

    // Main window only: its menus and calendar are popups of their own
    _isOurs(window) {
        return window.window_type === Meta.WindowType.NORMAL && `${window.wm_class}.desktop` === this._appId;
    }

    _adopt(window) {
        if (window === this._window)
            return;
        this._window = window;
        this._hadFocus = global.display.focus_window === window;
        window.hide_from_window_list();
        window.make_above();
        window.connectObject(
            'unmanaged', () => (this._window = null),
            'size-changed', () => this._place(), this);
        this._place();
    }

    _show() {
        const window = this._window;
        this._hadFocus = false;
        window.change_workspace(global.workspace_manager.get_active_workspace());
        Main.wm.skipNextEffect(window.get_compositor_private());
        window.unminimize();
        this._place();
        window.activate(global.get_current_time());
        if (Main.overview.visible)
            Main.overview.hide();
    }

    _hide() {
        this._hadFocus = false;
        // Without this it would fly to the dock like a minimized window
        Main.wm.skipNextEffect(this._window.get_compositor_private());
        // GNOME refuses to minimize a window that is hidden from the window list
        this._window.show_in_window_list();
        this._window.minimize();
        this._window.hide_from_window_list();
    }

    _focusChanged() {
        if (!this._window || this._window.minimized)
            return;
        const focus = global.display.focus_window;
        if (focus === this._window)
            this._hadFocus = true;
        else if (this._hadFocus && focus?.get_transient_for() !== this._window)
            this._hide();
    }

    // Centered under the button, but always fully on the screen
    _place() {
        if (!this._window)
            return;
        const area = this._window.get_work_area_for_monitor(Main.layoutManager.primaryIndex);
        const {width} = this._window.get_frame_rect();
        const [left] = this._button.get_transformed_position();
        const x = left + (this._button.get_transformed_size()[0] - width) / 2;
        const right = area.x + area.width - width - GAP;
        this._window.move_frame(true, Math.round(Math.max(area.x + GAP, Math.min(x, right))), area.y + GAP);
    }
}
