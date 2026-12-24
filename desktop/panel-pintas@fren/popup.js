// Makes an app window behave like a panel popup: it sits under its button, hides when
// it loses the focus, and stays out of Alt+Tab, the dock and the overview while hidden.
// (While open it must stay listed: GNOME refuses to minimize unlisted windows, which
// breaks the minimize button of the app itself.)
// The window itself is a separate process; hiding keeps unsaved text.
import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const GAP = 6; // pixels between the panel and the popup
const popups = new Set(); // only one of them is open at a time

export class AppPopup {
    // size = [width, height] forces a size; without it the app keeps its own
    constructor(button, name, appId, size = null) {
        this._button = button;
        this._name = name;
        this._size = size;
        this._appId = appId;
        this._window = null;
        this._hadFocus = false; // a window that is still starting must not be hidden
        popups.add(this);
        global.window_manager.connectObject('map', (_, actor) => {
            if (this._isOurs(actor.meta_window)) {
                this._adopt(actor.meta_window);
                actor.meta_window.activate(global.get_current_time());
            }
        }, this);
        global.display.connectObject(
            'notify::focus-window', () => this._focusChanged(),
            'grab-op-end', (_, window) => window === this._window && this._place(), this);
        // Clicking the bare desktop does not move the focus, so watch for that separately
        global.stage.connectObject('captured-event', (_, event) => {
            if (event.type() === Clutter.EventType.BUTTON_PRESS && this._hadFocus && this._isBareDesktop(...event.get_coords()))
                this.hide();
            return Clutter.EVENT_PROPAGATE;
        }, this);
        // Already running, for example when the extension is switched off and on
        const running = global.get_window_actors().map(a => a.meta_window).find(w => this._isOurs(w));
        if (running)
            this._adopt(running);
    }

    destroy() {
        popups.delete(this);
        global.window_manager.disconnectObject(this);
        global.display.disconnectObject(this);
        global.stage.disconnectObject(this);
        if (this._window) { // give it back as a normal window
            this._window.disconnectObject(this);
            this._window.show_in_window_list();
            this._window.unmake_above();
        }
        this._window = null;
    }

    toggle() {
        if (this._window && !this._window.minimized && this._hadFocus) {
            this.hide();
        } else {
            popups.forEach(popup => popup !== this && popup.hide());
            if (this._window)
                this._show();
            else
                this._launch();
        }
    }

    _launch() {
        const app = Shell.AppSystem.get_default().lookup_app(this._appId);
        if (app)
            app.activate();
        else
            Main.notify('Panel Pintas', `Aplikasi ${this._name} tidak ditemukan`);
    }

    // Main window only: its menus and calendar are popups of their own
    _isOurs(window) {
        return window.window_type === Meta.WindowType.NORMAL &&
            Shell.WindowTracker.get_default().get_window_app(window)?.id === this._appId;
    }

    _adopt(window) {
        if (window === this._window)
            return;
        this._window = window;
        this._hadFocus = global.display.focus_window === window;
        window.make_above();
        window.connectObject(
            'unmanaged', () => (this._window = null),
            'notify::minimized', () => this._minimizedChanged(),
            'size-changed', () => this._place(), this);
        this._reset();
    }

    _show() {
        const window = this._window;
        this._hadFocus = false;
        window.change_workspace(global.workspace_manager.get_active_workspace());
        Main.wm.skipNextEffect(window.get_compositor_private());
        window.unminimize();
        this._reset();
        window.activate(global.get_current_time());
        if (Main.overview.visible)
            Main.overview.hide();
    }

    hide() {
        if (!this._window || this._window.minimized)
            return;
        this._hadFocus = false;
        // Without this it would fly to the dock like a minimized window
        Main.wm.skipNextEffect(this._window.get_compositor_private());
        this._window.minimize();
    }

    // Also runs when the app minimizes itself, with its own button or Escape
    _minimizedChanged() {
        if (this._window.minimized) {
            this._hadFocus = false;
            this._window.hide_from_window_list();
        } else {
            this._window.show_in_window_list();
        }
    }

    // Neither a window (menus of the popup included) nor the panel
    _isBareDesktop(x, y) {
        return y > Main.panel.height && !global.get_window_actors().some(({visible, meta_window: window}) => {
            const rect = window.get_frame_rect();
            return visible && window.window_type !== Meta.WindowType.DESKTOP &&
                x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
        });
    }

    _focusChanged() {
        if (!this._window || this._window.minimized)
            return;
        const focus = global.display.focus_window;
        if (focus === this._window)
            this._hadFocus = true;
        else if (this._hadFocus && focus?.get_transient_for() !== this._window)
            this.hide();
    }

    // Every opening starts as a popup again, also after it was maximized
    _reset() {
        if (this._window.is_maximized())
            this._window.unmaximize();
        this._place(this._size);
    }

    // Centered under the button, but always fully on the screen
    _place(size = null) {
        if (!this._window || this._window.is_maximized() || this._window.fullscreen)
            return; // the user made it large on purpose
        const area = this._window.get_work_area_for_monitor(Main.layoutManager.primaryIndex);
        const {width: oldWidth, height: oldHeight} = this._window.get_frame_rect();
        const width = Math.min(size?.[0] ?? oldWidth, area.width - 2 * GAP);
        const height = Math.min(size?.[1] ?? oldHeight, area.height - 2 * GAP);
        const [left] = this._button.get_transformed_position();
        const x = left + (this._button.get_transformed_size()[0] - width) / 2;
        const right = area.x + area.width - width - GAP;
        const target = [Math.round(Math.max(area.x + GAP, Math.min(x, right))), area.y + GAP];
        if (size)
            this._window.move_resize_frame(false, ...target, width, height);
        else
            this._window.move_frame(true, ...target);
    }
}
