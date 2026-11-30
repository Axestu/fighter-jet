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
  speed: 0.1
};

// Updaten van muis coördinaten
window.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = event.clientX - rect.left;
  mouse.y = event.clientY - rect.top;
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

// laden van Jet foto
const jetImage = new Image();
jetImage.src = '/images/3-jet_designs_met_angle.png'; // image in map images
let imageLoaded = false;

jetImage.onload = () => {
  imageLoaded = true;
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


function gameLoop() {
  // vorige frame verwijderen
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  update();
  drawJet();

  // Loop op refresh rate van de monitor
  requestAnimationFrame(gameLoop);
}

// Start de game
gameLoop();
