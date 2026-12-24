#!/usr/bin/env -S gjs -m
// Tugas: a small window for the Notion task databases.
//   gjs -m app.js          normal
//   gjs -m app.js --demo   made-up tasks from a local fake server
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';
import System from 'system';

import {connect} from './connect.js';
import {TasksWindow} from './ui.js';

const demo = ARGV.includes('--demo');
const id = demo ? 'id.fren.TugasDemo' : 'id.fren.Tugas';
GLib.set_prgname(id); // Wayland uses this to match the window with its .desktop file
GLib.set_application_name('Tugas');

const app = new Adw.Application({application_id: id});
app.connect('activate', () => {
    (app.active_window ?? new TasksWindow(app, demo ? demoClient : connect)).present();
});

async function demoClient() {
    const {startMock} = await import('./mock.js');
    const {Notion} = await import('./notion.js');
    globalThis.mock = startMock(); // keep the server alive
    return {client: new Notion('demo', globalThis.mock.base)};
}

System.exit(await app.runAsync([System.programInvocationName]));
