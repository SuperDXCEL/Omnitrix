// https://www.youtube.com/watch?v=qjWkNZ0SXfo

const game = window.document.getElementsByTagName("canvas")[0];
game.width = window.innerWidth;
game.height = window.innerHeight;
const ctx = game.getContext("2d");

function clear() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, game.width, game.height);
}

function point({ x, y }, color="green", size=20) {
    ctx.fillStyle = color;
    ctx.fillRect(x - size / 2, y - size / 2, 10, 10);
}

function screen(p) {
    // Transform from -1->1 to HTML canvas coordinates
    // Need to scale the numbers as width is different than height
    const scale = Math.min(game.width, game.height);
    return {
        x: scale * (p.x + 1) / 2  + (game.width - scale) / 2,
        y: scale * (1 - (p.y + 1) / 2) + (game.height - scale) / 2
    }
}

function project(p) {
    return {
        x: p.x / p.z,
        y: p.y / p.z
    }
}

function translate_z(v, dz) {
    return { x: v.x, y: v.y, z: v.z + dz }
}

function rotate_xz({ x, y, z }, angle) {
    // Rotate through y axis, use rotation vector formula
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: cos * x - sin * z,
        y: y,
        z: sin * x + cos * z,
    }
}

function rotate_xy({ x, y, z }, angle) {
    // Rotate through z axis, use rotation vector formula
    console.log(x, y, z, angle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: cos * x - sin * y,
        y: sin * x + cos * y,
        z: z,
    }
}

function rotate_axis(v, axis, angle) {
    /**
     * RODRIGUES FORMULA, I AM NOT THAT GUY
     * v_rot = v·cosθ + (u × v)·sinθ + u·(u·v)·(1 − cosθ)
     */
    let { x, y, z } = v;
    let { ux, uy, uz } = axis;

    // normalize axis
    const len = Math.hypot(ux, uy, uz);
    ux /= len; uy /= len; uz /= len;

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    return {
        x:
            x * c +
            (uy * z - uz * y) * s +
            ux * (ux * x + uy * y + uz * z) * (1 - c),

        y:
            y * c +
            (uz * x - ux * z) * s +
            uy * (ux * x + uy * y + uz * z) * (1 - c),

        z:
            z * c +
            (ux * y - uy * x) * s +
            uz * (ux * x + uy * y + uz * z) * (1 - c),
    };
}


