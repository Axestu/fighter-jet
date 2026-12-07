const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// formaat van de canvas
canvas.width = window.innerWidth; 
canvas.height = window.innerHeight;

// positie van muis
const mouse = {
  x: canvas.width / 2,
  y: canvas.height / 2
};

// Updaten met goede dimenties en laden van de jet
const jet = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  width: 64,  // afhankelijk van gamescale
  height: 64,
  angle: 0,
  speed: 0.05
};

// Schietsysteem
const bullets = [];

let isShooting = false;
let overheat = 0;
let maxOverheat_level = 1;
let heatPerShot_level = 1;
let coolingSpeed_level = 1;
let fireRate_level = 1;
let maxOverheat = 100 * maxOverheat_level;
let heatPerShot = 4 * heatPerShot_level;
let coolingSpeed = 0.4 * coolingSpeed_level;
let fireRate = 150 * fireRate_level;
let lastShot = 0;
let overheated = false;
let upgrade_maxOverheat_uitgevoerd = false;
let upgrade_heatPerShot_uitgevoerd = false;
let upgrade_coolingSpeed_uitgevoerd = false;
let upgrade_fireRate_uitgevoerd = false;

// Updaten van muis coördinaten
window.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = event.clientX - rect.left;
  mouse.y = event.clientY - rect.top;
});

// Linkermuisknop indrukken
canvas.addEventListener('mousedown', (event) => {
  if (event.button === 0) {
    isShooting = true;
  }
});

// Linkermuisknop loslaten
window.addEventListener('mouseup', (event) => {
  if (event.button === 0) {
    isShooting = false;
  }
});

// canvas full-screen houden bij resizen
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

function update() {
  // afstand van muis tot jet
  const dx = mouse.x - jet.x;
  const dy = mouse.y - jet.y;

  // Jet naar muis richten
  if (Math.hypot(dx, dy) > 1) {
    jet.angle = Math.atan2(dy, dx);
  }

  // voor het maken van een mooie bocht
  jet.x += dx * jet.speed;
  jet.y += dy * jet.speed;
  
}

function shoot() {
  const now = Date.now();
// Stop als je niet schiet OF als je wapen oververhit is
  if (!isShooting || overheated) return;
  if (now - lastShot < fireRate) return;

  bullets.push({
    x: jet.x + Math.cos(jet.angle) * 32,
    y: jet.y + Math.sin(jet.angle) * 32,
    angle: jet.angle,
    speed: 8,
    radius: 5
  });

  overheat += heatPerShot;

  if (overheat >= maxOverheat) {
    overheat = maxOverheat;
    overheated = true;
  }

  lastShot = now;
}
function upgrades() {
  let upgrade_maxOverheat = 0; // Aantal upgrades
  if (upgrade_maxOverheat_uitgevoerd === true) {
    maxOverheat_level = 1 * (1.05**upgrade_maxOverheat);
    upgrade_maxOverheat = upgrade_maxOverheat + 1;
  }
  let upgrade_heatPerShot = 0; // Aantal upgrades
  if (upgrade_heatPerShot_uitgevoerd === true) {
    heatPerShot_level = 1 * (0.95**upgrade_heatPerShot);
    upgrade_heatPerShot = upgrade_heatPerShot + 1;
  }
  let upgrade_coolingSpeed = 0; // Aantal upgrades
  if (upgrade_coolingSpeed_uitgevoerd === true) {
    coolingSpeed_level = 1 * (1.05**upgrade_coolingSpeed);
    upgrade_coolingSpeed = upgrade_coolingSpeed + 1;
  }
  let upgrade_fireRate = 0; // Aantal upgrades
  if (upgrade_fireRate_uitgevoerd === true) {
    fireRate_level = 1 * (1.05**upgrade_fireRate);
    upgrade_fireRate = upgrade_fireRate + 1;
  }
}
function updateOverheat() {
  if (!isShooting || overheated) {
    overheat = Math.max(0, overheat - coolingSpeed);
  }

  if (overheated && overheat <= 30) {
    overheated = false;
  }
}

function updateBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];

    b.x += Math.cos(b.angle) * b.speed;
    b.y += Math.sin(b.angle) * b.speed;

    if (
      b.x < 0 || b.x > canvas.width ||
      b.y < 0 || b.y > canvas.height
    ) {
      bullets.splice(i, 1);
    }
  }
}

function drawBullets() {
  bullets.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#f74a00';
    ctx.fill();
  });
}
// laden van Jet foto
const jetImage = new Image();
jetImage.src = './images/3-jet_designs_met_angle.png';
let imageLoaded = false;

jetImage.onload = () => {
    imageLoaded = true;
    console.log("Vliegtuig geladen!");
};

jetImage.onerror = () => {
    console.error("Vliegtuig kon niet worden geladen:", jetImage.src);
};


function drawJet() {
  // Als jet niet laat stopt de game
  if (!imageLoaded) return;

  ctx.save();
  
  // Jet als center en draaien naar de muis
  ctx.translate(jet.x, jet.y);
  ctx.rotate(jet.angle);

  // Center van de jet (0, 0)
  ctx.drawImage(
    jetImage,
    -jet.width / 2,
    -jet.height / 2,
    jet.width,
    jet.height
  );

  ctx.restore();
}

function drawOverheat() {
  ctx.fillStyle = 'gray';
  ctx.fillRect(20, 20, 200, 18);

  ctx.fillStyle = overheated ? 'red' : 'orange';
  ctx.fillRect(20, 20, 200 * (overheat / 100), 18);

  ctx.strokeStyle = 'white';
  ctx.strokeRect(20, 20, 200, 18);

  ctx.fillStyle = 'white';
  ctx.font = '14px Arial';
  ctx.fillText(
    overheated ? 'OVERHEATED!' : 'OVERHEAT',
    20, 55
  );
}


function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  update();

  shoot();
  updateOverheat();
  updateBullets();

  drawBullets();
  drawJet();
  drawOverheat();

  requestAnimationFrame(gameLoop);
}
// Start de game
gameLoop();
