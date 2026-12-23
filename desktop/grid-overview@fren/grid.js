// Split an area into n equal cells: 1, 2x1, 2x2, 3x2, 3x3, 4x3, 4x4, ...
// Cells are filled left to right, top to bottom; spare cells stay empty.
export function gridCells(n, area, colGap = 0, rowGap = 0) {
    const cols = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / cols);
    const width = (area.width - (cols - 1) * colGap) / cols;
    const height = (area.height - (rows - 1) * rowGap) / rows;

    return Array.from({length: n}, (_, i) => {
        const x = area.x + (i % cols) * (width + colGap);
        const y = area.y + Math.floor(i / cols) * (height + rowGap);
        // Round the edges, not the sizes, so neighbours never leave a seam
        const left = Math.round(x);
        const top = Math.round(y);
        return {
            x: left,
            y: top,
            width: Math.round(x + width) - left,
            height: Math.round(y + height) - top,
        };
    });
}