function line(p1, p2, color="green") {
    console.log("LINE IS CALLED", p1, p2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    let region = new Path2D();
    region.moveTo(p1.x, p1.y);
    region.lineTo(p2.x, p2.y);
    region.closePath();
    ctx.stroke(region);
}

function buildOmnitrixPart(line1, line2, line3, line4 = null, color="green", stroke = false, strokeColor = "white", strokeWidth = 2) {
    ctx.fillStyle = color;
    let region = new Path2D();
    region.moveTo(line1.x, line1.y);
    region.lineTo(line2.x, line2.y);
    region.lineTo(line3.x, line3.y);
    if (line4) {
        region.lineTo(line4.x, line4.y);
    }
    region.closePath();
    ctx.fill(region, "evenodd");
    if (stroke) {
        ctx.lineWidth = strokeWidth;
        ctx.strokeStyle = strokeColor;
        ctx.stroke(region);
    }
    //Stroke optional
}

function drawCircle(coordinates, angle, dz, index, color, radiusMinimizer=0, radiusMaximizer=0, size, cyllinder=false) {
    console.log("JUST GOT CENTER: ", coordinates);
    const actual_center = screen(project(translate_z(rotate_xy(coordinates, angle), dz)));
    let radius = Math.sqrt(Math.pow(coordinates.x - green_and_gray[index].x, 2) + Math.pow(coordinates.y - green_and_gray[index].y, 2));
    radius -= radiusMinimizer;
    console.log("RADIUS: ", radius)
    for (let i = -1; i < 1; i += 0.00555555555) {
            const y = i;
            const x = Math.sqrt(Math.pow(radius-radiusMinimizer, 2) - Math.pow(y, 2));
            point(screen(project(translate_z(rotate_axis({x: x, y: y, z: coordinates.z}, u, angle), dz))), color, size);
            point(screen(project(translate_z(rotate_axis({x: -x, y: y, z: coordinates.z}, u, angle), dz))), color, size);
        for (let j = 0; j < radiusMaximizer; j += 0.01) {
            const y = i;
            const x = Math.sqrt(Math.pow(radius-j, 2) - Math.pow(y, 2));
            point(screen(project(translate_z(rotate_axis({x: x, y: y, z: coordinates.z}, u, angle), dz))), color, size);
            point(screen(project(translate_z(rotate_axis({x: -x, y: y, z: coordinates.z}, u, angle), dz))), color, size);
        }
    }
}

function drawCyllinder(coordinates, angle, dz, index, color, radiusMinimizer) {
    console.log("JUST GOT CENTER: ", coordinates);
    let radius = Math.sqrt(Math.pow(coordinates.x - green_and_gray[index].x, 2) + Math.pow(coordinates.y - green_and_gray[index].y, 2));
    console.log("RADIUS: ", radius)
    for (let i = -1; i < 1; i += 0.00555555555) {
        const y = i;
        const x = Math.sqrt(Math.pow(radius-radiusMinimizer, 2) - Math.pow(y, 2));
        const p1 = screen(project(translate_z(rotate_axis({x: x, y: y, z: coordinates.z}, u, angle), dz)));
        const p2 = screen(project(translate_z(rotate_axis({x: -x, y: y, z: coordinates.z}, u, angle), dz)));
        const p3 = screen(project(translate_z(rotate_axis({x: x, y: y, z: coordinates.z + 0.5}, u, angle), dz)));
        const p4 = screen(project(translate_z(rotate_axis({x: -x, y: y, z: coordinates.z + 0.5}, u, angle), dz)));
        line(p1, p3, color);
        line(p2, p4, color);
    }
}

const green_and_gray = [
    { x: -0.4, y: 0.50, z: 0.5 },
    { x: 0.4, y: 0.50, z: 0.5 },
    { x: 0.2, y: 0, z: 0.5 },
    { x: -0.2, y: 0, z: 0.5 },
    { x: -0.4, y: -0.5, z: 0.5 },
    { x: 0.4, y: -0.5, z: 0.5 },
    { x: -0.4, y: 0.5, z: 1 },
    { x: 0.4, y: 0.5, z: 1 },
    { x: 0.2, y: 0, z: 1 },
    { x: -0.2, y: 0, z: 1 },
    { x: -0.4, y: -0.5, z: 1 },
    { x: 0.4, y: -0.5, z: 1 },
]

const fs = [
    [0, 1, 2, 3],
    [2, 3, 4, 5],
    [6, 7, 8, 9],
    [8, 9, 10, 11],
    [0, 3, 4],
    [1, 2, 5],
    [6, 9, 10],
    [7, 8, 11],
]

const lines = [
    [0,6],
    [1,7],
    [4,10],
    [5,11],
]

const FPS = 540;
let dz = 2;
let angle = 0;
const u = { ux: 0, uy: 1, uz: 0 };
function frame() {
    const dt = 1 / FPS;
    // if (dt < 10) {
    //     dz += 1 * dt;
    // } else {
    //     dz -= 1 * dt;
    // }
    angle += 2 * Math.PI * dt;
    clear();
    const firstCircleCoordinates = { x: 0, y: 0, z: 0.5 };
    const secondCircleCoordinates = { x: 0, y: 0, z: 1 };
    // Draw cyllinder
    for (let i = 0; i < fs.length; i++) {
        const a = green_and_gray[fs[i][0]];
        const b = green_and_gray[fs[i][1]];
        const c = green_and_gray[fs[i][2]];
        const line1 = screen(project(translate_z(rotate_axis(a, u, angle), dz)));
        const line2 = screen(project(translate_z(rotate_axis(b, u, angle), dz)));
        const line3 = screen(project(translate_z(rotate_axis(c, u, angle), dz)));
        if (i < 4) {
            const d = green_and_gray[fs[i][3]];
            const line4 = screen(project(translate_z(rotate_axis(d, u, angle), dz)));
            buildOmnitrixPart(line1, line2, line3, line4, "red", true, "red", 2);
        } else {
            buildOmnitrixPart(line1, line2, line3, null, "#484848", true, "black", 20);
        }
    }
    for (let i = 0; i < lines.length; i++) {
        const a = screen(project(translate_z(rotate_axis(green_and_gray[lines[i][0]], u, angle), dz)));
        const b = screen(project(translate_z(rotate_axis(green_and_gray[lines[i][1]], u, angle), dz)));
        (a, b);
    }
    // Gray top circle
    drawCircle(firstCircleCoordinates, angle, dz, 0, "#2c2a2aff", 0, 0.1, 20, true);
    drawCircle(secondCircleCoordinates, angle, dz, 0, "#2c2a2aff", 0, 0.1, 20);
    drawCyllinder(firstCircleCoordinates, angle, dz, 0, "red", 0.1);
    // // Black second circle
    drawCircle(firstCircleCoordinates, angle, dz, 0, "black", 0.1, 0.05, 20);
    drawCircle(secondCircleCoordinates, angle, dz, 0, "black", 0.1, 0.05, 20);
    // Gray third circle
    // drawCircle(firstCircleCoordinates, angle, dz, 0, "#6a6666ff", 0.15, 0.025, 20);
    // drawCircle(secondCircleCoordinates, angle, dz, 0, "#6a6666ff", 0.15, 0.025, 20);
    setTimeout(frame, 1000 / FPS);
}

// setTimeout(frame, 1000 / FPS);
frame()