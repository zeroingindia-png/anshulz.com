// Anshul Kumar. A ring of light made of his own photographs. Scroll, and you go through it, into the next one.
(() => {
const D = document, root = D.documentElement, $ = (q) => D.querySelector(q), $$ = (q) => [...D.querySelectorAll(q)];
const OUT = root.dataset.way === 'out', B = root.dataset.root || (OUT ? '../' : ''), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const stops = $$('.stop'), N = stops.length, cv = $('canvas'), me = $('#me'), nav = $$('#go a');
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (q) => (q = clamp(q), q * q * q * (q * (q * 6 - 15) + 10)), rnd = ((s) => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296)(77);
const GAP = 7.5, NEAR = 3, KEY = stops.map((s) => s.dataset.k), HUE = { me: [1, .82, .58], zeroing: [1, .56, .4], boot: [1, .78, .4], details: [1, .45, .38], society: [.62, .74, 1], indso: [.74, .92, .64], built: [.95, .7, .55], sun: [1, .72, .42] };

// ---------- the words: one stop at a time, moved by an ordinary scroll ----------
let H = innerHeight, W = innerWidth, cur = 0, last = -1;
const want = () => clamp(scrollY / H, 0, N - 1), gate = (i) => OUT ? N - 1 - i : i;       // on the way out the last stop is the face
function words(u) {
  stops.forEach((s, i) => { const o = clamp(1.6 - Math.abs(u - i) * 4.4); if (s.o !== o) { s.o = o; s.style.opacity = o; s.style.visibility = o ? 'visible' : 'hidden'; s.style.transform = calm ? '' : `translateY(${((i - u) * 46).toFixed(1)}px)`; } });
  const n = Math.round(u); if (n !== last) { last = n; nav.forEach((a) => a.getAttribute('href') === '#' + stops[n].id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const c = $('#go [aria-current]'), g = $('#go'); if (c && g.scrollWidth > g.clientWidth) g.scrollTo({ left: c.offsetLeft - g.clientWidth / 2 + c.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); root.classList.toggle('in', n > 0); }
}
let gl1 = 0, held = 0, rest = 0, was = 0; // our own glide: starts slowly, ends slowly, and stops the moment a hand takes over
const jump = (i, soft = true) => { cancelAnimationFrame(gl1); if (calm || !soft) return scrollTo({ top: i * H + 1, behavior: 'auto' }); const a = scrollY, b = i * H + 1, ms = Math.min(2200, 900 + Math.abs(b - a) / H * 260), t0 = performance.now(); const go = (n) => { const p = clamp((n - t0) / ms), e = p < .5 ? 4 * p * p * p : 1 - (2 - 2 * p) ** 3 / 2; scrollTo({ top: a + (b - a) * e, behavior: 'auto' }); if (p < 1) gl1 = requestAnimationFrame(go); else gl1 = 0; }; gl1 = requestAnimationFrame(go); };
D.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const i = stops.findIndex((s) => '#' + s.id === a.getAttribute('href')); if (i < 0) return; e.preventDefault(); history.replaceState(null, '', i ? a.getAttribute('href') : location.pathname); jump(i); });
stops.forEach((s, i) => s.addEventListener('focusin', () => { if (Math.abs(want() - i) > .4) jump(i, false); }));

// ---------- the ring ----------
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
if (!gl) { root.classList.add('flat'); return; }                        // no graphics: the page reads as an ordinary page, pictures included
root.classList.add('gl');
const tall = () => W < 820, DPR = () => Math.min(devicePixelRatio || 1, tall() ? 1.6 : 1.75) * scale; let scale = 1;
let cx, cy, R, F, T = 0, ptr = [9, 9], lens = 0, tilt = [0, 0], face, inst, ring = [], ready = 0, t0 = 0, drawn = 0;
function fit() {
  H = innerHeight; W = innerWidth; const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d);
  const small = tall(); R = small ? Math.min(W * .37, H * .225) : Math.min(H * .345, W * .235); cx = small ? W * .5 : W * .67; cy = small ? H * .315 : H * .465; F = R * NEAR;
  root.style.setProperty('--R', R + 'px'); root.style.setProperty('--cx', cx + 'px'); root.style.setProperty('--cy', cy + 'px');
}
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
const COM = `uniform vec2 S,C;uniform float F,E,T;uniform vec2 K;
vec3 lean(vec3 p){float a=K.x,b=K.y;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;return p;}
vec2 put(vec2 px){return vec2((C.x+px.x)/S.x*2.-1.,1.-(C.y-px.y)/S.y*2.);}`;
// one light: a photograph, tiny. a: angle, radius, depth, size. b: which photograph, seed
const LV = `in vec2 q;in vec4 a;in vec2 b;out vec2 uv,lc;out float k,big;flat out vec3 col;uniform vec2 P;uniform float L,I,V,Q;uniform vec3 G;` + COM + `
void main(){float s=b.y,an=a.x+T*(.028+.05*s)+(1.-I)*(3.+s*3.);float r=a.y+(1.-I)*(1.4+s*2.6);vec3 p=lean(vec3(cos(an)*r,sin(an)*r,a.z));float z=E-p.z;vec2 c=p.xy*F/z;
float d=length(vec2(C.x+c.x,C.y-c.y)-P)/(F/3.);float l=exp(-d*d*26.)*L;float sz=a.w*F/z*(1.+l*min(3.4,.17/a.w));float ro=(abs(a.z)>.6?(s-.5)*.7:an+1.5708+(s-.5)*mix(.25,1.6,smoothstep(1.03,1.3,a.y)))*(1.-l);vec2 o=(q-.5)*vec2(1.,.75)*sz;o=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*o;
gl_Position=vec4(z<.12?vec2(9.):put(c+o),0.,1.);float n=b.x;uv=(vec2(mod(n,32.),floor(n/32.))+vec2(.02)+vec2(q.x,1.-q.y)*.96)/vec2(32.,29.);
k=smoothstep(.12,.7,z)*exp(-max(z-3.4,0.)*.26)*I*(.62+.38*sin(T*(.5+s*1.6)+s*40.));k=mix(k,.42,l);vec2 pp=vec2(C.x+c.x,C.y-c.y);k*=Q>0.?mix(1.,smoothstep(C.x-F/3.*1.42,C.x-F/3.*1.06,pp.x),1.-V):mix(1.,smoothstep(C.y+F/3.*1.4,C.y+F/3.*1.1,pp.y),1.-V);if(abs(a.z)>.6)k*=V*1.3;big=clamp((sz/S.x*1500.-9.)/26.,0.,1.);big=max(big,l);col=G;lc=q;}`;
const LF = `in vec2 uv,lc;in float k,big;flat in vec3 col;out vec4 o;uniform sampler2D A;void main(){vec3 t=texture(A,uv).rgb;t*=t;float l=dot(t,vec3(.3,.59,.11));vec3 w=mix(vec3(1.,.93,.82),col,.35)*(l*1.7+.16);vec2 ed=min(lc,1.-lc)/fwidth(lc);float sf=clamp(min(ed.x,ed.y),0.,1.);o=vec4(mix(w*1.5,t*1.4,big)*k*sf,1.);}`;
// the thread of light the photographs gather round
const GV = `in vec2 q;out vec2 v;` + COM + `void main(){v=(q-.5)*5.2;vec3 p=lean(vec3(v,0.));float z=E-p.z;gl_Position=z<.2?vec4(9.,9.,0.,1.):vec4(put(p.xy*F/z)*z,0.,z);}`;
const GF = `in vec2 v;out vec4 o;uniform vec3 G;uniform float I,T,E,px;float n(float x){return sin(x*3.+T*.31)*.5+sin(x*7.-T*.23)*.3+sin(x*13.+T*.17)*.2;}
void main(){float r=length(v),a=atan(v.y,v.x),f=n(a),d=r-1.-f*.012;float w=max(.0045,px);float core=exp(-d*d/(w*w)*.5)*(.62+.38*f)*1.35;float inr=exp(-abs(d)*(d<0.?26.:7.))*.34*(.8+.4*f);float far=exp(-abs(d)*2.1)*.085;
vec3 c=vec3(1.,.95,.86)*core+mix(vec3(1.,.9,.74),G,.7)*inr+G*far;c*=smoothstep(2.6,1.5,r)*smoothstep(.2,1.4,E)*exp(-max(E-3.4,0.)*.2)*I;o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.,1.);}`;
// the picture inside a ring, like something seen through it
const DV = `in vec2 q;out vec2 v;` + COM + `void main(){v=(q-.5)*2.;vec3 p=lean(vec3(v*.93,-.02));float z=E-p.z;gl_Position=z<.2?vec4(9.,9.,0.,1.):vec4(put(p.xy*F/z)*z,0.,z);}`;
const DF = `in vec2 v;out vec4 o;uniform sampler2D A;uniform float I,E;uniform vec3 G;void main(){float r=length(v);vec2 u=v*(.5-.028*smoothstep(3.,1.,E));u*=1.-.07*r*r;vec3 t=texture(A,vec2(.5+u.x,.5-u.y)).rgb;t=mix(vec3(dot(t,vec3(.3,.59,.11))),t,.9);t*=1.-.62*smoothstep(.35,1.,r);t+=G*.2*smoothstep(.8,1.,r);float a=smoothstep(1.,.972,r)*I*smoothstep(.35,1.5,E)*exp(-max(E-3.1,0.)*.3);o=vec4(t*a,a);}`;
// his face, taken apart into the photographs it is made of
const MV = `in vec2 q;in vec4 a;in vec2 b;out vec2 uv;out float k,mx;flat out vec3 col;in vec3 e;uniform float M;` + COM + `
void main(){float s=b.y,t=clamp(M*1.9-.22-s*.34-length(a.xy)*.12,0.,1.);t=t*t*(3.-2.*t);float an=atan(a.y,a.x)+t*(1.1+s*1.2),r=mix(length(a.xy),1.02+s*s*.75,t);vec3 p=mix(vec3(a.xy,0.),vec3(cos(an)*r,sin(an)*r,(s-.3)*1.7),t);p=lean(p);float z=E-p.z;float sz=a.w*(1.+t*(s*1.4-.1))*F/z;
vec2 o=(q-.5)*vec2(1.,.75)*sz*1.02;float ro=t*(s-.5)*3.;o=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*o;gl_Position=vec4(z<.12?vec2(9.):put(p.xy*F/z+o),0.,1.);
float n=b.x;uv=(vec2(mod(n,32.),floor(n/32.))+vec2(.02)+vec2(q.x,1.-q.y)*.96)/vec2(32.,29.);k=a.z*smoothstep(.12,.8,z);mx=t;col=e;}`;
const MF = `in vec2 uv;in float k,mx;flat in vec3 col;out vec4 o;uniform sampler2D A;uniform float V;void main(){vec3 t=texture(A,uv).rgb;float l=dot(t,vec3(.3,.59,.11));vec3 c=mix(col*(.45+l*1.1),t,smoothstep(0.,.8,mx));o=vec4(c,1.)*k*V;}`;
let pL, pG, pD, pM, vL, vG, vD, vM, nM = 0, tex = {}, nL = tall() ? 1300 : 2100;
const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
let quad; const vao = (p, A) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const at = (n, b, s, st, of, dv) => { const l = gl.getAttribLocation(p.p, n); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, st * 4, of * 4); gl.vertexAttribDivisor(l, dv); }; at('q', quad, 2, 2, 0, 0); if (A) for (const [n, s, of] of A.f) at(n, A.b, s, A.n, of, 1); return v; };
const picture = (src, mip) => new Promise((ok, no) => { const i = new Image(); i.onload = async () => { try { await i.decode?.(); } catch { /* fine */ } const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, i); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); wake(); ok(t); }; i.onerror = no; i.src = B + 'img/' + src; });
async function start() {
  fit(); quad = buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); gl.enable(gl.BLEND);
  pL = prog(LV, LF); pG = prog(GV, GF); pD = prog(DV, DF); pM = prog(MV, MF);
  const [data] = await Promise.all([fetch(B + 'img/face.json').then((r) => r.json())]), use = [...new Set(data.m)], L = new Float32Array(nL * 6);
  for (let i = 0; i < nL; i++) { const c = (i * .61803) % 1, e = -Math.log(1 - rnd() * .985), out = c > .8, fly = c > .93, r = fly ? 1.25 + rnd() * 1.5 : out ? 1.05 + e * .115 : 1.004 + (rnd() - .4) * .034 + e * .014, z = fly ? (rnd() < .5 ? -1 : 1) * (.7 + rnd() * 3.2) : (rnd() - .5) * (out ? .42 : .1), sz = fly ? .16 + rnd() * .22 : out ? .02 + rnd() ** 4 * .085 : .009 + rnd() ** 2 * .024, v = [rnd() * 6.2832, r, z, sz, use[Math.floor(rnd() * use.length)], rnd()]; L.set(v, i * 6); ring.push(v); }
  vL = vao(pL, { b: buf(L), n: 6, f: [['a', 4, 0], ['b', 2, 4]] }); vG = vao(pG); vD = vao(pD);
  if (!calm) { const C = tall() ? 64 : 100, Rw = Math.round(C * 1.375), hh = 3.24, ww = hh * 1240 / 1280, M = [], sm = D.createElement('canvas'); sm.width = C; sm.height = Rw; const g2 = sm.getContext('2d'); g2.imageSmoothingQuality = 'high'; if (!me.complete) await new Promise((ok) => { me.addEventListener('load', ok); me.addEventListener('error', ok); }); g2.drawImage(me, 0, 0, C, Rw); const cells = g2.getImageData(0, 0, C, Rw).data; for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) { const j = r * C + c, al = cells[j * 4 + 3]; if (al < 12) continue; M.push(((c + .5) / C - .55) * ww, (.36 - (r + .5) / Rw) * hh, al / 255, ww / C, data.m[(j * 7919) % data.m.length], rnd(), cells[j * 4] / 255, cells[j * 4 + 1] / 255, cells[j * 4 + 2] / 255); } nM = M.length / 9; vM = vao(pM, { b: buf(new Float32Array(M)), n: 9, f: [['a', 4, 0], ['b', 2, 4], ['e', 3, 6]] }); }
  tex.atlas = await picture(tall() || navigator.connection?.saveData ? 'h/atlas-s.webp' : 'atlas.webp', true); ready = 1; t0 = performance.now(); root.classList.add('lit'); wake(); grab();
}
const asked = {}; function grab() { const g = gate(Math.round(cur)); for (const i of [g, g + 1, g - 1, g + 2]) { const k = KEY[gate(i)]; if (k && k !== 'me' && !asked[k]) { asked[k] = 1; picture(`h/${k === 'sun' ? (OUT ? k : 'sign') : k === 'built' ? k : k + '-logo'}.webp`).then((t) => { tex[k] = t; }, () => {}); } } }
const cam = (g) => { const i = Math.floor(g), f = g - i; return (i + (calm ? Math.round(f) : ss((f - .1) / .8))) * GAP; };
function draw(now) {
  const g = OUT ? N - 1 - cur : cur, z = cam(g), S = [cv.width, cv.height], d = cv.width / W, open = calm ? 1 : ss((now - t0) / 2600);
  gl.viewport(0, 0, ...S); gl.clearColor(.031, .028, .026, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  const use = (p, E) => { gl.useProgram(p.p); gl.uniform2f(p.u.S, ...S); gl.uniform2f(p.u.C, cx * d, cy * d); gl.uniform1f(p.u.F, F * d); gl.uniform1f(p.u.E, E); gl.uniform1f(p.u.T, T); gl.uniform2f(p.u.K, ...tilt); }, hue = (p, k) => gl.uniform3f(p.u.G, ...HUE[k]), tx = (t) => gl.bindTexture(gl.TEXTURE_2D, t);
  const part = clamp((g - .03) / .72); // how far the face has come apart
  for (let i = Math.min(N - 1, Math.ceil(g) + 1); i >= 0; i--) {
    const E = NEAR + i * GAP - z; if (E < .15 || E > 17) continue; const k = KEY[gate(i)], b = i ? 1 : 0;
    if (tex[k]) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(pD, E); hue(pD, k); const near = 1 - clamp((Math.abs(g - i) - .9) / .3); gl.uniform1f(pD.u.I, near * open * clamp((now - (tex[k].t ||= now)) / 500)); tx(tex[k]); gl.bindVertexArray(vD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (!b && nM && part > 0 && part < 1) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(pM, E); gl.uniform1f(pM.u.M, part); gl.uniform1f(pM.u.V, clamp(part * 12) * clamp((1 - part) * 5)); tx(tex.atlas); gl.bindVertexArray(vM); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nM); }
    gl.blendFunc(gl.ONE, gl.ONE); use(pG, E); hue(pG, k); gl.uniform1f(pG.u.I, open); gl.uniform1f(pG.u.px, 1.1 * E / (F * d)); gl.bindVertexArray(vG); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    use(pL, E); hue(pL, k); gl.uniform1f(pL.u.I, open); gl.uniform2f(pL.u.P, ptr[0] * d, ptr[1] * d); gl.uniform1f(pL.u.L, Math.abs(g - i) < .12 ? lens : 0); gl.uniform1f(pL.u.V, go); gl.uniform1f(pL.u.Q, tall() ? 0 : 1); tx(tex.atlas); gl.bindVertexArray(vL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i === Math.round(g) ? nL : nL * .6 | 0);
  }
  if (me) { const o = clamp(1 - part * 9), sc = NEAR / (NEAR - z); me.style.opacity = o * (calm ? 1 : clamp((now - t0) / 900 + .35)); me.style.visibility = o ? 'visible' : 'hidden'; me.style.scale = sc; me.style.translate = `${tilt[0] * R * .05}px ${tilt[1] * R * .05}px`; }
}

