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
    check(changed.tags.Role.join() === 'Asdos' && college.tags[0].options.length === 3, 'kolom lain ikut terbaca');
    const again = async () => (await notion.openTasks(sources)).find(t => t.id === changed.id);
    await notion.setTags(changed, 'Role', ['Asdos', 'Aslab']);
    await notion.setTitle(changed, 'Judul baru');
    await notion.setPriority(changed, null);
    await notion.setDue(changed, '2027-01-05');
    const edited = await again();
    check(edited.tags.Role.join() === 'Asdos,Aslab' && edited.title === 'Judul baru' && edited.priority === null && edited.due === '2027-01-05',
        'ganti role, judul, prioritas, tanggal');
    const timed = {...changed, date: {start: '2026-12-20T13:00:00.000+07:00', end: '2026-12-21'}};
    const moved = await notion.setDue(timed, '2026-12-30');
    check(moved.start === '2026-12-30T13:00:00.000+07:00' && moved.end === null, 'jam dipertahankan, akhir yang basi dibuang');
    await notion.setDue(changed, null);
    check((await again()).due === null, 'hapus tanggal');
    check((await notion.recentlyDone(sources)).map(t => t.id).join() === 'p4', 'tugas yang baru selesai');
    const page = {id: 'p1'};
    await notion.setChecked((await notion.notes(page))[2], true);
    await notion.addNote(page, 'x'.repeat(2500));
    const notes = await notion.notes(page);
    check(notes[2].checked && notes[3].text === null && notes.at(-1).text.length === 2500, 'baca, centang, dan tambah catatan panjang');
    await notion.add(college, 'Tugas baru');
    const sent = mock.log.at(-1).body;
    check(sent.parent.data_source_id === 'college' && sent.properties.Assignee.people[0].id === 'me', 'tugas baru ditugaskan ke saya');
    check(mock.log.every(r => r.auth === 'Bearer rahasia' && r.version === '2025-09-03'), 'header token dan versi');
    notion.destroy();
})().catch(e => (failure = e)).finally(() => loop.quit());
loop.run();
if (failure)
    throw failure;
