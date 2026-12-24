// Fake Notion server for tests: keeps a few tasks in memory and records requests
import Soup from 'gi://Soup?version=3.0';

export function startMock() {
    const log = [];
    const page = (id, ds, title, status, due) => ({id, ds, properties: {
        'Task name': {title: [{plain_text: title}]},
        Status: {status: {name: status}},
        'Done Date': {date: null},
        Priority: {select: null},
        Role: {multi_select: ds === 'college' ? [{name: 'Asdos'}] : []},
        'Task type': {multi_select: []},
        Deadline: {date: due ? {start: due} : null},
    }});
    const pages = [
        page('p1', 'college', 'Baca materi rate limit', 'In progress', '2026-12-25'),
        page('p2', 'college', 'Isi logbook', 'Not started', '2026-12-20'),
        page('p3', 'life', 'Tanpa tanggal', 'Not started', null),
        page('p4', 'college', 'Sudah lewat', 'Done', '2026-12-22'),
    ];
    const rich = text => ({rich_text: [{plain_text: text}]});
    const blocks = [
        {id: 'b1', type: 'heading_2', heading_2: rich('Catatan rapat')},
        {id: 'b2', type: 'paragraph', paragraph: rich('Bahas kuota per layanan.')},
        {id: 'b3', type: 'to_do', to_do: {...rich('Kirim rekap'), checked: false}},
        {id: 'b4', type: 'table', table: {}, has_children: true},
    ];
    const option = (id, name, color = 'default') => ({id, name, color});
    const source = (id, name, cancel) => ({id, title: [{plain_text: name}], properties: {
        'Task name': {type: 'title'},
        Status: {type: 'status', status: {
            options: [option('a', 'Not started'), option('b', 'In progress', 'blue'), option('h', 'On hold', 'purple'), option('x', cancel, 'red'), option('c', 'Done', 'green')],
            groups: [{name: 'To-do', option_ids: ['a']}, {name: 'In progress', option_ids: ['b', 'h']}, {name: 'Complete', option_ids: ['x', 'c']}],
        }},
        'Done Date': {type: 'date'},
        Priority: {type: 'select', select: {options: [option('1', 'High', 'red'), option('2', 'Medium', 'yellow'), option('3', 'Low', 'green')]}},
        Role: {type: 'multi_select', multi_select: {options: [option('r1', 'Asdos', 'green'), option('r2', 'Aslab', 'blue'), option('r3', 'HMTC', 'pink')]}},
        'Task type': {type: 'multi_select', multi_select: {options: [option('t1', 'Meeting', 'blue'), option('t2', 'Revisi', 'purple')]}},
        Deadline: {type: 'date'},
        Assignee: {type: 'people'},
    }});
    const server = new Soup.Server();
    server.add_handler(null, (_s, msg, path) => {
        const method = msg.get_method();
        const text = new TextDecoder().decode(msg.get_request_body().flatten().get_data() ?? new Uint8Array());
        const body = text ? JSON.parse(text) : null;
        const headers = msg.get_request_headers();
        log.push({method, path, body, auth: headers.get_one('Authorization'), version: headers.get_one('Notion-Version')});
        let reply = {};
        if (path === '/v1/search') {
            reply = {results: [source('life', 'Life', 'Cenceled'), source('college', 'College', 'Cancel'),
                {id: 'notes', title: [], properties: {Name: {type: 'title'}}}]};
        } else if (path.startsWith('/v1/data_sources/')) {
            const ds = path.split('/')[3];
            // The open-tasks filter excludes finished states, the other one asks for them
            const open = Boolean(body.filter.and[0].status);
            const finished = p => ['Done', 'Cancel', 'Cenceled'].includes(p.properties.Status.status.name);
            reply = {results: pages.filter(p => p.ds === ds && finished(p) !== open)};
        } else if (path.startsWith('/v1/blocks/')) {
            if (method === 'GET')
                reply = {results: path.includes('/p1/') ? blocks : []};
            else if (body.children)
                blocks.push(...body.children.map((c, i) => ({id: `n${blocks.length + i}`, type: 'paragraph',
                    paragraph: rich(c.paragraph.rich_text.map(r => r.text.content).join(''))})));
            else
                Object.assign(blocks.find(b => path.endsWith(b.id)).to_do, body.to_do);
        } else if (path === '/v1/users') {
            reply = {results: [{id: 'me', type: 'person'}, {id: 'bot', type: 'bot'}]};
        } else if (method === 'PATCH') {
            const target = pages.find(p => path === `/v1/pages/${p.id}`);
            for (const [name, value] of Object.entries(body.properties))
                target.properties[name] = value.title ? {title: value.title.map(p => ({plain_text: p.text.content}))} : value;
        } else if (path === '/v1/pages') {
            pages.push(page(`p${pages.length + 1}`, body.parent.data_source_id,
                body.properties['Task name'].title[0].text.content, 'Not started', null));
        }
        msg.set_status(200, null);
        msg.set_response('application/json', Soup.MemoryUse.COPY, new TextEncoder().encode(JSON.stringify(reply)));
    });
    server.listen_local(0, Soup.ServerListenOptions.IPV4_ONLY);
    const base = `http://127.0.0.1:${server.get_uris()[0].get_port()}`;
    return {base, log, pages, blocks, server};
}
