// Turns the stored token into a Notion client. Used by the window and by count.js.
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {Notion} from './notion.js';

const HERE = GLib.path_get_dirname(GLib.filename_from_uri(import.meta.url)[0]);

// Result: {client}, or {missing: true} (no token yet), or {locked: true}
export async function connect(unlock = false) {
    const argv = ['timeout', unlock ? '120' : '10', 'gjs', '-m', `${HERE}/token.js`];
    if (unlock)
        argv.push('--unlock');
    const process = Gio.Subprocess.new(argv, Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
    const token = await new Promise((resolve, reject) => {
        process.communicate_utf8_async(null, null, (_, result) => {
            try {
                resolve(process.communicate_utf8_finish(result)[1].trim());
            } catch (e) {
                reject(e);
            }
        });
    });
    const code = process.get_if_exited() ? process.get_exit_status() : -1;
    if (code === 0)
        return {client: new Notion(token)};
    return code === 2 ? {missing: true} : {locked: true};
}

// The panel button watches this file, so its number follows the window at once
export function publishCount(count) {
    GLib.file_set_contents(`${GLib.get_user_runtime_dir()}/tugas-count`, `${count}`);
}
