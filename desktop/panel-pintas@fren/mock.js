// Fake Notion server for tests: keeps a few tasks in memory and records requests
import Soup from 'gi://Soup?version=3.0';

export function startMock() {
    const log = [];
    const page = (id, title, status, due) => ({id, properties: {
        'Task name': {title: [{plain_text: title}]},
        Status: {status: {name: status}},
        Due: {date: due ? {start: due} : null},
    }});
    const pages = [
        page('p1', 'Baca materi rate limit', 'In progress', '2026-12-25'),
        page('p2', 'Isi logbook', 'Not started', '2026-12-20'),
        page('p3', 'Tanpa tanggal', 'Not started', null),
    ];
    const source = {id: 'ds1', title: [{plain_text: 'Tugas'}], properties: {
        'Task name': {type: 'title'},
        Status: {type: 'status', status: {
            options: [{id: 'a', name: 'Not started'}, {id: 'b', name: 'In progress'}, {id: 'c', name: 'Done'}],
            groups: [{name: 'To-do', option_ids: ['a']}, {name: 'In progress', option_ids: ['b']}, {name: 'Complete', option_ids: ['c']}],
        }},
        Due: {type: 'date'},
        Assignee: {type: 'people'},
    }};
    const server = new Soup.Server();
    server.add_handler(null, (_s, msg, path) => {
        const method = msg.get_method();
        const text = new TextDecoder().decode(msg.get_request_body().flatten().get_data() ?? new Uint8Array());
        const body = text ? JSON.parse(text) : null;
        const headers = msg.get_request_headers();
        log.push({method, path, body, auth: headers.get_one('Authorization'), version: headers.get_one('Notion-Version')});
        let reply = {};
        if (path === '/v1/search') {
            reply = {results: [source, {id: 'notes', title: [], properties: {Name: {type: 'title'}}}]};
        } else if (path === '/v1/data_sources/ds1/query') {
            reply = {results: pages.filter(p => p.properties.Status.status.name !== 'Done')};
        } else if (path === '/v1/users') {
            reply = {results: [{id: 'me', type: 'person'}, {id: 'bot', type: 'bot'}]};
        } else if (method === 'PATCH') {
            const target = pages.find(p => path === `/v1/pages/${p.id}`);
            target.properties.Status = body.properties.Status;
        } else if (path === '/v1/pages') {
            pages.push(page(`p${pages.length + 1}`, body.properties['Task name'].title[0].text.content, 'Not started', null));
        }
        msg.set_status(200, null);
        msg.set_response('application/json', Soup.MemoryUse.COPY, new TextEncoder().encode(JSON.stringify(reply)));
    });
    server.listen_local(0, Soup.ServerListenOptions.IPV4_ONLY);
    const base = `http://127.0.0.1:${server.get_uris()[0].get_port()}`;
    return {base, log, pages, server};
}
