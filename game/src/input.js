// Keyboard and mouse state for piloting the survey ship.
export function makeInput(canvas) {
  const keys = new Set();
  const state = { keys, mouseX: 0, mouseY: 0, mouseDown: false };
  window.addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    state.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    state.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener("mousedown", () => { state.mouseDown = true; });
  window.addEventListener("mouseup", () => { state.mouseDown = false; });
  return state;
}

export function thrustHeld(input) {
  return input.keys.has("KeyW") || input.keys.has("ArrowUp") || input.mouseDown;
}

export function turnHeld(input) {
  let turn = 0;
  if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) turn -= 1;
  if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) turn += 1;
  return turn;
}

export function scanPressed(input) {
  return input.keys.has("KeyE") || input.keys.has("Space");
}
