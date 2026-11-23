import * as THREE from 'three';
import { cylinder, material, platform, smallPlant, sphere, tallTree, type SceneContents } from './common';

export function createForest(scene: THREE.Scene): SceneContents {
  platform(scene, '#a3bd82');
  const trees = new THREE.Group();
  [[-2, -.3], [.7, -.1], [2.8, -1.05]].forEach(([x, z], i) => trees.add(tallTree(x, z, 2.5 + i * .25)));
  scene.add(trees);
  const plants = [[-2, .5], [.8, .6], [2.7, -.25], [-.5, 1.8]].map(([x, z]) => smallPlant(x, z));
  plants.forEach(plant => scene.add(plant.group));
  const patches = [-2, .7, 2.8].map((x, i) => {
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: '#314c38', transparent: true, opacity: .28, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x + .25, -.095, [-.05, .15, -.8][i]);
    scene.add(shadow); return shadow;
  });
  const sun = sphere(.42, '#e9b955', -3.4, 5.2, -1.6);
  sun.material.emissive.set('#e9a523'); sun.material.emissiveIntensity = .45; scene.add(sun);
  const rays = [-2, .7, 2.8].map((x, i) => {
    const ray = cylinder(.06, .15, 4.2, '#f5d980', x, 2.25, [-.3, -.1, -1.05][i]);
    ray.material.transparent = true; ray.material.opacity = .22; ray.material.depthWrite = false;
    ray.castShadow = false;
    scene.add(ray); return ray;
  });
  return { update(state) {
    trees.visible = state.treesVisible;
    const dim = state.treesVisible ? state.shadow / 100 : 0;
    patches.forEach(shadow => { shadow.visible = state.treesVisible; shadow.material.opacity = .48 * dim; });
    rays.forEach(ray => { ray.material.opacity = .36 - .23 * dim; });
    plants.forEach(({ leaves }) => leaves.forEach(leaf => leaf.material.color.set('#82cf63').lerp(new THREE.Color('#3e7244'), dim * .85)));
  } };
}
