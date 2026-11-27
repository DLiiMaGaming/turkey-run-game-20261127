// Gobble Dash — keyboard and mouse input.
// One clear job: turn raw events into a small set of named actions the
// game loop reads once per frame. No game logic lives here.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set(); // edge-triggered: true only on the frame a key goes down
    this.mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
    this._onKeyDown = (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
    };
    this._onKeyUp = (event) => this.keys.delete(event.code);
    this._onMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    };
    this._onMouseDown = (event) => {
      this._onMouseMove(event);
      this.mouse.clicked = true;
      this.mouse.clickX = this.mouse.x;
      this.mouse.clickY = this.mouse.y;
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
  }

  // Called once per frame after the game has read the actions.
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }

  jumpPressed() {
    return this.pressed.has('Space') || this.pressed.has('ArrowUp') || this.pressed.has('KeyW');
  }

  duckHeld() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  sprintHeld() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  confirmPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }

  restartPressed() {
    return this.pressed.has('KeyR');
  }

  pausePressed() {
    return this.pressed.has('KeyP') || this.pressed.has('Escape');
  }

  mutePressed() {
    return this.pressed.has('KeyM');
  }

  // True when the player clicked inside the given rectangle this frame.
  clickedIn(rect) {
    if (!this.mouse.clicked) return false;
    return (
      this.mouse.clickX >= rect.x &&
      this.mouse.clickX <= rect.x + rect.w &&
      this.mouse.clickY >= rect.y &&
      this.mouse.clickY <= rect.y + rect.h
    );
  }
}
