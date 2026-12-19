import * as THREE from './vendor/three/three.module.js';
import { paperMaterial } from './papercraft/lib/paperkit-3d.js';

export const performanceEnd = 4.75;
const walkStart = .72;
const walkEnd = 1.96;
const turnEnd = 2.38;
const raiseStart = 2.64;
const raiseEnd = 3.10;
const shutter = 3.47;
const ease = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b);

export function actor(posePrints, printCard, height, heights = {}) {
  const node = new THREE.Group();
  const cards = posePrints.map((image, index) => printCard(image, heights[index] ?? height, .055));
  node.add(...cards);
  return {
    node,
    show(poseIndex, turn = 0) {
      for (const [index, card] of cards.entries()) card.visible = index === poseIndex;
      node.rotation.y = turn;
    }
  };
}

// Change the print while the card passes edge-on, around its own vertical crease.
export function turn(actor, from, to, progress, direction = 1) {
  const front = progress < .5;
  const angle = (front ? progress : progress - 1) * Math.PI;
  actor.show(front ? from : to, angle * direction);
}

function paperSpark(group) {
  const points = [[0,.18],[.042,.051],[.16,0],[.042,-.042],[0,-.17],[-.042,-.042],[-.16,0],[-.042,.051]];
  const shape = new THREE.Shape(points.map(([x,y]) => new THREE.Vector2(x,y)));
  const spark = new THREE.Mesh(new THREE.ShapeGeometry(shape), paperMaterial({
    color: '#f9d89b', side: THREE.DoubleSide, emissive: '#ffc475', emissiveIntensity: .56
  }));
  spark.visible = false;
  group.add(spark);
  return spark;
}

export function choreograph({ group, girl, boy, girlStand, boyStand, route, focus, focusMix = 0, tempo = 1 }) {
  const spark = paperSpark(group);
  const point = new THREE.Vector3();
  return {
    stopFlash() { spark.visible = false; },
    update(elapsed) {
      const t = elapsed * tempo;
      const [x,z] = route(ease(walkStart,walkEnd,t));
      girlStand.group.position.set(x,.027,z);
      if (t < walkStart) {
        turn(girl,0,1,ease(.30,walkStart,t),1);
      } else if (t < walkEnd) {
        girl.show(1 + Math.floor((t-walkStart)/.245)%2);
      } else {
        turn(girl,2,3,ease(walkEnd,turnEnd,t),-1);
      }

      turn(boy,0,1,ease(raiseStart,raiseEnd,t),-1);
      const boyAt = boyStand.group.position;
      focus.set(THREE.MathUtils.lerp(x,boyAt.x,focusMix),2.36,THREE.MathUtils.lerp(z,boyAt.z,focusMix));

      // The exposure is a small mark at the camera, on one beat.
      const ping = t - shutter;
      spark.visible = ping >= 0 && ping < .17;
      if (spark.visible) {
        spark.position.copy(group.worldToLocal(boyStand.group.localToWorld(point.set(.72,2.03,.16))));
        spark.rotation.y = boyStand.group.rotation.y;
      }
    }
  };
}
