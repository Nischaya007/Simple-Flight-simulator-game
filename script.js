const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreValue = document.getElementById('scoreValue');
const altitudeValue = document.getElementById('altitudeValue');
const gameOverDiv = document.getElementById('gameOver');
const finalScoreSpan = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Game variables
let gameRunning = true;
let score = 0;
let frame = 0;

// Plane object
const plane = {
    x: 100,
    y: canvas.height / 2,
    width: 60,
    height: 30,
    speed: 5,
    angle: 0,
    targetAngle: 0,
    vx: 0,
    vy: 0
};

// Controls
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Obstacles
const obstacles = [];
const stars = [];
const clouds = [];

// Create initial clouds
for (let i = 0; i < 10; i++) {
    clouds.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.6,
        size: 40 + Math.random() * 60,
        speed: 0.5 + Math.random() * 1
    });
}

function spawnObstacle() {
    const height = 50 + Math.random() * 150;
    obstacles.push({
        x: canvas.width,
        y: Math.random() * (canvas.height - height - 100) + 50,
        width: 40,
        height: height,
        speed: 3 + score / 500
    });
}

function spawnStar() {
    stars.push({
        x: canvas.width,
        y: Math.random() * (canvas.height - 100) + 50,
        size: 20,
        speed: 3 + score / 500,
        collected: false,
        rotation: 0
    });
}

function drawPlane() {
    ctx.save();
    ctx.translate(plane.x, plane.y);
    ctx.rotate(plane.angle);

    // Plane body
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-30, -10, 50, 20);

    // Plane nose
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(30, -5);
    ctx.lineTo(30, 5);
    ctx.closePath();
    ctx.fillStyle = '#c0392b';
    ctx.fill();

    // Wings
    ctx.fillStyle = '#3498db';
    ctx.fillRect(-10, -25, 30, 10);
    ctx.fillRect(-10, 15, 30, 10);

    // Tail
    ctx.fillRect(-30, -15, 10, 8);
    ctx.fillRect(-30, 7, 10, 8);

    // Window
    ctx.fillStyle = '#34495e';
    ctx.fillRect(5, -5, 10, 10);

    ctx.restore();
}

function drawCloud(cloud) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.size * 0.4, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.size * 0.8, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawObstacle(obs) {
    // Mountain/Rock
    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.moveTo(obs.x, obs.y + obs.height);
    ctx.lineTo(obs.x + obs.width / 2, obs.y);
    ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
    ctx.closePath();
    ctx.fill();

    // Shadow
    ctx.fillStyle = '#95a5a6';
    ctx.beginPath();
    ctx.moveTo(obs.x + 5, obs.y + obs.height);
    ctx.lineTo(obs.x + obs.width / 2, obs.y + 20);
    ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
    ctx.closePath();
    ctx.fill();
}

function drawStar(star) {
    ctx.save();
    ctx.translate(star.x, star.y);
    ctx.rotate(star.rotation);
    ctx.fillStyle = '#f39c12';
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;

    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * star.size;
        const y = Math.sin(angle) * star.size;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

function gameOver() {
    gameRunning = false;
    finalScoreSpan.textContent = score;
    gameOverDiv.style.display = 'block';
}

function restart() {
    gameRunning = true;
    score = 0;
    frame = 0;
    plane.x = 100;
    plane.y = canvas.height / 2;
    plane.angle = 0;
    plane.vx = 0;
    plane.vy = 0;
    obstacles.length = 0;
    stars.length = 0;
    gameOverDiv.style.display = 'none';
}

restartBtn.addEventListener('click', restart);

function update() {
    if (!gameRunning) return;

    // Update plane movement
    plane.vx = 0;
    plane.vy = 0;

    if (keys['ArrowUp']) {
        plane.vy = -plane.speed;
        plane.targetAngle = -0.2;
    }
    if (keys['ArrowDown']) {
        plane.vy = plane.speed;
        plane.targetAngle = 0.2;
    }
    if (keys['ArrowLeft']) {
        plane.vx = -plane.speed;
    }
    if (keys['ArrowRight']) {
        plane.vx = plane.speed;
    }

    if (!keys['ArrowUp'] && !keys['ArrowDown']) {
        plane.targetAngle = 0;
    }

    // Smooth angle transition
    plane.angle += (plane.targetAngle - plane.angle) * 0.1;

    plane.x += plane.vx;
    plane.y += plane.vy;

    // Boundary checking
    if (plane.x < 0) plane.x = 0;
    if (plane.x > canvas.width - plane.width) plane.x = canvas.width - plane.width;
    if (plane.y < 0) plane.y = 0;
    if (plane.y > canvas.height - plane.height) plane.y = canvas.height - plane.height;

    // Update clouds
    clouds.forEach(cloud => {
        cloud.x -= cloud.speed;
        if (cloud.x + cloud.size < 0) {
            cloud.x = canvas.width + cloud.size;
            cloud.y = Math.random() * canvas.height * 0.6;
        }
    });

    // Update obstacles
    obstacles.forEach((obs, index) => {
        obs.x -= obs.speed;

        if (obs.x + obs.width < 0) {
            obstacles.splice(index, 1);
            score += 10;
        }

        if (checkCollision(plane, obs)) {
            gameOver();
        }
    });

    // Update stars
    stars.forEach((star, index) => {
        star.x -= star.speed;
        star.rotation += 0.05;

        if (star.x + star.size < 0) {
            stars.splice(index, 1);
        }

        if (!star.collected && checkCollision(
            {x: plane.x, y: plane.y, width: plane.width, height: plane.height},
            {x: star.x - star.size, y: star.y - star.size, width: star.size * 2, height: star.size * 2}
        )) {
            star.collected = true;
            stars.splice(index, 1);
            score += 50;
        }
    });

    // Spawn new obstacles and stars
    frame++;
    if (frame % 90 === 0) {
        spawnObstacle();
    }
    if (frame % 120 === 0) {
        spawnStar();
    }

    // Update UI
    scoreValue.textContent = score;
    altitudeValue.textContent = Math.floor(canvas.height - plane.y);
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.5, '#E0F6FF');
    gradient.addColorStop(1, '#90EE90');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw clouds
    clouds.forEach(drawCloud);

    // Draw obstacles
    obstacles.forEach(drawObstacle);

    // Draw stars
    stars.forEach(drawStar);

    // Draw plane
    drawPlane();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Handle window resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Start game
gameLoop();