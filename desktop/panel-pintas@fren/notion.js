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
    const options = list => list.map(({name, color}) => ({name, color}));
    const priority = props.find(([n, p]) => p.type === 'select' && /^(priority|prioritas)$/i.test(n));
    const assignee = props.find(([n, p]) => p.type === 'people' && n === 'Assignee');
    return {
        id: source.id,
        name: plain(source.title),
        title: title[0],
        status: status[0],
        states: options(states),
        priority: priority?.[0],
        priorities: priority ? options(priority[1].select.options) : [],
        // Multi-select columns, for example Role and Task type
        tags: props.filter(([, p]) => p.type === 'multi_select')
            .map(([name, p]) => ({name, options: options(p.multi_select.options)})),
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

    // Read the tasks of all sources that match a filter made per source
    async _tasks(sources, makeFilter) {
        const lists = await Promise.all(sources.map(async source => {
            // ponytail: first 100 tasks per database; add paging if that is ever hit
            const data = await this._call('POST', `/v1/data_sources/${source.id}/query`,
                {filter: makeFilter(source), page_size: 100});
            return data.results.map(({id, properties}) => {
                const date = properties[source.due]?.date ?? null;
                return {
                    id,
                    source,
                    title: plain(properties[source.title].title),
                    status: properties[source.status].status?.name,
                    priority: properties[source.priority]?.select?.name ?? null,
                    date,
                    due: date?.start?.slice(0, 10) ?? null,
                    tags: Object.fromEntries(source.tags.map(({name}) => [name, properties[name].multi_select.map(o => o.name)])),
                };
            });
        }));
        return lists.flat();
    }

    // Open tasks, earliest due date first, undated last
    async openTasks(sources) {
        const tasks = await this._tasks(sources, source =>
            ({and: source.done.map(name => ({property: source.status, status: {does_not_equal: name}}))}));
        return tasks.sort((a, b) => (a.due ?? '9999').localeCompare(b.due ?? '9999'));
    }

    // Tasks finished (or cancelled) and touched in the past week
    recentlyDone(sources) {
        return this._tasks(sources, source => ({and: [
            {or: source.done.map(name => ({property: source.status, status: {equals: name}}))},
            {timestamp: 'last_edited_time', last_edited_time: {past_week: {}}},
        ]}));
    }

    _update(task, properties) {
        return this._call('PATCH', `/v1/pages/${task.id}`, {properties});
    }

    // Change the status; "Done Date" follows it where the database has one
    setStatus(task, name) {
        const {status, finish, doneDate} = task.source;
        const properties = {[status]: {status: {name}}};
        if (doneDate) {
            const today = GLib.DateTime.new_now_local().format('%Y-%m-%d');
            properties[doneDate] = {date: name === finish ? {start: today} : null};
        }
        return this._update(task, properties);
    }

    // name = null clears it
    setPriority(task, name) {
        return this._update(task, {[task.source.priority]: {select: name ? {name} : null}});
    }

    setTitle(task, title) {
        return this._update(task, {[task.source.title]: {title: [{text: {content: title}}]}});
    }

    setTags(task, column, names) {
        return this._update(task, {[column]: {multi_select: names.map(name => ({name}))}});
    }

    // day = 'YYYY-MM-DD' or null. Keeps a time of day, and an end date that still makes sense.
    async setDue(task, day) {
        const old = task.date;
        const date = day && {
            start: day + (old?.start?.slice(10) ?? ''),
            end: old?.end && old.end.slice(0, 10) >= day ? old.end : null,
        };
        await this._update(task, {[task.source.due]: {date}});
        return date;
    }

    // Page content as simple lines; anything that is not text keeps only its type
    async notes(task) {
        const data = await this._call('GET', `/v1/blocks/${task.id}/children?page_size=100`);
        return data.results.map(block => ({
            id: block.id,
            type: block.type,
            text: block[block.type]?.rich_text ? plain(block[block.type].rich_text) : null,
            checked: block.to_do?.checked,
            nested: block.has_children,
        }));
    }

    addNote(task, text) {
        // Notion accepts at most 2000 characters per piece of text
        const pieces = text.match(/[\s\S]{1,2000}/g).map(content => ({text: {content}}));
        return this._call('PATCH', `/v1/blocks/${task.id}/children`,
            {children: [{type: 'paragraph', paragraph: {rich_text: pieces}}]});
    }

    setChecked(note, checked) {
        return this._call('PATCH', `/v1/blocks/${note.id}`, {to_do: {checked}});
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
