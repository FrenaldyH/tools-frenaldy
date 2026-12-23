// Run with: gjs -m grid.test.js
import {gridCells} from './grid.js';

const area = {x: 71, y: 32, width: 1849, height: 1048};
for (let n = 1; n <= 16; n++) {
    const cells = gridCells(n, area);
    cells.forEach((a, i) => {
        if (a.x < area.x || a.y < area.y || a.x + a.width > area.x + area.width || a.y + a.height > area.y + area.height)
            throw new Error(`n=${n}: cell ${i} leaves the area`);
        cells.slice(i + 1).forEach(b => {
            if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height)
                throw new Error(`n=${n}: overlapping cells`);
        });
    });
    print(`${n}: ${new Set(cells.map(c => c.x)).size}x${new Set(cells.map(c => c.y)).size}, ${cells[0].width}x${cells[0].height}`);
}
if (gridCells(0, area).length !== 0)
    throw new Error('n=0 must be empty');
