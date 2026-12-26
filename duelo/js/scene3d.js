// Escenario 3D Three.js v8 para Duelo Cultura
// - Chibis 3D procedurales con animaciones y halo de turno activo (2P)
// - 6 arenas dinámicas con iluminación neón y partículas
// - Modo 2D seleccionable (force2d) y fallback automático si WebGL no está disponible
// - Respeta prefers-reduced-motion y pausa cuando la pestaña se oculta

import * as THREE from '../vendor/three.module.min.js';
import { ARENAS, CHIBIS } from './storage.js';

function getChibiDef(id) {
  return CHIBIS.find((c) => c.id === id) || CHIBIS[0];
}

function getArenaDef(id) {
  return ARENAS.find((a) => a.id === id) || ARENAS[0];
}

function hexNum(cssHex) {
  return new THREE.Color(cssHex).getHex();
}

export class Stage3D {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.force2d = Boolean(opts.force2d);
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.mode = this.force2d ? '2d' : 'webgl';
    this.raf = 0;
    this.running = true;
    this.clock = 0;
    this.lastTime = 0;
    this.activeArena = 'coliseo';
    this.leftId = 'nova';
    this.rightId = 'kaito';
    this.dual = false;
    this.activeTurn = 'left';
    this.animLeft = { name: 'idle', timer: 0 };
    this.animRight = { name: 'idle', timer: 0 };
    this.fever = false;

