import * as THREE from 'three';
import { box, branch, cylinder, material, sphere, type SceneContents } from './common';

export function createRoots(scene: THREE.Scene): SceneContents {
  const soil = box(7.2, 2.35, 4.3, '#a8794e', 0, -1.15, 0);
  soil.material.transparent = true;
  soil.material.opacity = .88;
  scene.add(soil);
  const grass = box(7.2, .15, 4.3, '#89ad72', 0, .06, 0);
  scene.add(grass);
  scene.add(cylinder(.2, .3, 2.35, '#806044', 0, 1.25, 0));
  const canopy = sphere(1.1, '#5b9d60', 0, 2.55, 0); canopy.scale.set(1.45, .8, 1);
  scene.add(canopy);
  const rockGeometry = new THREE.DodecahedronGeometry(.88, 0);
  const rockLeft = new THREE.Mesh(rockGeometry, material('#8c9188'));
  const rockRight = new THREE.Mesh(rockGeometry, material('#a4a89d'));
  rockLeft.scale.set(.68, 1.05, .85); rockRight.scale.set(.68, 1.05, .85);
  rockLeft.position.set(-.42, -1.35, .75); rockRight.position.set(.42, -1.35, .75);
  rockLeft.castShadow = rockRight.castShadow = true;
  scene.add(rockLeft, rockRight);
  const paths: [number[], number[]][] = [
    [[0, 0, .8], [0, -.9, .8]], [[0, -.85, .8], [0, -1.8, .8]],
    [[-.03, -.35, .8], [-.85, -1.1, .9]], [[-.85, -1.1, .9], [-1.42, -1.65, .9]],
    [[.04, -.4, .8], [.85, -.9, .9]], [[.85, -.9, .9], [1.55, -1.4, .9]],
    [[0, -1.55, .8], [.55, -2.08, .9]], [[0, -1.4, .8], [-.5, -2.05, .9]],
  ];
  const roots = paths.map(([a, b]) => {
    const start = new THREE.Vector3(...a as [number, number, number]);
    const end = new THREE.Vector3(...b as [number, number, number]);
    const mesh = branch(start, end, .09, '#e7c887');
    scene.add(mesh); return { mesh, start, end };
  });
  const intervals = [[0, .3], [.3, .6], [.16, .48], [.48, .8], [.16, .48], [.48, .8], [.57, .9], [.57, .9]];
  return { update(state) {
    const p = state.progress / 100;
    soil.visible = state.soilVisible;
    rockLeft.position.x = -.42 - p * .32;
    rockRight.position.x = .42 + p * .32;
    roots.forEach(({ mesh, start, end }, i) => {
      const [begin, finish] = intervals[i];
      const amount = THREE.MathUtils.clamp((p - begin) / (finish - begin), 0, 1);
      mesh.visible = amount > .01;
      mesh.scale.y = Math.max(.001, amount);
      mesh.position.copy(start).lerp(end, amount / 2);
    });
  } };
}
