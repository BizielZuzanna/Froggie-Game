const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gravity = 0.5;
const groundHeight = 60;

// łączenie gry z obrazkami w folderze

const playerImage = new Image();
playerImage.src = 'player.png';

const groundTile = new Image();
groundTile.src = 'ground_tile.png';

const flagImage = new Image();
flagImage.src = 'flag.png'; 

const spikeImage = new Image();
spikeImage.src = 'spikes.png';

const player = { // kod pod gracza (wysokość, szerokość, skok i szybkość)
  x: 100,
  y: 100,
  width: 32,
  height: 32,
  velocityX: 0,
  velocityY: 0,
  speed: 5,
  jumpForce: 12,
  onGround: false
};

const keys = {
  right: false,
  left: false,
  up: false
};

//Poruszanie się gracza

document.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowRight') keys.right = true;
  if (e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'Space') keys.up = true;
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowRight') keys.right = false;
  if (e.code === 'ArrowLeft') keys.left = false;
  if (e.code === 'Space') keys.up = false;
});

let currentLevel = 1;
let platforms = [];
let flag = null;
let lava = null;
let restartButton = null;

//tutaj zmieniam gdzie się znajdują platformy i gracze oraz inne elementy w danym levelu

function loadLevel(level) {
  player.x = 100;
  player.y = 100;
  player.velocityX = 0;
  player.velocityY = 0;

  restartButton = null;

  if (level === 1) { // LEVEL 1
    platforms = [
      { x: 200, y: 400, width: 200, height: 32 },
      { x: 500, y: 300, width: 200, height: 32 }
    ];
    flag = { x: 600, y: 268, width: 32, height: 32 };
    lava = null;
  } else if (level === 2) { // LEVEL 2
    platforms = [
      { x: 200, y: 350, width: 150, height: 32 },
      { x: 560, y: 300, width: 150, height: 32 }
    ];
    flag = { x: 670, y: 268, width: 32, height: 32 };
    lava = { x: 250, y: canvas.height - groundHeight - 30, width: 500, height: 30 };
  } else if (level === 3) { //LEVEL 3
    platforms = [
      { x: 100, y: 300, width: 150, height: 32 },
      { x: 700, y: 300, width: 150, height: 32 },
      { x: 400, y: 350, width: 150, height: 32 }
    ];
    flag = { x: 800, y: 268, width: 32, height: 32 };
    lava = { x: 0, y: canvas.height - groundHeight - 30, width: 1000, height: 30 };
  } else { //MIEJSCE NA DODANIE NOWYCH LEVELI
    platforms = [];
    flag = null;
    lava = null;
    restartButton = { x: 350, y: 300, width: 100, height: 40 };
  }
}

function update() {
  if (keys.right) player.velocityX = player.speed;
  else if (keys.left) player.velocityX = -player.speed;
  else player.velocityX = 0;

  if (keys.up && player.onGround) {
    player.velocityY = -player.jumpForce;
    player.onGround = false;
  }

  player.velocityY += gravity;
  player.x += player.velocityX;
  player.y += player.velocityY;

  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width)
    player.x = canvas.width - player.width;

  const groundY = canvas.height - groundHeight;
  if (player.y + player.height >= groundY) {
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.onGround = true;
  } else {
    player.onGround = false;
  }

  platforms.forEach(platform => {
    const nextY = player.y + player.velocityY;
    const nextBottom = nextY + player.height;

    if (
      player.velocityY >= 0 &&
      player.y + player.height <= platform.y + 5 &&
      nextBottom >= platform.y &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width
    ) {
      player.y = platform.y - player.height;
      player.velocityY = 0;
      player.onGround = true;
    }

    if (
      player.velocityY < 0 &&
      player.y >= platform.y + platform.height &&
      nextY <= platform.y + platform.height &&
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width
    ) {
      player.velocityY = 0;
      player.y = platform.y + platform.height;
    }
  });

//reset levelu po skoku gracza w lawę/ kolce

  if (lava) {
    if (
      player.x + player.width > lava.x &&
      player.x < lava.x + lava.width &&
      player.y + player.height > lava.y
    ) {
      loadLevel(currentLevel);
    }
  }

// załadowanie nowego levelu po tym jak gracz zdobędzie flagę

  if (
    flag &&
    player.x + player.width > flag.x &&
    player.x < flag.x + flag.width &&
    player.y + player.height > flag.y &&
    player.y < flag.y + flag.height
  ) {
    currentLevel++;
    loadLevel(currentLevel);
  }

  // Kolizja przysiku do resetu
  if (
    restartButton &&
    player.x + player.width > restartButton.x &&
    player.x < restartButton.x + restartButton.width &&
    player.y + player.height > restartButton.y &&
    player.y < restartButton.y + restartButton.height
  ) {
    currentLevel = 1;
    loadLevel(currentLevel);
  }

  draw();
  requestAnimationFrame(update);
}

// generacja całej gry przez funkcjie draw()

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (currentLevel <= 3) {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`Level ${currentLevel}`, 10, 30);
  }

  const groundY = canvas.height - groundHeight;
  for (let i = 0; i < canvas.width; i += 32) {
    ctx.drawImage(groundTile, i, groundY, 32, groundHeight);
  }

  platforms.forEach(platform => {
    for (let i = 0; i < platform.width; i += 32) {
      ctx.drawImage(groundTile, platform.x + i, platform.y, 32, platform.height);
    }
  });

  if (lava) {
    for (let i = 0; i < lava.width; i += 32) {
      ctx.drawImage(spikeImage, lava.x + i, lava.y, 32, lava.height);
    }
  }

  if (flag) {
    ctx.drawImage(flagImage, flag.x, flag.y, flag.width, flag.height);
  }

  if (player.velocityX < 0) {
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(playerImage, -player.x - player.width, player.y, player.width, player.height);
    ctx.restore();
  } else {
    ctx.drawImage(playerImage, player.x, player.y, player.width, player.height);
  }

// ostatni level aktualnie służący do resetowanie gry

  if (currentLevel > 3) {
    ctx.fillStyle = 'green';
    ctx.font = '40px Arial';
    ctx.fillText("You completed all levels! 🎉", 200, 200);

    // Przycisk na końcu
    ctx.fillStyle = '#007BFF';
    ctx.fillRect(restartButton.x, restartButton.y, restartButton.width, restartButton.height);

    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText("Restart", restartButton.x + 10, restartButton.y + 25);
  }
}

loadLevel(1);
update();
