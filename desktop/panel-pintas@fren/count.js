// Counts the open tasks for the panel button and publishes the number.
// Exit codes: 0 = done, 1 = Notion not reachable, 2 = no token, 3 = keyring locked
import GLib from 'gi://GLib';
import System from 'system';

import {connect, publishCount} from './connect.js';

const loop = new GLib.MainLoop(null, false);
let code = 1;
(async () => {
    const {client, missing} = await connect();
    if (!client) {
        code = missing ? 2 : 3;
        return;
    }
    publishCount((await client.openTasks(await client.sources())).length);
    code = 0;
})().catch(e => printerr(e.message)).finally(() => loop.quit());
loop.run();
System.exit(code);
