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
    sources.sort((a, b) => a.name.localeCompare(b.name));
    const [college] = sources;
    check(sources.map(s => s.name).join() === 'College,Life', 'hanya database berstatus yang dipakai');
    check(sources.every(s => s.finish === 'Done' && s.done.length === 2), 'selesai = Done, bukan Cancel');
    check(college.due === 'Deadline' && college.doneDate === 'Done Date', 'tenggat bukan Done Date');
    let tasks = await notion.openTasks(sources);
    check(tasks.map(t => t.id).join() === 'p2,p1,p3', 'urut tenggat, tanpa tanggal di akhir');
    await notion.setStatus(tasks[0], tasks[0].source.finish);
    let props = mock.log.at(-1).body.properties;
    check(props.Status.status.name === 'Done' && props['Done Date'].date.start, 'centang mengisi Done dan Done Date');
    check((await notion.openTasks(sources)).length === 2, 'centang menghilangkan tugas');
    await notion.setStatus(tasks[0], tasks[0].status);
    props = mock.log.at(-1).body.properties;
    check(props.Status.status.name === 'Not started' && props['Done Date'].date === null, 'batal mengosongkan Done Date');
    check((await notion.openTasks(sources)).length === 3, 'batal centang mengembalikan');
    await notion.setStatus(tasks[0], 'In progress');
    await notion.setPriority(tasks[0], 'High');
    const changed = (await notion.openTasks(sources)).find(t => t.id === tasks[0].id);
    check(changed.status === 'In progress' && changed.priority === 'High', 'ganti status dan prioritas');
    check(changed.tags[0].name === 'Role' && changed.tags[0].values.join() === 'Asdos', 'kolom lain ikut terbaca');
    await notion.add(college, 'Tugas baru');
    const sent = mock.log.at(-1).body;
    check(sent.parent.data_source_id === 'college' && sent.properties.Assignee.people[0].id === 'me', 'tugas baru ditugaskan ke saya');
    check(mock.log.every(r => r.auth === 'Bearer rahasia' && r.version === '2025-09-03'), 'header token dan versi');
    notion.destroy();
})().catch(e => (failure = e)).finally(() => loop.quit());
loop.run();
if (failure)
    throw failure;
