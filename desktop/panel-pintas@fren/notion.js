// Small Notion API client: find task databases, list open tasks, tick, add.
import GLib from 'gi://GLib';
import Soup from 'gi://Soup?version=3.0';

const API_VERSION = '2025-09-03';

const plain = rich => (rich ?? []).map(part => part.plain_text).join('');

// Turn a data source schema into the few facts we need, or null if it is not a task list
function describe(source) {
    const props = Object.entries(source.properties ?? {});
    const status = props.find(([, p]) => p.type === 'status');
    const title = props.find(([, p]) => p.type === 'title');
    if (!status || !title)
        return null;
    const {options: states, groups} = status[1].status;
    const complete = groups.find(g => g.name === 'Complete') ?? groups.at(-1);
    const dates = props.filter(([, p]) => p.type === 'date').map(([n]) => n);
    const due = dates.find(n => /^(due|deadline)$/i.test(n)) ?? dates.find(n => !/done/i.test(n));
    const done = states.filter(o => complete.option_ids.includes(o.id)).map(o => o.name);
    const options = p => p.select.options.map(({name, color}) => ({name, color}));
    const priority = props.find(([n, p]) => p.type === 'select' && /^(priority|prioritas)$/i.test(n));
    const assignee = props.find(([n, p]) => p.type === 'people' && n === 'Assignee');
    return {
        id: source.id,
        name: plain(source.title),
        title: title[0],
        status: status[0],
        states: states.map(({name, color}) => ({name, color})),
        priority: priority?.[0],
        priorities: priority ? options(priority[1]) : [],
        // Shown as plain text, for example Role and Task type
        tags: props.filter(([, p]) => p.type === 'multi_select').map(([n]) => n),
        due,
        doneDate: dates.find(n => /^done date$/i.test(n)),
        assignee: assignee?.[0],
        done,
        // The "complete" group may start with a cancel option, so pick "Done" by name
        finish: done.find(n => /^done$/i.test(n)) ?? done.at(-1),
    };
}

export class Notion {
    constructor(token, base = 'https://api.notion.com') {
        this._token = token;
        this._base = base;
        this._session = new Soup.Session({timeout: 15});
        this._me = undefined;
    }

    destroy() {
        this._session.abort();
    }

    async _call(method, path, body) {
        const message = Soup.Message.new(method, this._base + path);
        message.request_headers.append('Authorization', `Bearer ${this._token}`);
        message.request_headers.append('Notion-Version', API_VERSION);
        if (body) {
            const bytes = new GLib.Bytes(new TextEncoder().encode(JSON.stringify(body)));
            message.set_request_body_from_bytes('application/json', bytes);
        }
        const reply = await new Promise((resolve, reject) => {
            this._session.send_and_read_async(message, GLib.PRIORITY_DEFAULT, null, (session, result) => {
                try {
                    resolve(session.send_and_read_finish(result));
                } catch (e) {
                    reject(e);
                }
            });
        });
        const data = JSON.parse(new TextDecoder().decode(reply.get_data()) || '{}');
        if (message.status_code < 200 || message.status_code >= 300)
            throw new Error(`Notion ${message.status_code}: ${data.message ?? 'permintaan gagal'}`);
        return data;
    }

    // Every database shared with the integration that has a status property
    async sources() {
        const data = await this._call('POST', '/v1/search',
            {filter: {property: 'object', value: 'data_source'}, page_size: 100});
        return data.results.map(describe).filter(Boolean);
    }

    // Open tasks of all sources, earliest due date first, undated last
    async openTasks(sources) {
        const lists = await Promise.all(sources.map(async source => {
            // ponytail: first 100 open tasks per database; add paging if that is ever hit
            const data = await this._call('POST', `/v1/data_sources/${source.id}/query`, {
                filter: {and: source.done.map(name => ({property: source.status, status: {does_not_equal: name}}))},
                page_size: 100,
            });
            return data.results.map(page => ({
                id: page.id,
                title: plain(page.properties[source.title].title) || '(tanpa judul)',
                status: page.properties[source.status].status?.name,
                priority: page.properties[source.priority]?.select?.name ?? null,
                tags: source.tags.map(name => ({name, values: page.properties[name].multi_select.map(o => o.name)}))
                    .filter(tag => tag.values.length),
                due: page.properties[source.due]?.date?.start?.slice(0, 10) ?? null,
                source,
            }));
        }));
        return lists.flat().sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'));
    }

    // Change the status; "Done Date" follows it where the database has one
    setStatus(task, name) {
        const {status, finish, doneDate} = task.source;
        const properties = {[status]: {status: {name}}};
        if (doneDate) {
            const today = GLib.DateTime.new_now_local().format('%Y-%m-%d');
            properties[doneDate] = {date: name === finish ? {start: today} : null};
        }
        return this._call('PATCH', `/v1/pages/${task.id}`, {properties});
    }

    setPriority(task, name) {
        return this._call('PATCH', `/v1/pages/${task.id}`,
            {properties: {[task.source.priority]: {select: {name}}}});
    }

    // The only person in the workspace, so new tasks show up in "My tasks"
    async _onlyPerson() {
        if (this._me === undefined) {
            try {
                const people = (await this._call('GET', '/v1/users?page_size=100')).results.filter(u => u.type === 'person');
                this._me = people.length === 1 ? people[0].id : null;
            } catch {
                this._me = null; // integration has no "read user information" capability
            }
        }
        return this._me;
    }

    async add(source, title) {
        const properties = {[source.title]: {title: [{text: {content: title}}]}};
        const me = source.assignee && await this._onlyPerson();
        if (me)
            properties[source.assignee] = {people: [{id: me}]};
        return this._call('POST', '/v1/pages',
            {parent: {type: 'data_source_id', data_source_id: source.id}, properties});
    }
}
