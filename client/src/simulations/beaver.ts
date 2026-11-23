import * as THREE from 'three';
import { box, branch, cylinder, platform, sphere, type SceneContents } from './common';

export function createBeaver(scene: THREE.Scene): SceneContents {
  platform(scene, '#a5bc88');
  const riverbed = box(8.5, .12, 2.55, '#a98e6c', 0, -.04, 0);
  scene.add(riverbed);
  const upstream = box(4.1, .18, 2.4, '#5eb6c1', -2.12, .08, 0);
  const downstream = box(4.1, .18, 2.4, '#70c5ce', 2.12, .08, 0);
  scene.add(upstream, downstream);

  // Each log is its own mesh: the progress slider reveals them one at a time.
  const logs: THREE.Mesh[] = [];
  for (let i = 0; i < 15; i++) {
    const row = Math.floor(i / 5);
    const z = (i % 5 - 2) * .43;
    const y = .17 + row * .23;
    const log = branch(new THREE.Vector3(-.27, y, z - .2), new THREE.Vector3(.3, y + .08, z + .2), .13, i % 2 ? '#88603e' : '#a7754b');
    logs.push(log);
    scene.add(log);
  }
  // A simple symbolic animal, not the separately generated Meshy asset.
  const animal = new THREE.Group();
  animal.position.set(1.2, 0, -1.8);
  const body = sphere(.55, '#916241', 0, .47, 0); body.scale.set(1.4, .8, .75);
  const head = sphere(.32, '#a06c47', -.65, .55, 0);
  const nose = sphere(.07, '#563d32', -.91, .53, .02);
  const ear = sphere(.10, '#79543d', -.61, .83, -.11);
  const tail = sphere(.3, '#70513a', .9, .18, 0); tail.scale.set(1.45, .25, .68);
  animal.add(body, head, nose, ear, tail);
  scene.add(animal);

  const dots: THREE.Mesh[] = [];
  for (let i = 0; i < 15; i++) {
    const dot = sphere(.065, '#e6fbf7', 0, .24, 0);
    dots.push(dot); scene.add(dot);
  }
  let distance = 0;
  let previousSeconds = 0;
  return { update(state, seconds) {
    const p = state.progress / 100;
    const delta = Math.max(0, Math.min(.1, seconds - previousSeconds));
    previousSeconds = seconds;
    // A symbolic flow indicator, deliberately slower as the dam appears.
    // This is not a fluid-dynamics simulation or a physical measurement.
    distance += delta * (.75 - .55 * p);
    logs.forEach((log, i) => {
      const amount = THREE.MathUtils.clamp(p * logs.length - i, 0, 1);
      log.visible = amount > .01;
      log.scale.setScalar(Math.max(.01, amount));
    });
    upstream.scale.y = 1 + p * 2.1;
    upstream.position.y = .08 + p * .18;
    dots.forEach((dot, i) => {
      const phase = ((distance + i * .56) % 7.8) - 3.9;
      dot.position.set(phase, phase < 0 ? .2 + p * .38 : .2, (i % 5 - 2) * .44);
    });
  } };
}