// ---------- the loop: runs only while someone can see it, and gives way on a slow phone ----------
let on = 0, prev = 0, slow = 0, go = 0, vel = 0; const aim = [0, 0];
function wake() { if (!on && ready && !D.hidden) { on = 1; prev = performance.now(); requestAnimationFrame(tick); } }
function tick(now) {
  if (D.hidden) { on = 0; return; } const dt = Math.min(now - prev, 100); prev = now; const u = want();
  if (calm) cur = Math.round(u); else { for (let k = 0, h = dt / 4000; k < 4; k++) { vel += (56 * (u - cur) - 15 * vel) * h; cur += vel * h; } if (Math.abs(u - cur) < .0004 && Math.abs(vel) < .002) { cur = u; vel = 0; } T += dt / 1000 * (1 + Math.min(2.2, Math.abs(vel) * 1.1)); tilt[0] += (aim[0] - tilt[0]) * .06; tilt[1] += (aim[1] - tilt[1]) * .06; lens += ((ptr[2] ? 1 : 0) - lens) * .1; { const f = cur - Math.floor(cur); go = ss((Math.min(f, 1 - f) - .13) * 6); } }
  words(cur); grab(); draw(now); sing(Math.abs(u - cur));
  if (!calm && scale > .55 && now - t0 > 3500) { slow = dt > 27 ? slow + 1 : Math.max(0, slow - .5); if (slow > 40) { scale *= .82; slow = 0; fit(); } }
  if (calm && drawn === cur && now - t0 > 600) { on = 0; return; } drawn = cur; requestAnimationFrame(tick);
}
addEventListener('scroll', () => { if (!ready) words(want()); wake(); if (calm || gl1) return; clearTimeout(rest); rest = setTimeout(settle, 170); }, { passive: true });
// when the hand rests between two stops, drift on to the one it was heading for
function settle() { if (held || gl1 || root.classList.contains('flat')) return; const u = want(), i = Math.round(was), d = u - i, to = Math.abs(d) < .16 ? i : Math.abs(d) < 1 ? i + Math.sign(d) : Math.round(u); if (Math.abs(u - to) > .004) jump(to); was = to; }
for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => { cancelAnimationFrame(gl1); gl1 = 0; clearTimeout(rest); if (e === 'touchstart') held = 1; else if (e !== 'wheel') rest = setTimeout(settle, 260); }, { passive: true });
for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = 0; clearTimeout(rest); rest = setTimeout(settle, 200); }, { passive: true }); addEventListener('resize', () => { const i = Math.round(cur), wide = innerWidth !== W; fit(); if (wide) jump(i, false); wake(); }); D.addEventListener('visibilitychange', wake);
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ptr = [e.clientX, e.clientY, 1]; aim[0] = (e.clientX / W - .5) * -.34; aim[1] = (e.clientY / H - .5) * .3; }, { passive: true }); D.addEventListener('pointerleave', () => { ptr[2] = 0; aim[0] = aim[1] = 0; });
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = 0; root.classList.remove('gl', 'lit'); root.classList.add('flat'); });

