export function createInputController(canvas) {
  const keys = new Set();
  const justPressed = new Set();
  const mouse = {
    x: 640,
    y: 360,
    worldX: 1400,
    worldY: 1080,
    leftDown: false,
    leftClicked: false,
    rightClicked: false,
  };

  function onKeyDown(e) {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
      e.preventDefault();
    }
    if (!keys.has(code)) justPressed.add(code);
    keys.add(code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.clientWidth;
    mouse.y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.clientHeight;
  }

  function onMouseDown(e) {
    onMouseMove(e);
    if (e.button === 0) {
      mouse.leftDown = true;
      mouse.leftClicked = true;
    } else if (e.button === 2) {
      mouse.rightClicked = true;
    }
  }

  function onMouseUp(e) {
    if (e.button === 0) mouse.leftDown = false;
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function onBlur() {
    keys.clear();
    justPressed.clear();
    mouse.leftDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  function updateWorldMouse(camera, viewW, viewH) {
    mouse.worldX = camera.x + (mouse.x - viewW * 0.5) / camera.zoom;
    mouse.worldY = camera.y + (mouse.y - viewH * 0.5) / camera.zoom;
  }

  function endFrame() {
    justPressed.clear();
    mouse.leftClicked = false;
    mouse.rightClicked = false;
  }

  function isDown(code) {
    return keys.has(code);
  }

  function wasPressed(code) {
    return justPressed.has(code);
  }

  function getMoveVector() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    const mag = Math.hypot(x, y);
    return mag > 0 ? { x: x / mag, y: y / mag } : { x: 0, y: 0 };
  }

  return {
    mouse,
    isDown,
    wasPressed,
    getMoveVector,
    updateWorldMouse,
    endFrame,
  };
}
