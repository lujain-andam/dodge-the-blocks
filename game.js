// Dodge the Blocks - native WebGL, no game engine.
const canvas = document.getElementById('game');
const gl = canvas.getContext('webgl');
const W = canvas.width, H = canvas.height;
const ui = Object.fromEntries(['score','best','level','overlay','message','description','start'].map(id => [id, document.getElementById(id)]));

function initialize() {
  if (!gl) throw new Error('WebGL is unavailable. Enable hardware acceleration or try another browser.');
  // Convert pixel coordinates to WebGL clip space (-1 to +1).
  const vertexSource = `
    attribute vec2 a_position;
    uniform vec2 u_resolution;
    void main() {
      vec2 clip = a_position / u_resolution * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }`;
  const fragmentSource = `
    precision mediump float;
    uniform vec4 u_color;
    void main() { gl_FragColor = u_color; }
  `;
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.viewport(0, 0, W, H);
  const position = gl.getAttribLocation(program, 'a_position');
  const color = gl.getUniformLocation(program, 'u_color');
  gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), W, H);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  // Draw every rectangle as two triangles using the GPU.
  function rectangle(x, y, w, h, rgba) {
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      x,y, x+w,y, x,y+h, x,y+h, x+w,y, x+w,y+h
    ]), gl.DYNAMIC_DRAW);
    gl.uniform4fv(color, rgba);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  let best = 0;
  try { best = Number(localStorage.getItem('dodgeBest')) || 0; } catch {}
  const keys = new Set();
  let player = { x: W/2-20, y:H-55, w:40, h:24 };
  let obstacles = [], score = 0, elapsed = 0, level = 1, spawnTimer = 0;
  let running = false, previous = 0;
  const pad = (n, width=4) => String(n).padStart(width, '0');
  ui.best.textContent = pad(best);

  function render() {
    gl.clearColor(.052,.085,.137,1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (let x=0; x<W; x+=40) rectangle(x,0,1,H,[.085,.13,.2,1]);
    for (let y=0; y<H; y+=40) rectangle(0,y,W,1,[.085,.13,.2,1]);
    rectangle(0,H-15,W,2,[.15,.25,.32,1]);
    for (const o of obstacles) {
      rectangle(o.x,o.y,o.w,o.h,[.83,.22,.36,1]);
      rectangle(o.x,o.y,o.w,4,[1,.48,.54,1]);
    }
    rectangle(player.x-3,player.y-3,player.w+6,player.h+6,[.08,.29,.36,1]);
    rectangle(player.x,player.y,player.w,player.h,[.24,.89,.93,1]);
    rectangle(player.x+5,player.y+4,player.w-10,4,[.75,1,1,1]);
  }
  // Axis-aligned bounding-box collision detection.
  function collides(a,b) {
    return a.x < b.x+b.w && a.x+a.w > b.x &&
           a.y < b.y+b.h && a.y+a.h > b.y;
  }
  function endGame() {
    running = false;
    keys.clear();
    if (score > best) {
      best = score;
      try { localStorage.setItem('dodgeBest', String(best)); } catch {}
    }
    ui.best.textContent = pad(best);
    ui.message.textContent = 'Game over!';
    ui.description.textContent = 'Score: '+score+' · You reached level '+level+'. Ready to try again?';
    ui.start.textContent = 'Play again →';
    ui.overlay.hidden = false;
  }
  function update(dt) {
    const direction = Number(keys.has('right')) - Number(keys.has('left'));
    player.x = Math.max(0, Math.min(W-player.w, player.x+direction*320*dt));
    elapsed += dt;
    score = Math.floor(elapsed*10);
    level = 1+Math.floor(elapsed/12);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      const size = 26+Math.random()*28;
      obstacles.push({x:Math.random()*(W-size), y:-size, w:size, h:size,
        speed:Math.min(380,130+level*23+Math.random()*65)});
      spawnTimer = Math.max(.30, .88-(level-1)*.07);
    }
    for (const o of obstacles) o.y += o.speed*dt;
    obstacles = obstacles.filter(o => o.y < H);
    ui.score.textContent = pad(score);
    ui.level.textContent = pad(level,2);
    if (obstacles.some(o => collides(player,o))) endGame();
  }
  function loop(now) {
    const dt = Math.min((now-previous)/1000, .05);
    previous = now;
    if (running) update(dt);
    render();
    requestAnimationFrame(loop);
  }
  function start() {
    player.x = W/2-player.w/2;
    obstacles = [];
    keys.clear();
    elapsed = score = 0;
    level = 1;
    spawnTimer = .5;
    ui.score.textContent = '0000';
    ui.level.textContent = '01';
    ui.overlay.hidden = true;
    running = true;
    ui.start.blur();
  }
  const mapping = {ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',A:'left',D:'right'};
  window.addEventListener('keydown', e => {
    if (mapping[e.key]) { e.preventDefault(); keys.add(mapping[e.key]); }
  });
  window.addEventListener('keyup', e => { if(mapping[e.key]) keys.delete(mapping[e.key]); });
  window.addEventListener('blur', () => keys.clear());
  for (const direction of ['left','right']) {
    const button = document.getElementById(direction);
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); button.setPointerCapture(e.pointerId); keys.add(direction);
    });
    for (const event of ['pointerup','pointercancel','lostpointercapture']) {
      button.addEventListener(event, () => keys.delete(direction));
    }
  }
  ui.start.addEventListener('click', start);
  requestAnimationFrame(now => { previous = now; loop(now); });
}
try { initialize(); } catch (error) {
  ui.message.textContent = 'Unable to start';
  ui.description.textContent = error.message;
  ui.start.disabled = true;
  console.error(error);
}
