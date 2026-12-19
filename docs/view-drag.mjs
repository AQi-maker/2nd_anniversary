import { MathUtils, Spherical, Vector2, Vector3 } from './vendor/three/three.module.js';

export function createViewDrag(stage, invalidate) {
  const canvas = stage.querySelector('canvas');
  const origin = new Vector2();
  const desired = new Vector2();
  const offset = new Vector2();
  const orbit = new Spherical();
  const lastPosition = new Vector3();
  const lastTarget = new Vector3();
  let pointer = null;
  let span = 1;
  let enabled = false;

  function release(event) {
    if (pointer === null || (event?.pointerId != null && event.pointerId !== pointer)) return;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = null;
    desired.set(0, 0);
    stage.removeAttribute('data-dragging');
    invalidate();
  }

  canvas.addEventListener('pointerdown', event => {
    if (!enabled || pointer !== null || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    span = Math.min(stage.clientWidth, stage.clientHeight) * .36;
    origin.set(event.clientX, event.clientY).addScaledVector(offset, -span);
    desired.copy(offset);
    stage.setAttribute('data-dragging', '');
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    desired.set(event.clientX, event.clientY).sub(origin).divideScalar(span).clampScalar(-1, 1);
    invalidate();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, release);
  }
  window.addEventListener('blur', release);

  function setEnabled(value) {
    if (value === enabled) return;
    enabled = value;
    stage.toggleAttribute('data-draggable', enabled);
    if (!enabled) release();
  }

  function reset() {
    setEnabled(false);
    offset.set(0, 0);
  }

  function apply(camera, target, dt, { still, finale, reducedMotion }) {
    // Compare the scripted shot before applying any pointer offset.
    const moving = !lastPosition.equals(camera.position) || !lastTarget.equals(target);
    lastPosition.copy(camera.position);
    lastTarget.copy(target);
    setEnabled(still && (!moving || reducedMotion));
    if (still && moving && !reducedMotion) invalidate();

    if (reducedMotion) offset.copy(desired);
    else offset.lerp(desired, 1 - Math.exp(-dt * (pointer === null ? 9 : 23)));
    if (offset.distanceToSquared(desired) < .000001) offset.copy(desired);
    else invalidate();
    if (!offset.lengthSq()) return;

    // Orbit the original target at a fixed distance. Keep the final letter in frame.
    const portrait = camera.aspect < 1;
    const yaw = finale ? (portrait ? 1.2 : 3) : (portrait ? 4 : 7);
    const pitch = finale ? 1.5 : 3;
    orbit.setFromVector3(camera.position.sub(target));
    orbit.theta -= MathUtils.degToRad(yaw * offset.x);
    orbit.phi -= MathUtils.degToRad(pitch * offset.y);
    camera.position.setFromSpherical(orbit).add(target);
  }

  return { apply, reset, release };
}
