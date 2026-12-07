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
  speed: 0.05,
  hp: 100,
  isShooting: false,
  overheat: 0,
  upgradeLevels: {
    maxOverheat: 1,
    heatPerShot: 1,
    coolingSpeed: 1,
    fireRate: 1
  },
  maxOverheat: 100,
  heatPerShot: 4,
  coolingSpeed: 0.4,
  fireRate: 150,
  lastShot: 0,
  overheated: false,
  };
  
const ENEMY_TYPES = {
    scout: {
      name: 'SCOUT', 
      color: '#f06568', 
      hp: 100, 
      speed: 155, 
      radius: 14,
      fireInterval: 2.8, 
      bulletSpeed: 255, 
      bulletDamage: 7, 
      points: 90, 
      credits: 45,
      pattern: 'single', 
      turnRate: 3.2, 
      scale: 0.68
    },
    fighter: {
      name: 'FIGHTER', 
      color: '#db4655', 
      hp: 200, speed: 112, 
      radius: 18,
      fireInterval: 1.9, 
      bulletSpeed: 285, 
      bulletDamage: 9, 
      points: 145, 
      credits: 70,
      pattern: 'single', 
      turnRate: 2.5, 
      scale: 0.82
    },
    bomber: {
      name: 'BOMBER', 
      color: '#e18a43', 
      hp: 400, 
      speed: 72, 
      radius: 23,
      fireInterval: 2.3, 
      bulletSpeed: 230, 
      bulletDamage: 13, 
      points: 240, 
      credits: 115,
      pattern: 'spread', 
      turnRate: 1.6, 
      scale: 1.08
    },
    ace: {
      name: 'ACE', 
      color: '#bd78ee', 
      hp: 300, 
      speed: 145, 
      radius: 19,
      fireInterval: 1.35, 
      bulletSpeed: 340, 
      bulletDamage: 11, 
      points: 300, 
      credits: 140,
      pattern: 'double', 
      turnRate: 3.5, 
      scale: 0.92
    }
  };
// Schietsysteem
const bullets = [];

// Updaten van muis coördinaten
window.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = event.clientX - rect.left;
  mouse.y = event.clientY - rect.top;
});

// Linkermuisknop indrukken
canvas.addEventListener('mousedown', (event) => {
  if (event.button === 0) {
    jet.isShooting = true;
  }
});

// Linkermuisknop loslaten
window.addEventListener('mouseup', (event) => {
  if (event.button === 0) {
    jet.isShooting = false;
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
  if (!jet.isShooting || jet.overheated) return;
  if (now - jet.lastShot < jet.fireRate) return;

  bullets.push({
    x: jet.x + Math.cos(jet.angle) * 32,
    y: jet.y + Math.sin(jet.angle) * 32,
    angle: jet.angle,
    speed: 8,
    radius: 5
  });

  jet.overheat += jet.heatPerShot;

  if (jet.overheat >= jet.maxOverheat) {
    jet.overheat = jet.maxOverheat;
    jet.overheated = true;
  }

  jet.lastShot = now;
}
function upgrades() {
  const levels = jet.upgradeLevels;
  jet.maxOverheat = 100 * (1.05 ** (levels.maxOverheat - 1));
  jet.heatPerShot = 4 * (0.95 ** (levels.heatPerShot - 1));
  jet.coolingSpeed = 0.4 * (1.05 ** (levels.coolingSpeed - 1));
  jet.fireRate = 150 * (0.95 ** (levels.fireRate - 1));
}

function upgradeJet(upgrade) {
  if (!Object.hasOwn(jet.upgradeLevels, upgrade)) return false;

  const currentLevel = jet.upgradeLevels[upgrade];
  if (currentLevel >= 5) return false;

  jet.upgradeLevels[upgrade] = currentLevel + 1;
  upgrades();
  return true;
}

function updateOverheat() {
  if (!jet.isShooting || jet.overheated) {
    jet.overheat = Math.max(0, jet.overheat - jet.coolingSpeed);
  }

  if (jet.overheated && jet.overheat <= 30) {
    jet.overheated = false;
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
jetImage.src = './images/jet_design.png';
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

  ctx.fillStyle = jet.overheated ? 'red' : 'orange';
  ctx.fillRect(20, 20, 200 * (jet.overheat / jet.maxOverheat), 18);

  ctx.strokeStyle = 'white';
  ctx.strokeRect(20, 20, 200, 18);

  ctx.fillStyle = 'white';
  ctx.font = '14px Arial';
  ctx.fillText(
    jet.overheated ? 'OVERHEATED!' : 'OVERHEAT',
    20, 55
  );
}

function pauseGame() {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
    }
  });
  state = 'paused';
  
}

function resumeGame() {
  if (state !== 'paused') return;
  state = 'running';
  ui.mode.textContent = movementMode === 'mouseThrottle' ? 'MOUSE FOLLOW // THROTTLE CONTROL' : 'ARCADE FLIGHT // WASD CONTROL';
  hideOverlay();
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
