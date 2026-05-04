/**
 * Programmatic canvas-based glasses renderer.
 * Requires CanvasRenderingContext2D.roundRect (Chrome 99+, Firefox 112+, Safari 15.4+).
 * A fallback is provided for older environments.
 *
 * Creates a 1024×384 transparent canvas for each glasses frame style.
 * Canvas textures look much better than minimal SVG outlines and scale cleanly
 * at any resolution. Used by VirtualTryOn3D as THREE.CanvasTexture.
 *
 * Coordinate space: canvas is 1024×384, all positions are fractions of W/H.
 */

const W = 1024;
const H = 384;

// Polyfill for CanvasRenderingContext2D.roundRect (Chrome <99, Firefox <112).
function roundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
    } else {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }
}

// Subtle blue-grey lens tint (looks like real glass)
const LENS_TINT = 'rgba(110, 165, 210, 0.13)';

// ── Shared drawing helpers ──────────────────────────────────────────────────

function lensOval(ctx, cx, cy, rx, ry, rotate = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotate);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.restore();
}

function fillAndStroke(ctx, fillColor, strokeColor, lineWidth) {
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
}

function bridge(ctx, x1, y1, x2, y2, dip, color, lw = 4) {
    const mx = (x1 + x2) / 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, y1 + dip, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
}

function temple(ctx, x, y, dir, color, lw = 4) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dir * W * 0.07, y + H * 0.04);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.stroke();
}

// ── Frame drawers ───────────────────────────────────────────────────────────

function drawAviator(ctx) {
    const fc = '#A07820'; // warm gold frame
    const lw = 7;

    // Left lens — wide teardrop (wider at top, pear-shaped)
    lensOval(ctx, W * 0.3, H * 0.52, W * 0.17, H * 0.4, -0.12);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    // Right lens
    lensOval(ctx, W * 0.7, H * 0.52, W * 0.17, H * 0.4, 0.12);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    // Nose bridge (double bar style)
    bridge(ctx, W * 0.474, H * 0.33, W * 0.526, H * 0.33, H * 0.08, fc, 4);
    bridge(ctx, W * 0.468, H * 0.42, W * 0.532, H * 0.42, H * 0.05, fc, 3);

    // Temples
    temple(ctx, W * 0.13, H * 0.44, -1, fc, 5);
    temple(ctx, W * 0.87, H * 0.44, +1, fc, 5);
}

function drawWayfarer(ctx) {
    const fc = '#2A4A28'; // dark forest green
    const lw = 10;
    const r = 22;

    roundRect(ctx, W * 0.1, H * 0.15, W * 0.34, H * 0.7, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    roundRect(ctx, W * 0.56, H * 0.15, W * 0.34, H * 0.7, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    bridge(ctx, W * 0.44, H * 0.22, W * 0.56, H * 0.22, H * 0.1, fc, 8);
    temple(ctx, W * 0.1, H * 0.25, -1, fc, 8);
    temple(ctx, W * 0.9, H * 0.25, +1, fc, 8);
}

function drawRound(ctx) {
    const fc = '#707070'; // dark grey
    const lw = 5;

    lensOval(ctx, W * 0.31, H * 0.5, W * 0.165, H * 0.42);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    lensOval(ctx, W * 0.69, H * 0.5, W * 0.165, H * 0.42);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    bridge(ctx, W * 0.475, H * 0.36, W * 0.525, H * 0.36, H * 0.06, fc, 4);
    temple(ctx, W * 0.145, H * 0.48, -1, fc, 4);
    temple(ctx, W * 0.855, H * 0.48, +1, fc, 4);
}

function drawSquare(ctx) {
    const fc = '#1A3A5A'; // navy blue
    const lw = 7;
    const r = 8;

    roundRect(ctx, W * 0.09, H * 0.18, W * 0.36, H * 0.65, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    roundRect(ctx, W * 0.55, H * 0.18, W * 0.36, H * 0.65, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    bridge(ctx, W * 0.45, H * 0.24, W * 0.55, H * 0.24, H * 0.08, fc, 6);
    temple(ctx, W * 0.09, H * 0.3, -1, fc, 6);
    temple(ctx, W * 0.91, H * 0.3, +1, fc, 6);
}

function drawCateye(ctx) {
    const fc = '#7A2A5A'; // deep rose/purple
    const lw = 6;

    // Cat-eye: regular bottom, upswept outer top corner
    function cateyePath(cx) {
        const lx = cx - W * 0.17;
        const rx = cx + W * 0.17;
        ctx.beginPath();
        ctx.moveTo(lx, H * 0.55); // inner bottom
        ctx.quadraticCurveTo(lx - W * 0.02, H * 0.72, cx, H * 0.72); // bottom arc
        ctx.quadraticCurveTo(rx + W * 0.02, H * 0.72, rx + W * 0.04, H * 0.55); // bottom-right
        ctx.quadraticCurveTo(rx + W * 0.08, H * 0.3, rx + W * 0.01, H * 0.2); // sweep up
        ctx.quadraticCurveTo(cx, H * 0.18, lx - W * 0.02, H * 0.38); // top
        ctx.closePath();
    }

    cateyePath(W * 0.29);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    cateyePath(W * 0.71);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    bridge(ctx, W * 0.46, H * 0.38, W * 0.54, H * 0.38, H * 0.06, fc, 5);
    temple(ctx, W * 0.12, H * 0.4, -1, fc, 5);
    temple(ctx, W * 0.88, H * 0.4, +1, fc, 5);
}

function drawLuxury(ctx) {
    const fc = '#2A2A2A'; // near-black
    const lw = 9;
    const r = 28;

    roundRect(ctx, W * 0.06, H * 0.12, W * 0.38, H * 0.76, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    roundRect(ctx, W * 0.56, H * 0.12, W * 0.38, H * 0.76, r);
    fillAndStroke(ctx, LENS_TINT, fc, lw);

    bridge(ctx, W * 0.44, H * 0.2, W * 0.56, H * 0.2, H * 0.12, fc, 7);
    temple(ctx, W * 0.06, H * 0.26, -1, fc, 8);
    temple(ctx, W * 0.94, H * 0.26, +1, fc, 8);
}

// ── Public API ──────────────────────────────────────────────────────────────

const DRAWERS = {
    'aviator-air': drawAviator,
    'wayfarer-core': drawWayfarer,
    'round-studio': drawRound,
    'square-focus': drawSquare,
    'cateye-muse': drawCateye,
    'luxury-line': drawLuxury,
};

/**
 * Create a canvas element with the glasses for the given frameId.
 * Returns the canvas (caller converts to THREE.CanvasTexture).
 *
 * @param {string} frameId
 * @returns {HTMLCanvasElement}
 */
export function createGlassesCanvas(frameId) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    const draw = DRAWERS[frameId] ?? drawWayfarer;
    draw(ctx);

    return canvas;
}
