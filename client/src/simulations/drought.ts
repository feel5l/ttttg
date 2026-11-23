import * as THREE from 'three';
import { box, platform, smallPlant, sphere, type SceneContents } from './common';

export function createDrought(scene: THREE.Scene): SceneContents {
  const ground = box(9, .35, 6, '#8bb278', 0, -.28, 0);
  scene.add(ground);
  const lakebed = box(3.1, .08, 2.7, '#bd9d6d', -.9, -.07, .15); scene.add(lakebed);
  const water = box(3, .19, 2.5, '#67c1c8', -.9, .06, .15); scene.add(water);
  const plants = [[-3, -1.4], [1.9, -1.3], [2.8, .2], [1.6, 1.7]].map(([x, z]) => smallPlant(x, z));
  plants.forEach(p => scene.add(p.group));
  const cracks = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const crack = box(.42 + (i % 3) * .12, .018, .035, '#846a4f', -3.8 + (i % 7) * 1.1, -.095, -2.25 + Math.floor(i / 7) * 4.5);
    crack.rotation.y = (i % 3 - 1) * .5;
    cracks.add(crack);
  }
  scene.add(cracks);
  const animal = new THREE.Group();
  const body = sphere(.25, '#af8c6d', 0, .3, 0); body.scale.set(1.6, .8, .7);
  const head = sphere(.15, '#c6a17e', -.43, .42, 0);
  animal.add(body, head); scene.add(animal);
  return { update(state) {
    const p = state.progress / 100;
    ground.material.color.set('#8bb278').lerp(new THREE.Color('#cba879'), p);
    water.scale.set(1 - .73 * p, 1 - .7 * p, 1 - .65 * p);
    water.position.y = .06 - .06 * p;
    plants.forEach(({ group, leaves }) => {
      group.rotation.z = -.48 * p;
      leaves.forEach(leaf => leaf.material.color.set('#58a45d').lerp(new THREE.Color('#b99b57'), p));
    });
    cracks.visible = p > .2;
    cracks.children.forEach((crack, i) => { crack.visible = p > .2 + i * .035; });
    animal.position.set(1.1 + 1.8 * p, 0, 1.05);
  } };
}
