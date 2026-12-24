import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {LayoutStrategy, WorkspaceLayout} from 'resource:///org/gnome/shell/ui/workspace.js';

import {gridCells} from './grid.js';

const MAX_PREVIEW_SCALE = 0.95; // same limit as GNOME's own layout

// Overview layout: each window preview is centered in its own grid cell.
class GridLayoutStrategy extends LayoutStrategy {
    computeLayout(windows) {
        return {windows};
    }

    computeWindowSlots({windows}, area) {
        const cells = gridCells(windows.length, area, this._columnSpacing, this._rowSpacing);
        return windows.map((window, i) => {
            const cell = cells[i];
            const box = window.boundingBox;
            const scale = Math.min(cell.width / box.width, cell.height / box.height, MAX_PREVIEW_SCALE);
            const width = box.width * scale;
            const height = box.height * scale;
            return [
                Math.floor(cell.x + (cell.width - width) / 2),
                Math.floor(cell.y + (cell.height - height) / 2),
                width, height, window,
            ];
        });
    }
}

// Move the real windows of the current workspace and monitor into the grid.
function tileCurrentWorkspace() {
    const monitor = global.display.get_current_monitor();
    const workspace = global.workspace_manager.get_active_workspace();
    const windows = workspace.list_windows()
        .filter(w => w.window_type === Meta.WindowType.NORMAL &&
            w.get_monitor() === monitor &&
            !w.minimized && !w.skip_taskbar && !w.is_above() && !w.fullscreen && w.resizeable)
        .sort((a, b) => a.get_stable_sequence() - b.get_stable_sequence());
    if (windows.length === 0)
        return;

    const cells = gridCells(windows.length, workspace.get_work_area_for_monitor(monitor));
    windows.forEach((window, i) => {
        const {x, y, width, height} = cells[i];
        if (window.is_maximized())
            window.unmaximize();
        window.move_resize_frame(false, x, y, width, height);
    });
}

export default class GridOverviewExtension extends Extension {
    enable() {
        this._injections = new InjectionManager();
        this._injections.overrideMethod(WorkspaceLayout.prototype, '_createBestLayout', () => {
            return function () {
                const [rowSpacing, columnSpacing] =
                    this._adjustSpacingAndPadding(this._spacing, this._spacing, null);
                this._layoutStrategy = new GridLayoutStrategy({
                    monitor: Main.layoutManager.monitors[this._monitorIndex],
                    rowSpacing,
                    columnSpacing,
                });
                return this._layoutStrategy.computeLayout(this._sortedWindows);
            };
        });

        this._settings = this.getSettings();
        Main.wm.addKeybinding('tile-grid', this._settings,
            Meta.KeyBindingFlags.IGNORE_AUTOREPEAT, Shell.ActionMode.NORMAL,
            tileCurrentWorkspace);
    }

    disable() {
        Main.wm.removeKeybinding('tile-grid');
        this._settings = null;
        this._injections.clear();
        this._injections = null;
    }
}
