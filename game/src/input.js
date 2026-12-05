// input.js — keyboard and mouse: the pilot's hands on the ship.
// One job: turn keys and clicks into intents the game loop can read.

export function createInput() {
  return {
    left: false,
    right: false,
    thrust: false,
    reverse: false,
    scanPressed: false,
    scanQueued: false,
    mouseX: 0,
    mouseY: 0,
    mouseClicked: false,
    anyKeyPressed: false,
    restartPressed: false,
  };
}

const KEY_BINDINGS = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'thrust',
  KeyW: 'thrust',
  ArrowDown: 'reverse',
  KeyS: 'reverse',
};

export function attachInput(input, canvas, onScan, onRestart) {
  const down = (event) => {
    const field = KEY_BINDINGS[event.code];
    if (field) {
      input[field] = true;
      input.anyKeyPressed = true;
      event.preventDefault();
    }
    if (event.code === 'KeyE' || event.code === 'Space') {
      if (!event.repeat) {
        input.scanQueued = true;
        onScan();
      }
      event.preventDefault();
    }
    if (event.code === 'KeyR') {
      input.restartPressed = true;
      onRestart();
    }
  };
  const up = (event) => {
    const field = KEY_BINDINGS[event.code];
    if (field) input[field] = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    input.mouseClicked = true;
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    onScan();
  });
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// The mouse steers too: hold the left button and the ship turns toward the
// cursor, so a mouse-only pilot can fly. Keyboard stays the precise way.
export function steerTowardMouse(ship, input, dt) {
  const dx = input.mouseX - ship.x;
  const dy = input.mouseY - ship.y;
  if (Math.hypot(dx, dy) < 4) return;
  const target = Math.atan2(dy, dx);
  let diff = target - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const turn = Math.max(-3.4 * dt, Math.min(3.4 * dt, diff));
  ship.angle += turn;
}

// A click anywhere pings a scan, same as pressing E. The scan key and the
// click share one queue so the loop never fires the same scan twice.
export function consumeScanQueue(input) {
  const queued = input.scanQueued;
  input.scanQueued = false;
  return queued;
}
