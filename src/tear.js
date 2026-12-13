// Бумажное небо. Небольшая программа для видеокарты (шейдер WebGL) рисует лист с облаками,
// который рвётся там, где провели пальцем или мышью. Дыры заживают за три секунды.
// Главный разрыв повторяет берега озера Балхаш: lake.png хранит для каждой точки расстояние до берега.
// Под листом лежит портрет Шокана Уалиханова на старой карте, а в режиме split ночное небо.
import { calm } from './ui.js';

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 res,ptr,tex;uniform float up,t,open,split,zoom;uniform vec3 tears[18];uniform sampler2D sky,under,lake;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){p+=50.;vec2 i=floor(p),f=clamp(p-i,0.,1.);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15;}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
vec2 cover(vec2 p,float asp,float z){vec2 s=asp>tex.x?vec2(asp,asp/tex.x):vec2(tex.x,1.);return p*z/s+.5;}
float shore(vec2 p){return (texture2D(lake,vec2((p.x/1.72+.7)/1.4,1.-(.433-p.y/1.72)/.864)).r-.502)*.685;}
void main(){
  float asp=res.x/res.y;vec2 q=(gl_FragCoord.xy/res-.5)*vec2(asp,1.);vec2 p=(q-vec2(0.,up))*zoom;float px=zoom/res.y;
  float d=split>-5.?p.x-split-p.y*.16+(fbm(p*2.3+4.)-.5)*.5:shore(p)+mix(-.15,.05,open)+(fbm(p*5.+1.7)-.5)*.05-(open<.001?1.:0.);
  for(int i=0;i<18;i++){if(tears[i].z>0.)d=smax(d,tears[i].z-length(p-tears[i].xy),.045);}
  if(d>-.2&&d<.2)d+=(noise(p*13.)-.5)*.05+(noise(p*42.)-.5)*.022+(noise(p*120.)-.5)*.006;
  vec2 flow=vec2(noise(p*2.+t*.03),noise(p*2.+9.-t*.03))-.5;
  vec3 c=texture2D(sky,cover(q,asp,.93)+vec2(sin(t*.052)*.012,.012)+flow*.006+ptr*.006).rgb;
  float w=mix(.007,.023,noise(p*9.+2.)),e=-d;
  c*=1.-.13*smoothstep(w+.05,w,e);c+=.1*smoothstep(.004,0.,abs(e-w-.003));
  vec2 uu=split>-5.?cover(q,asp,.95)-ptr*.016:p/vec2(2.5,1.1)+.5-ptr*.014;uu=abs(mod(uu+1.,2.)-1.);
  vec3 u=texture2D(under,uu).rgb;
  vec3 core=vec3(.984,.98,.965)*(1.-.07*noise(p*vec2(260.,90.)))*mix(.9,1.,smoothstep(0.,.006,e));
  c=mix(c,core,smoothstep(w+px,w-px,e));
  c=mix(c,u*mix(.66,1.,smoothstep(0.,.04,d)),smoothstep(-px,px,d));
  c+=(hash(gl_FragCoord.xy+fract(t)*60.)-.5)*.018;
  gl_FragColor=vec4(c,1.);
}`;

const LIFE = 2.8, BIG = 4.2, STEP = .055;
const ease = (x) => 1 - (1 - x) ** 4;
const smooth = (x) => x * x * (3 - 2 * x);

const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// up — насколько поднять озеро над серединой (доля высоты), зависит от пропорций экрана.
// open — насколько раскрыт разрыв в центре (0…1). split — вместо дыры рвём лист пополам: слева день, справа ночь.
export function tear(host, { open = 1, split = false, up = () => 0, delay = .35, onmove } = {}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const still = calm();
  let target = open, shown = still ? open : 0, alive = true, gl, loc, raf = 0, seen = true, last = 0, began = 0, from = 0;
  let scale = Math.min(devicePixelRatio || 1, 1.5), slow = 0, frames = 0, wake = 0;
  const marks = [], ptr = [0, 0], soft = [0, 0];
  let live = null, prev = null;
  const giveUp = () => { alive = false; cancelAnimationFrame(raf); canvas.remove(); host.classList.add('still'); };

  async function begin() {
    const small = innerWidth * Math.min(devicePixelRatio || 1, 2) < 1000 || navigator.connection?.saveData;
    const end = small ? '-s.webp' : '.webp';
    const list = split ? [`sky${end}`, `night${end}`] : [`sky${end}`, `under${end}`, 'lake.png'];
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return giveUp();
    const pics = await Promise.all(list.map((n) => picture(`assets/${n}`)));
    if (!alive) return;
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return giveUp();
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    loc = (n) => gl.getUniformLocation(prog, n);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    pics.forEach((pic, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    });
    gl.uniform1i(loc('sky'), 0); gl.uniform1i(loc('under'), 1); gl.uniform1i(loc('lake'), split ? 1 : 2);
    gl.uniform2f(loc('tex'), pics[0].width / pics[0].height, 1);
    loc = Object.fromEntries(['res', 'ptr', 'up', 't', 'open', 'split', 'zoom', 'tears'].map((n) => [n, loc(n)]));
    began = performance.now() / 1000 + (still ? 0 : delay);
    host.classList.add('ready');
    still ? draw(performance.now()) : tick(performance.now());
  }

  // На узком экране отодвигаем картину, чтобы разрыв поместился по ширине.
  const zoomOf = () => Math.max(1, (split ? .74 : 1.98) / (canvas.clientWidth / canvas.clientHeight || 1));

  function draw(ms) {
    const now = ms / 1000;
    const W = Math.round(canvas.clientWidth * scale), H = Math.round(canvas.clientHeight * scale);
    if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    if (!still) {
      const k = Math.min(1, Math.max(0, (now - began) / 1.5));
      shown = from + (target - from) * (ease(k) + Math.sin(k * Math.PI) * .03);
    }
    soft[0] += (ptr[0] - soft[0]) * .07; soft[1] += (ptr[1] - soft[1]) * .07;
    const data = new Float32Array(54);
    let n = 0;
    if (live) { data.set([live[0], live[1], .075], 0); n = 1; }
    for (let i = marks.length - 1; i >= 0; i--) {
      const m = marks[i], a = (now - m.at) / m.life;
      if (a >= 1) { marks.splice(i, 1); continue; }
      if (n < 18) { data.set([m.x, m.y, m.r * (a < .07 ? smooth(a / .07) : 1 - smooth((a - .07) / .93))], n * 3); n++; }
    }
    gl.uniform2f(loc.res, W, H); gl.uniform2f(loc.ptr, soft[0], soft[1]); gl.uniform1f(loc.t, now % 1000);
    gl.uniform1f(loc.open, split ? 0 : Math.max(0, shown));
    gl.uniform1f(loc.split, split ? .12 + (1 - shown) * 1.6 : -9);
    gl.uniform1f(loc.zoom, zoomOf()); gl.uniform1f(loc.up, up(W / H)); gl.uniform3fv(loc.tears, data);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Бережём слабые телефоны: в покое рисуем редко, при тормозах снижаем чёткость, а если не помогло, оставляем картинку.
  function tick(ms) {
    if (!alive || !seen) return;
    raf = requestAnimationFrame(tick);
    const now = ms / 1000;
    const busy = now - began < 1.8 || live || marks.length || now < wake;
    if (!busy && ms - last < 66) return;
    if (busy && last && ms - last < 1000) {
      frames++; slow += ms - last;
      if (frames === 24) {
        const avg = slow / frames; frames = 0; slow = 0;
        if (avg > 34 && scale > .5) scale = Math.max(.5, scale * .7);
        else if (avg > 110) { if (!marks.length && !live) return freeze(); }
      }
    }
    last = ms; draw(ms);
  }
  let frozen = false;
  function freeze() { frozen = true; cancelAnimationFrame(raf); shown = target; draw(performance.now()); }

  const point = (e) => {
    const r = canvas.getBoundingClientRect(), z = zoomOf();
    ptr[0] = (e.clientX - r.left) / r.width - .5; ptr[1] = .5 - (e.clientY - r.top) / r.height;
    return [ptr[0] * (r.width / r.height) * z, (ptr[1] - up(r.width / r.height)) * z];
  };
  const add = (x, y, r, life) => { if (marks.length < 17) marks.push({ x, y, r, life, at: performance.now() / 1000 }); };
  function move(e) {
    if (still || frozen || !gl) return;
    const [x, y] = point(e);
    live = [x, y];
    if (!prev || Math.hypot(x - prev[0], y - prev[1]) > STEP) { add(x, y, .085 + Math.random() * .03, split ? 3.6 : LIFE); prev = [x, y]; }
    onmove?.();
  }
  const leave = () => { live = null; prev = null; wake = performance.now() / 1000 + 1; };
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerdown', (e) => { if (still || frozen || !gl) return; const [x, y] = point(e); add(x, y, .17, BIG); onmove?.(); });
  for (const n of ['pointerleave', 'pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (n === 'pointerleave' || e.pointerType !== 'mouse') leave(); });
  canvas.addEventListener('webglcontextlost', giveUp);

  const eye = new IntersectionObserver(([e]) => {
    if (!canvas.isConnected) { eye.disconnect(); alive = false; gl?.getExtension('WEBGL_lose_context')?.loseContext(); return; } // экран закрыли: отдаём память
    seen = e.isIntersecting; last = 0;
    if (seen && gl && host.classList.contains('ready') && !still && !frozen) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  });
  eye.observe(canvas);
  if (still) new ResizeObserver(() => host.classList.contains('ready') && draw(performance.now())).observe(canvas);
  begin().catch(giveUp);

  return { set(v) { from = still ? v : shown; target = v; began = performance.now() / 1000; if ((still || frozen) && host.classList.contains('ready')) { shown = v; draw(performance.now()); } } };
}