// ---------- any light opens into the photograph it is ----------
const dlg = $('#photo'), im = dlg.querySelector('img'), all = () => ring.map((v) => v[4]); let shown = 0;
const open = (n) => { shown = n; im.src = `${B}img/l/${n}.webp`; if (!dlg.open) dlg.showModal(); };
$('#light').addEventListener('click', (e) => { if (!ready) return; const g = OUT ? N - 1 - cur : cur; if (Math.abs(g - Math.round(g)) > .12) return; let best = 1e9, hit = -1; const x = e.clientX - cx, y = cy - e.clientY; if (e.detail) for (const v of ring) { if (Math.abs(v[2]) > .6) continue; const an = v[0] + T * (.028 + .05 * v[5]), k = F / (NEAR - v[2]), q = Math.hypot(Math.cos(an) * v[1] * k - x, Math.sin(an) * v[1] * k - y) - v[3] * k; if (q < best) { best = q; hit = v[4]; } } // a tap on a logo goes where its button goes; a tap on his face opens one of the photographs
  const to = stops[Math.round(cur)].querySelector('.b'), any = () => open(ring[Math.floor(Math.random() * ring.length)][4]); if (e.detail && best < 34) return open(hit); if (!e.detail) return any(); if (Math.hypot(x, y) > R) return; KEY[gate(Math.round(cur))] === 'me' ? any() : to?.click(); });
