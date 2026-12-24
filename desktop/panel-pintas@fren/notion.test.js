// Run with: gjs -m notion.test.js
import GLib from 'gi://GLib';
import {Notion} from './notion.js';
import {startMock} from './mock.js';

function check(ok, what) {
    if (!ok)
        throw new Error(`GAGAL: ${what}`);
    print(`ok  ${what}`);
}

const loop = new GLib.MainLoop(null, false);
let failure = null;
(async () => {
    const mock = startMock();
    const notion = new Notion('rahasia', mock.base);
    const sources = await notion.sources();
    check(sources.length === 1 && sources[0].done.join() === 'Done', 'hanya database berstatus yang dipakai');
    let tasks = await notion.openTasks(sources);
    check(tasks.map(t => t.id).join() === 'p2,p1,p3', 'urut tenggat, tanpa tanggal di akhir');
    await notion.setStatus(tasks[0], tasks[0].source.done[0]);
    check((await notion.openTasks(sources)).length === 2, 'centang menghilangkan tugas');
    await notion.setStatus(tasks[0], tasks[0].status);
    check((await notion.openTasks(sources)).length === 3, 'batal centang mengembalikan');
    await notion.add(sources[0], 'Tugas baru');
    const sent = mock.log.at(-1).body;
    check(sent.parent.data_source_id === 'ds1' && sent.properties.Assignee.people[0].id === 'me', 'tugas baru ditugaskan ke saya');
    check(mock.log.every(r => r.auth === 'Bearer rahasia' && r.version === '2025-09-03'), 'header token dan versi');
    notion.destroy();
})().catch(e => (failure = e)).finally(() => loop.quit());
loop.run();
if (failure)
    throw failure;
