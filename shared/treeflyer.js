const canvas = document.getElementById('tfCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('tfOverlay');
const overlayTitle = document.getElementById('tfOverlayTitle');
const overlayMessage = document.getElementById('tfOverlayMessage');
const startButton = document.getElementById('tfStartButton');
const scoreLabel = document.getElementById('tfScore');
const bestLabel = document.getElementById('tfBest');
const announcement = document.getElementById('tfAnnouncement');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_Y = HEIGHT - 35;
const BIRD_X = 190;
const BIRD_RADIUS = 18;
const TRUNK_WIDTH = 92;
const GAP_HEIGHT = 194;
const TRUNK_SPACING = 400;
const SPEED = 235;
const GRAVITY = 1400;
const FLAP_VELOCITY = -455;

let state = 'ready';
let score = 0;
let best = 0;
let bird;
let trunks;
let lastFrame = 0;

function createTrunk(x) {
    const minCenter = GAP_HEIGHT / 2 + 64;
    const maxCenter = GROUND_Y - GAP_HEIGHT / 2 - 64;
    const gapCenter = minCenter + Math.random() * (maxCenter - minCenter);
    return { x, gapTop: gapCenter - GAP_HEIGHT / 2, gapBottom: gapCenter + GAP_HEIGHT / 2, passed: false };
}

function resetGame() {
    score = 0;
    bird = { y: HEIGHT * 0.48, velocity: 0 };
    trunks = [createTrunk(WIDTH * 0.68)];
    state = 'ready';
    scoreLabel.textContent = '0';
    overlayTitle.textContent = 'Ready to fly?';
    overlayMessage.textContent = 'Tap, click, or press Space or Up Arrow to flap between the trunks.';
    startButton.textContent = 'Start flying';
    overlay.hidden = false;
    draw();
}

function startGame() {
    if (state === 'over') resetGame();
    if (state !== 'ready') return;

    state = 'playing';
    bird.velocity = FLAP_VELOCITY;
    overlay.hidden = true;
    canvas.focus();
    lastFrame = performance.now();
    requestAnimationFrame(gameLoop);
}

function flap() {
    if (state === 'ready' || state === 'over') {
        startGame();
    } else {
        bird.velocity = FLAP_VELOCITY;
    }
}

function finishGame() {
    state = 'over';
    overlayTitle.textContent = 'A trunk got in the way!';
    overlayMessage.textContent = `You flew past ${score} ${score === 1 ? 'trunk' : 'trunks'}. Give it another try.`;
    startButton.textContent = 'Fly again';
    overlay.hidden = false;
    announcement.textContent = `Game over. Score ${score}.`;
}

function update(delta) {
    bird.velocity += GRAVITY * delta;
    bird.y += bird.velocity * delta;

    trunks.forEach(trunk => {
        trunk.x -= SPEED * delta;
        if (!trunk.passed && trunk.x + TRUNK_WIDTH < BIRD_X) {
            trunk.passed = true;
            score += 1;
            scoreLabel.textContent = String(score);
            best = Math.max(best, score);
            bestLabel.textContent = String(best);
            announcement.textContent = `Score ${score}.`;
        }
    });

    trunks = trunks.filter(trunk => trunk.x + TRUNK_WIDTH > 0);
    const lastTrunk = trunks[trunks.length - 1];
    if (lastTrunk && lastTrunk.x < WIDTH - TRUNK_SPACING) {
        trunks.push(createTrunk(lastTrunk.x + TRUNK_SPACING));
    }

    const hitBounds = bird.y - BIRD_RADIUS < 0 || bird.y + BIRD_RADIUS > GROUND_Y;
    const hitTrunk = trunks.some(trunk => {
        const overlapsX = BIRD_X + BIRD_RADIUS > trunk.x && BIRD_X - BIRD_RADIUS < trunk.x + TRUNK_WIDTH;
        const outsideGap = bird.y - BIRD_RADIUS < trunk.gapTop || bird.y + BIRD_RADIUS > trunk.gapBottom;
        return overlapsX && outsideGap;
    });

    if (hitBounds || hitTrunk) finishGame();
}

function drawCloud(x, y, scale) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(x, y, 28 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 15 * scale, y + 2 * scale, 13 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 13 * scale, y - 4 * scale, 16 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#dff1df');
    sky.addColorStop(1, '#b8dca4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#fff2bf';
    ctx.beginPath();
    ctx.arc(WIDTH - 170, 82, 36, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(190, 96, 1);
    drawCloud(540, 145, 0.8);

    ctx.fillStyle = '#91bf82';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(230, GROUND_Y - 170, 450, GROUND_Y);
    ctx.quadraticCurveTo(690, GROUND_Y - 180, WIDTH, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#6e9e67';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(280, GROUND_Y - 100, 520, GROUND_Y);
    ctx.quadraticCurveTo(760, GROUND_Y - 110, WIDTH, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4b7f4e';
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = '#83b86d';
    ctx.fillRect(0, GROUND_Y, WIDTH, 6);
}

function drawTrunk(x, top, bottom) {
    const bodyWidth = TRUNK_WIDTH - 22;
    const bodyX = x + 11;
    const bark = ctx.createLinearGradient(bodyX, 0, bodyX + bodyWidth, 0);
    bark.addColorStop(0, '#70492f');
    bark.addColorStop(0.45, '#a87545');
    bark.addColorStop(1, '#70492f');
    ctx.fillStyle = bark;
    ctx.fillRect(bodyX, 0, bodyWidth, top);
    ctx.fillRect(bodyX, bottom, bodyWidth, GROUND_Y - bottom);

    ctx.fillStyle = '#875c39';
    ctx.fillRect(x, Math.max(0, top - 18), TRUNK_WIDTH, 18);
    ctx.fillRect(x, bottom, TRUNK_WIDTH, 18);

    ctx.strokeStyle = 'rgba(68, 43, 29, 0.52)';
    ctx.lineWidth = 3;
    for (let mark = 0; mark < 5; mark += 1) {
        const barkX = bodyX + 10 + mark * 14;
        ctx.beginPath();
        ctx.moveTo(barkX, 12);
        ctx.lineTo(barkX - 4, Math.max(12, top - 24));
        ctx.moveTo(barkX + 3, bottom + 25);
        ctx.lineTo(barkX - 1, GROUND_Y - 10);
        ctx.stroke();
    }

    ctx.fillStyle = '#527b45';
    ctx.beginPath();
    ctx.ellipse(x + 10, top - 14, 14, 9, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + TRUNK_WIDTH - 10, bottom + 15, 14, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawBird() {
    ctx.save();
    ctx.translate(BIRD_X, bird.y);
    ctx.rotate(Math.max(-0.45, Math.min(0.6, bird.velocity / 700)));

    ctx.fillStyle = '#e6aa45';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f7d27a';
    ctx.beginPath();
    ctx.ellipse(-5, 5, 8, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#df7540';
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.lineTo(25, 2);
    ctx.lineTo(14, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(7, -6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#263b2d';
    ctx.beginPath();
    ctx.arc(8, -6, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function draw() {
    drawBackground();
    trunks.forEach(trunk => drawTrunk(trunk.x, trunk.gapTop, trunk.gapBottom));
    drawBird();
}

function gameLoop(timestamp) {
    if (state !== 'playing') {
        return;
    }

    const delta = Math.min((timestamp - lastFrame) / 1000, 0.04);
    lastFrame = timestamp;
    update(delta);
    draw();

    if (state === 'playing') {
        requestAnimationFrame(gameLoop);
    }
}

canvas.addEventListener('pointerdown', event => {
    event.preventDefault();
    canvas.focus();
    flap();
});

startButton.addEventListener('click', startGame);

document.addEventListener('keydown', event => {
    if (event.code !== 'Space' && event.code !== 'ArrowUp') return;
    if (event.target instanceof HTMLElement && event.target.closest('a, button, input, select, textarea')) return;
    event.preventDefault();
    flap();
});

resetGame();