$('#next').onclick = () => { const a = all(); open(a[Math.floor(Math.random() * a.length)]); }; $('#shut').onclick = () => dlg.close(); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

// ---------- sound: a low chord that rises as you move. Off until asked ----------
let ac, os; $('#snd').onclick = (e) => { const b = e.currentTarget; if (ac) { const y = ac.state === 'running'; y ? ac.suspend() : ac.resume(); b.setAttribute('aria-pressed', !y); return; } ac = new AudioContext(); const m = ac.createGain(), f = ac.createBiquadFilter(); m.gain.value = .15; f.type = 'lowpass'; f.frequency.value = 1300; f.connect(m).connect(ac.destination); os = [...Array(14)].map((_, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.connect(v).connect(f); v.gain.value = 0; o.start(); return [o, v]; }); b.setAttribute('aria-pressed', true); };
function sing(s) { if (ac?.state !== 'running') return; os.forEach(([o, v], i) => { const p = ((i >> 1) + (i % 2 ? .585 : 0) + cur * .5) % 7, w = Math.exp(-((p - 3) ** 2) / 2.6) * (i % 2 ? .35 : 1); o.frequency.setTargetAtTime(41 * 2 ** p, ac.currentTime, .05); v.gain.setTargetAtTime(w * clamp(.13 + s * 1.2, 0, .24), ac.currentTime, .12); }); }

fit(); if (location.hash) { const i = stops.findIndex((s) => '#' + s.id === location.hash); if (i > 0) jump(i, false); } cur = want(); words(cur);
start().catch((e) => { console.warn(e); root.classList.remove('gl'); root.classList.add('flat'); });
})();