    this._init();
    this._onResize = () => this.resize();
    this._onVis = () => {
      if (document.hidden) this.lastTime = 0;
    };
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVis);
  }

  _init() {
    if (this.force2d) {
      this.mode = '2d';
      this.ctx2d = this.canvas.getContext('2d');
      this.resize();
      this._startLoop();
      return;
    }

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x090418);
      this.scene.fog = new THREE.FogExp2(0x130833, 0.052);

      this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 80);
      this.camera.position.set(0, 2.35, 6.4);
      this.camera.lookAt(0, 1.05, 0);

      this.ambLight = new THREE.AmbientLight(0xd8b4fe, 0.72);
      this.scene.add(this.ambLight);

      this.keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
      this.keyLight.position.set(4, 7, 5);
      this.scene.add(this.keyLight);

      this.rimA = new THREE.PointLight(0x22d3ee, 4.2, 22);
      this.rimA.position.set(-4.2, 3.2, 2.6);
      this.scene.add(this.rimA);

      this.rimB = new THREE.PointLight(0xf0abfc, 4.2, 22);
      this.rimB.position.set(4.2, 3.2, 2.6);
      this.scene.add(this.rimB);

      this.arenaGroup = new THREE.Group();
      this.scene.add(this.arenaGroup);

      this.chibiGroup = new THREE.Group();
      this.scene.add(this.chibiGroup);

      this._buildParticles();
      this.setArena(this.activeArena);
      this.setCharacters(this.leftId, this.rightId, false);
      this.resize();
      this._startLoop();
    } catch {
      this.mode = '2d';
      this.ctx2d = this.canvas.getContext('2d');
      this.resize();
      this._startLoop();
    }
  }

  _buildParticles() {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = Math.random() * 5.2 + 0.3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.09,
      transparent: true,
      opacity: 0.85,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _buildArena(arenaId) {
    while (this.arenaGroup.children.length > 0) {
      this.arenaGroup.remove(this.arenaGroup.children[0]);
    }
    const a = getArenaDef(arenaId);
    this.scene.background = new THREE.Color(a.bg);
    this.scene.fog.color.setHex(a.fog);
    this.rimA.color.setHex(a.accent);
    this.rimB.color.setHex(a.accent2);
    if (this.particles) this.particles.material.color.setHex(a.accent);

    const floorGeo = new THREE.CylinderGeometry(4.4, 4.9, 0.35, 36);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x100b26,
      metalness: 0.45,
      roughness: 0.42,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.18;
    this.arenaGroup.add(floor);

    const ringGeo = new THREE.TorusGeometry(4.25, 0.075, 12, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: a.accent });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    this.arenaGroup.add(ring);

    const ring2Geo = new THREE.TorusGeometry(2.4, 0.045, 10, 48);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: a.accent2 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.03;
    this.arenaGroup.add(ring2);

    const grid = new THREE.GridHelper(22, 22, a.accent, 0x261a4a);
    grid.position.y = -0.35;
    this.arenaGroup.add(grid);

    const pillarCount = arenaId === 'azteca' ? 4 : arenaId === 'estadio' ? 8 : 6;
    for (let i = 0; i < pillarCount; i++) {
      const ang = Math.PI * 0.14 + (i / Math.max(1, pillarCount - 1)) * Math.PI * 0.72 + Math.PI;
      const dist = 4.95;
      const px = Math.cos(ang) * dist;
      const pz = Math.sin(ang) * dist;
      const h = arenaId === 'fortaleza' ? 3.1 : arenaId === 'azteca' ? 2.4 : 2.1 + (i % 2) * 0.7;

      let geo;
      if (arenaId === 'azteca') geo = new THREE.BoxGeometry(0.65, h, 0.65);
      else if (arenaId === 'observatorio') geo = new THREE.OctahedronGeometry(0.45);
      else geo = new THREE.CylinderGeometry(0.16, 0.22, h, 8);

      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x1d163c : 0x152238,
        emissive: i % 2 === 0 ? a.accent : a.accent2,
        emissiveIntensity: 0.32,
        metalness: 0.5,
        roughness: 0.3,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(px, arenaId === 'observatorio' ? 1.8 + (i % 2) * 0.6 : h / 2 - 0.15, pz);
      this.arenaGroup.add(mesh);
    }

    const backRingGeo = new THREE.TorusGeometry(2.55, 0.06, 12, 64);
    const backRingMat = new THREE.MeshBasicMaterial({ color: a.accent2, transparent: true, opacity: 0.65 });
    this.backRing = new THREE.Mesh(backRingGeo, backRingMat);
    this.backRing.position.set(0, 2.1, -3.2);
    this.arenaGroup.add(this.backRing);
  }

  _buildChibi(def, accessoryId = 'none') {
    const group = new THREE.Group();
    const mainColor = hexNum(def.color);
    const accentColor = hexNum(def.accent);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: mainColor,
      roughness: 0.32,
      metalness: 0.28,
      emissive: mainColor,
      emissiveIntensity: 0.18,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x0b061d,
      roughness: 0.2,
      metalness: 0.6,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: accentColor });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.38, 6, 14), bodyMat);
    torso.position.y = 0.72;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 18), bodyMat);
    head.position.y = 1.56;
    group.add(head);

    // Visor limpio delante de la esfera
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.28), darkMat);
    visor.position.set(0, 1.58, 0.5);
    group.add(visor);

    const eyeGeo = new THREE.SphereGeometry(0.11, 12, 10);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.2, 1.58, 0.64);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.2, 1.58, 0.64);
    group.add(leftEye, rightEye);

    const armGeo = new THREE.CapsuleGeometry(0.14, 0.28, 4, 8);
    const leftArm = new THREE.Mesh(armGeo, bodyMat);
    leftArm.position.set(-0.56, 0.85, 0);
    leftArm.rotation.z = 0.32;
    const rightArm = new THREE.Mesh(armGeo, bodyMat);
    rightArm.position.set(0.56, 0.85, 0);
    rightArm.rotation.z = -0.32;
    group.add(leftArm, rightArm);

    const legGeo = new THREE.CapsuleGeometry(0.16, 0.22, 4, 8);
    const leftLeg = new THREE.Mesh(legGeo, darkMat);
    leftLeg.position.set(-0.22, 0.24, 0);
    const rightLeg = new THREE.Mesh(legGeo, darkMat);
    rightLeg.position.set(0.22, 0.24, 0);
    group.add(leftLeg, rightLeg);

    const accMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.2,
    });

    if (def.shape === 'antenna') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), accMat);
      stem.position.set(0, 2.32, 0);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), accMat);
      bulb.position.set(0, 2.55, 0);
      group.add(stem, bulb);
    } else if (def.shape === 'crown') {
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 5), accMat);
      crown.position.set(0, 2.26, 0);
      group.add(crown);
    } else if (def.shape === 'plume') {
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 6), accMat);
      p1.position.set(-0.18, 2.28, 0);
      p1.rotation.z = 0.28;
      const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.56, 6), accMat);
      p2.position.set(0.18, 2.3, 0);
      p2.rotation.z = -0.28;
      group.add(p1, p2);
    } else if (def.shape === 'horns') {
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), accMat);
      h1.position.set(-0.38, 2.15, 0);
      h1.rotation.z = 0.42;
      const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), accMat);
      h2.position.set(0.38, 2.15, 0);
      h2.rotation.z = -0.42;
      group.add(h1, h2);
    } else if (def.shape === 'ears') {
      const e1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), accMat);
      e1.position.set(-0.34, 2.18, 0);
      const e2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), accMat);
      e2.position.set(0.34, 2.18, 0);
      group.add(e1, e2);
    } else {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), accMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 2.28, 0);
      group.add(halo);
    }

    // Accesorio cosmético v6
    if (accessoryId === 'lentes') {
      const glMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), glMat);
      l1.position.set(-0.22, 1.58, 0.68);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.08), glMat);
      l2.position.set(0.22, 1.58, 0.68);
      group.add(l1, l2);
    } else if (accessoryId === 'sombrero') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.07, 20), new THREE.MeshStandardMaterial({ color: 0x7c2d12 }));
      brim.position.set(0, 2.14, 0);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.42, 16), new THREE.MeshStandardMaterial({ color: 0x9a3412 }));
      top.position.set(0, 2.34, 0);
      group.add(brim, top);
    } else if (accessoryId === 'audifonos') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.06, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x22d3ee }));
      band.position.set(0, 1.62, 0);
      const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xf0abfc }));
      cupL.rotation.z = Math.PI / 2;
      cupL.position.set(-0.66, 1.58, 0);
      const cupR = cupL.clone();
      cupR.position.x = 0.66;
      group.add(band, cupL, cupR);
    } else if (accessoryId === 'corona') {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.45, 6), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      c.position.set(0, 2.36, 0);
      group.add(c);
    } else if (accessoryId === 'aureola') {
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      h.rotation.x = Math.PI / 2;
      h.position.set(0, 2.42, 0);
      group.add(h);
    } else if (accessoryId === 'estetoscopio') {
      const tube = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.045, 8, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, 1.05, 0.04);
      group.add(tube);
    }

    const footHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.76, 28),
      new THREE.MeshBasicMaterial({ color: mainColor, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    footHalo.rotation.x = -Math.PI / 2;
    footHalo.position.y = 0.04;
    group.add(footHalo);

    group.userData = { leftArm, rightArm, head, footHalo, baseColor: mainColor, accentColor };
    return group;
  }

  setArena(arenaId) {
    this.activeArena = arenaId || 'coliseo';
    if (this.mode === 'webgl' && this.scene) {
      this._buildArena(this.activeArena);
    }
  }

  setCharacters(leftId, rightId, dual = false, leftAcc = 'none', rightAcc = 'none') {
    this.leftId = leftId || 'nova';
    this.rightId = rightId || 'kaito';
    this.dual = Boolean(dual);
    if (this.mode !== 'webgl' || !this.chibiGroup) return;

    while (this.chibiGroup.children.length > 0) {
      this.chibiGroup.remove(this.chibiGroup.children[0]);
    }
    this.leftChibi = this._buildChibi(getChibiDef(this.leftId), leftAcc);
    this.chibiGroup.add(this.leftChibi);

    if (this.dual) {
      this.leftChibi.position.set(-1.55, 0, 0);
      this.leftChibi.rotation.y = 0.34;
      this.rightChibi = this._buildChibi(getChibiDef(this.rightId), rightAcc);
      this.rightChibi.position.set(1.55, 0, 0);
      this.rightChibi.rotation.y = -0.34;
      this.chibiGroup.add(this.rightChibi);
    } else {
      this.leftChibi.position.set(0, 0, 0);
      this.leftChibi.rotation.y = 0;
      this.rightChibi = null;
    }
    this.highlightActiveTurn(this.activeTurn);
  }

  highlightActiveTurn(side = 'left') {
    this.activeTurn = side;
    if (this.mode !== 'webgl' || !this.leftChibi) return;
    if (!this.dual || !this.rightChibi) {
      this.leftChibi.scale.setScalar(1);
      this.leftChibi.userData.footHalo.material.opacity = 0.82;
      return;
    }
    const leftActive = side === 'left';
    this.leftChibi.scale.setScalar(leftActive ? 1.08 : 0.92);
    this.rightChibi.scale.setScalar(leftActive ? 0.92 : 1.08);
    this.leftChibi.userData.footHalo.material.opacity = leftActive ? 1 : 0.28;
    this.rightChibi.userData.footHalo.material.opacity = leftActive ? 0.28 : 1;
  }

  setFever(active) {
    this.fever = Boolean(active);
  }

  trigger(name, side = 'left') {
    const dur = name === 'victory' || name === 'defeat' ? 3.5 : name === 'celebration' ? 1.8 : 0.95;
    if (side === 'right' || side === 'both') this.animRight = { name, timer: dur };
    if (side === 'left' || side === 'both') this.animLeft = { name, timer: dur };
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(240, parent.clientWidth);
    const h = Math.max(150, parent.clientHeight);
    if (this.mode === 'webgl' && this.renderer) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.position.z = w < 480 ? (this.dual ? 7.6 : 6.4) : this.dual ? 6.8 : 5.7;
      this.camera.updateProjectionMatrix();
    } else {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
      if (this.ctx2d) this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _applyAnim(chibi, anim, t, dt) {
    if (!chibi) return;
    if (anim.timer > 0) {
      anim.timer = Math.max(0, anim.timer - dt);
      if (anim.timer === 0) anim.name = 'idle';
    }
    const { leftArm, rightArm, head } = chibi.userData;
    const motion = this.reducedMotion ? 0.15 : 1;

    switch (anim.name) {
      case 'correct':
        chibi.position.y = Math.abs(Math.sin(t * 10)) * 0.52 * motion;
        chibi.rotation.z = 0;
        leftArm.rotation.z = 2.4;
        rightArm.rotation.z = -2.4;
        head.rotation.x = -0.14;
        break;
      case 'wrong':
        chibi.position.y = 0;
        chibi.rotation.z = Math.sin(t * 28) * 0.12 * motion;
        leftArm.rotation.z = 0.12;
        rightArm.rotation.z = -0.12;
        head.rotation.y = Math.sin(t * 20) * 0.28 * motion;
        break;
      case 'celebration':
      case 'victory':
        chibi.position.y = Math.abs(Math.sin(t * 8)) * 0.65 * motion;
        chibi.rotation.z = Math.sin(t * 6) * 0.08 * motion;
        leftArm.rotation.z = 2.6 + Math.sin(t * 12) * 0.25;
        rightArm.rotation.z = -2.6 - Math.sin(t * 12) * 0.25;
        head.rotation.x = -0.12;
        head.rotation.y = Math.sin(t * 5) * 0.15;
        break;
      case 'defeat':
        chibi.position.y = -0.06;
        chibi.rotation.z = 0.1;
        leftArm.rotation.z = 0.08;
        rightArm.rotation.z = -0.08;
        head.rotation.x = 0.34;
        break;
      default:
        chibi.position.y = Math.sin(t * 2.6) * 0.08 * motion;
        chibi.rotation.z = 0;
        leftArm.rotation.z = 0.35 + Math.sin(t * 2.6) * 0.08 * motion;
        rightArm.rotation.z = -0.35 - Math.sin(t * 2.6) * 0.08 * motion;
        head.rotation.x = Math.sin(t * 1.4) * 0.04 * motion;
        head.rotation.y = Math.sin(t * 1.1) * 0.12 * motion;
        break;
    }
  }

  _drawFallback2D(t) {
    const ctx = this.ctx2d;
    if (!ctx) return;
    const w = this.canvas.parentElement ? this.canvas.parentElement.clientWidth : 360;
    const h = this.canvas.parentElement ? this.canvas.parentElement.clientHeight : 200;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h * 0.65, 10, w / 2, h * 0.65, w * 0.6);
    grad.addColorStop(0, this.fever ? 'rgba(251,191,36,0.45)' : 'rgba(34,211,238,0.32)');
    grad.addColorStop(1, 'rgba(9,4,24,0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = this.fever ? '#fbbf24' : '#22d3ee';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.82, w * 0.34, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    const drawBot = (cx, def, anim, active) => {
      const s = this.dual ? (active ? 1.08 : 0.9) : 1;
      const bounce = anim.name === 'correct' || anim.name === 'victory' ? -Math.abs(Math.sin(t * 9)) * 18 : Math.sin(t * 2.6) * 4;
      const y = h * 0.56 + bounce;
      ctx.save();
      ctx.translate(cx, y);
      ctx.scale(s, s);
      ctx.globalAlpha = this.dual && !active ? 0.6 : 1;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.roundRect(-24, 10, 48, 36, 16);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -16, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#070312';
      ctx.beginPath();
      ctx.roundRect(-20, -24, 40, 16, 8);
      ctx.fill();
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(-9, -16, 4, 0, Math.PI * 2);
      ctx.arc(9, -16, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    if (this.dual) {
      drawBot(w * 0.34, getChibiDef(this.leftId), this.animLeft, this.activeTurn === 'left');
      drawBot(w * 0.66, getChibiDef(this.rightId), this.animRight, this.activeTurn === 'right');
    } else {
      drawBot(w * 0.5, getChibiDef(this.leftId), this.animLeft, true);
    }
  }

  _startLoop() {
    const tick = (now) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (!this.lastTime) this.lastTime = now;
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.clock += dt;

      if (this.mode === 'webgl' && this.renderer) {
        this._applyAnim(this.leftChibi, this.animLeft, this.clock, dt);
        this._applyAnim(this.rightChibi, this.animRight, this.clock + 0.5, dt);

        if (this.backRing && !this.reducedMotion) {
          this.backRing.rotation.z = this.clock * (this.fever ? 0.9 : 0.25);
          this.backRing.material.color.setHex(this.fever ? 0xfbbf24 : getArenaDef(this.activeArena).accent2);
        }
        if (this.particles && !this.reducedMotion) {
          this.particles.rotation.y = this.clock * (this.fever ? 0.25 : 0.08);
        }
        if (this.fever) {
          this.rimA.intensity = 5.6 + Math.sin(this.clock * 12) * 1.4;
          this.rimB.intensity = 5.6 + Math.cos(this.clock * 12) * 1.4;
        } else {
          this.rimA.intensity = 4.2;
          this.rimB.intensity = 4.2;
        }
        this.renderer.render(this.scene, this.camera);
      } else {
        this._drawFallback2D(this.clock);
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVis);
    if (this.renderer) this.renderer.dispose();
  }
}
