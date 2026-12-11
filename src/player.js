// 镜头控制,两种模式:
//  walk 第一人称:WASD/方向键行走,按住拖动转视角(射击游戏方向),点地面沿寻路结果自动走。
//  fly  自由相机:脱离人物飞起来看全景,不受碰撞限制;人物留在原地。
const EYE = 1.62;
const SPEED = 3.4;
const TURN = 1.9;
const FLY_SPEED = 10;
const TWEEN_TIME = 0.9;
const MOVE_KEYS = new Set(['w', 'a', 's', 'd', 'q', 'e', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const FLY_KEYS = new Set([' ', 'Shift']);
const FLY_LIMIT = { xz: 130, minY: 0.6, maxY: 90 };

const angDiff = (a, b) => {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// 进入自由相机时先飞到的俯瞰机位,每个场景自己定
function overviewPose({ from, to }) {
  const [x, y, z] = from;
  const dx = to[0] - x, dy = to[1] - y, dz = to[2] - z;
  return { x, y, z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

export class Player {
  constructor(camera, dom, world, nav) {
    this.camera = camera;
    this.dom = dom;
    this.world = world;
    this.nav = nav;
    this.x = 0;
    this.z = 0;
    this.yaw = 0; // 0 = 面朝北(-z),正值向左转
    this.pitch = 0; // 正值抬头
    this.gy = 0; // 脚下地面的高度
    this.mode = 'walk';
    this.cam = null; // 自由相机的位姿 { x, y, z, yaw, pitch }
    this.tween = null; // 两种模式之间的镜头过渡
    this.keys = new Set();
    this.path = null;
    this.face = null;
    this.dragging = false;
    this.bobT = 0;
    this.bobAmt = 0;
    this.locked = () => false;
    this.onClick = null;
    this.onHover = null;
    this.onMove = null;
    this.onMode = null;
    this._bind();
    this._apply();
  }

  get flying() {
    return this.mode === 'fly';
  }

  // 换场景,或者在当前场景里瞬移到某个位置
  setWorld(world, nav, pose) {
    const wasFlying = this.flying;
    this.world = world;
    this.nav = nav;
    this.x = pose.x;
    this.z = pose.z;
    this.yaw = pose.yaw || 0;
    this.pitch = 0;
    this.gy = world.heightAt(this.x, this.z);
    this.mode = 'walk';
    this.tween = null;
    this.path = null;
    this.face = null;
    this.keys.clear();
    this._apply();
    if (wasFlying) this.onMode?.(false);
  }

  _bind() {
    const keyOf = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
    addEventListener('keydown', (e) => {
      if (this.locked()) return;
      const k = keyOf(e);
      if (MOVE_KEYS.has(k) || (this.flying && FLY_KEYS.has(k))) {
        this.keys.add(k);
        e.preventDefault();
      }
    });
    addEventListener('keyup', (e) => this.keys.delete(keyOf(e)));
    addEventListener('blur', () => this.keys.clear());

    const dom = this.dom;
    let down = null;
    dom.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.locked()) return;
      down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, drag: false, id: e.pointerId };
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        /* 触摸模拟等情况下可能没有可捕获的指针,忽略即可 */
      }
    });
    dom.addEventListener('pointermove', (e) => {
      if (down && e.pointerId === down.id) {
        if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
          down.drag = true;
          this.dragging = true;
          this.face = null;
          dom.classList.add('dragging');
        }
        if (down.drag && !this.tween) {
          // 射击游戏的方向:鼠标往右拖,视线往右转;往下拖,视线往下
          const v = this.flying ? this.cam : this;
          const lim = this.flying ? 1.5 : 1.0;
          v.yaw -= ((e.clientX - down.lx) / dom.clientWidth) * 2.2;
          v.pitch = clamp(v.pitch - ((e.clientY - down.ly) / dom.clientHeight) * 1.2, -lim, lim);
        }
        down.lx = e.clientX;
        down.ly = e.clientY;
      } else if (!this.locked()) {
        this.onHover?.(e);
      }
    });
    const up = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const wasDrag = down.drag;
      down = null;
      this.dragging = false;
      dom.classList.remove('dragging');
      if (!wasDrag && e.type === 'pointerup' && !this.locked()) this.onClick?.(e);
    };
    dom.addEventListener('pointerup', up);
    dom.addEventListener('pointercancel', up);

    // 自由相机:滚轮沿视线前后推拉
    dom.addEventListener(
      'wheel',
      (e) => {
        if (!this.flying || this.tween || this.locked()) return;
        e.preventDefault();
        this._flyMove(clamp(-e.deltaY, -300, 300) * 0.02, 0, 0);
      },
      { passive: false }
    );
  }

  get forward() {
    return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) };
  }

  cancelPath() {
    this.path = null;
  }

  // 走到 (tx,tz)。stop: {x,z,dist} 表示离该点 dist 以内就算到了。
  walkTo(tx, tz, { stop, onArrive } = {}) {
    if (this.flying) return false;
    const pts = this.nav.find(this.x, this.z, tx, tz);
    if (!pts) return false;
    this.face = null;
    this.path = { pts, i: 0, stop, onArrive, stuck: 0 };
    return true;
  }

  // 平滑转向某点;pitch 为目标俯仰角(负值低头)
  lookAt(x, z, pitch = 0) {
    this.face = { x, z, pitch };
  }

  // ---- 自由相机 ----
  _eyePose() {
    return { x: this.x, y: EYE + this.gy, z: this.z, yaw: this.yaw, pitch: this.pitch };
  }

  // 在第一人称和自由相机之间切换,镜头平滑飞过去
  toggleFly() {
    if (this.tween) return;
    this.keys.clear();
    const entering = !this.flying;
    if (entering) {
      this.cancelPath();
      this.face = null;
      this.cam = this._eyePose();
      this.mode = 'fly';
      this.tween = { t: 0, a: { ...this.cam }, b: overviewPose(this.world.overview) };
    } else {
      this.tween = { t: 0, a: { ...this.cam }, b: this._eyePose(), done: () => (this.mode = 'walk') };
    }
    this.onMode?.(entering);
  }

  // f 沿视线前后,s 左右平移,u 垂直升降(单位:米)
  _flyMove(f, s, u) {
    const c = this.cam;
    const cp = Math.cos(c.pitch);
    c.x += -Math.sin(c.yaw) * cp * f + Math.cos(c.yaw) * s;
    c.z += -Math.cos(c.yaw) * cp * f - Math.sin(c.yaw) * s;
    c.y += Math.sin(c.pitch) * f + u;
    c.x = clamp(c.x, -FLY_LIMIT.xz, FLY_LIMIT.xz);
    c.z = clamp(c.z, -FLY_LIMIT.xz, FLY_LIMIT.xz);
    c.y = clamp(c.y, FLY_LIMIT.minY, FLY_LIMIT.maxY);
  }

  _updateFly(dt) {
    const c = this.cam;
    if (this.tween) {
      const tw = this.tween;
      tw.t = Math.min(1, tw.t + dt / TWEEN_TIME);
      const k = tw.t * tw.t * (3 - 2 * tw.t);
      for (const key of ['x', 'y', 'z', 'pitch']) c[key] = tw.a[key] + (tw.b[key] - tw.a[key]) * k;
      c.yaw = tw.a.yaw + angDiff(tw.b.yaw, tw.a.yaw) * k;
      if (tw.t >= 1) {
        this.tween = null;
        tw.done?.();
        if (!this.flying) return this._apply();
      }
    } else if (!this.locked()) {
      const K = this.keys;
      const turn = (K.has('ArrowLeft') ? 1 : 0) - (K.has('ArrowRight') ? 1 : 0);
      c.yaw += turn * TURN * dt;
      const f = (K.has('w') || K.has('ArrowUp') ? 1 : 0) - (K.has('s') || K.has('ArrowDown') ? 1 : 0);
      const s = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0);
      const u = (K.has('e') || K.has(' ') ? 1 : 0) - (K.has('q') ? 1 : 0);
      const step = FLY_SPEED * (K.has('Shift') ? 2.5 : 1) * dt;
      if (f || s || u) this._flyMove(f * step, s * step, u * step);
    }
    this.camera.position.set(c.x, c.y, c.z);
    this.camera.rotation.set(c.pitch, c.yaw, 0, 'YXZ');
  }

  // ---- 第一人称 ----
  _move(dx, dz) {
    const blocked = this.world.isBlocked;
    if (!blocked(this.x + dx, this.z)) this.x += dx;
    if (!blocked(this.x, this.z + dz)) this.z += dz;
  }

  _arrive() {
    const cb = this.path?.onArrive;
    this.path = null;
    cb?.();
  }

  update(dt) {
    const locked = this.locked();
    if (locked) this.keys.clear();
    if (this.flying) return this._updateFly(dt);

    if (this.face) {
      const d = angDiff(Math.atan2(-(this.face.x - this.x), -(this.face.z - this.z)), this.yaw);
      this.yaw += d * Math.min(1, dt * 6);
      const dp = this.face.pitch - this.pitch;
      this.pitch += dp * Math.min(1, dt * 4);
      if (Math.abs(d) < 0.01 && Math.abs(dp) < 0.01) this.face = null;
    }

    let moving = false;
    if (!locked) {
      const K = this.keys;
      const turn = (K.has('ArrowLeft') || K.has('q') ? 1 : 0) - (K.has('ArrowRight') || K.has('e') ? 1 : 0);
      if (turn) {
        this.yaw += turn * TURN * dt;
        this.face = null;
      }
      const f = (K.has('w') || K.has('ArrowUp') ? 1 : 0) - (K.has('s') || K.has('ArrowDown') ? 1 : 0);
      const s = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0);
      if (f || s) {
        this.cancelPath();
        this.face = null;
        const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
        const dx = -sin * f + cos * s;
        const dz = -cos * f - sin * s;
        const len = Math.hypot(dx, dz) || 1;
        this._move((dx / len) * SPEED * dt, (dz / len) * SPEED * dt);
        moving = true;
      } else if (this.path) {
        const p = this.path;
        const wp = p.pts[p.i];
        const dx = wp.x - this.x, dz = wp.z - this.z;
        const d = Math.hypot(dx, dz);
        if (p.stop && Math.hypot(p.stop.x - this.x, p.stop.z - this.z) < p.stop.dist) {
          this._arrive();
        } else if (d < 0.08) {
          if (++p.i >= p.pts.length) this._arrive();
        } else {
          const step = Math.min(d, SPEED * dt);
          const bx = this.x, bz = this.z;
          this._move((dx / d) * step, (dz / d) * step);
          if (Math.hypot(this.x - bx, this.z - bz) < step * 0.2) {
            p.stuck += dt;
            if (p.stuck > 0.5) this._arrive();
          } else {
            p.stuck = 0;
          }
          if (!this.dragging) {
            this.yaw += angDiff(Math.atan2(-dx, -dz), this.yaw) * Math.min(1, dt * 4);
            this.pitch += (0 - this.pitch) * Math.min(1, dt * 2);
          }
          moving = true;
        }
      }
    }

    // 脚下高度平滑地跟上地面(上下台阶)
    this.gy += (this.world.heightAt(this.x, this.z) - this.gy) * Math.min(1, dt * 12);

    // 走路时轻微的上下起伏
    this.bobAmt += ((moving ? 1 : 0) - this.bobAmt) * Math.min(1, dt * 8);
    if (moving) {
      this.bobT += dt * 9;
      this.onMove?.();
    }
    this._apply();
  }

  _apply() {
    this.camera.position.set(this.x, EYE + this.gy + Math.sin(this.bobT) * 0.035 * this.bobAmt, this.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
