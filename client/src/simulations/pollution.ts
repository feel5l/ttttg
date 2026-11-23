import * as THREE from 'three';
import { box, cylinder, platform, smallPlant, sphere, type SceneContents } from './common';

export function createPollution(scene: THREE.Scene): SceneContents {
  platform(scene, '#a4bc89');
  const water = box(8.5, .16, 2.2, '#6dc4cc', 0, .04, .8); scene.add(water);
  const factory = new THREE.Group(); factory.position.set(-2.5, 0, -1.4);
  const building = box(2.2, 1.5, 1.4, '#c19a75', 0, .75, 0);
  factory.add(building, box(2.3, .15, 1.5, '#957159', 0, 1.54, 0), cylinder(.2, .25, 2.5, '#8d8275', .7, 2, -.25));
  for (let i = 0; i < 3; i++) factory.add(box(.35, .35, .06, '#bee0d7', -.7 + i * .55, .9, .74));
  scene.add(factory);
  [[1.4, -1.3], [3.1, -1.5], [3, 2.1]].forEach(([x, z]) => scene.add(smallPlant(x, z).group));
  const smoke = new THREE.Group();
  const clouds: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const cloud = sphere(.23 + .06 * i, '#a3a8a1', 0, 0, 0);
    cloud.material.transparent = true; cloud.material.opacity = .66;
    clouds.push(cloud); smoke.add(cloud);
  }
  scene.add(smoke);
  const waste = new THREE.Group();
  const items: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[] = [];
  for (let i = 0; i < 7; i++) {
    const item = box(.3, .15, .22, i % 2 ? '#a27353' : '#d6bd80', -2.5 + i * .85, .16, .6 + (i % 2) * .6);
    item.rotation.y = i * .7;
    items.push(item); waste.add(item);
  }
  scene.add(waste);
  const marker = new THREE.Mesh(new THREE.TorusGeometry(.5, .07, 8, 32), new THREE.MeshBasicMaterial({ color: '#f1be4f' }));
  marker.rotation.x = Math.PI / 2; scene.add(marker);
  return { update(state, seconds) {
    factory.visible = state.factoryVisible;
    water.visible = state.waterVisible;
    smoke.visible = state.smokeVisible;
    waste.visible = state.wasteVisible;
    water.material.color.set(state.wasteVisible ? '#8b9e7d' : '#6dc4cc');
    building.material.emissive.set(state.highlight === 'factory' ? '#9d6d1f' : '#000000');
    building.material.emissiveIntensity = state.highlight === 'factory' ? .8 : 0;
    items.forEach(item => { item.material.emissive.set(state.highlight === 'waste' ? '#9d6d1f' : '#000000'); item.material.emissiveIntensity = state.highlight === 'waste' ? .8 : 0; });
    marker.visible = state.highlight !== 'none';
    marker.position.set(state.highlight === 'factory' ? -2.5 : 0, state.highlight === 'factory' ? 1.78 : .25, state.highlight === 'factory' ? -1.4 : .8);
    clouds.forEach((cloud, i) => { const t = (seconds * .25 + i * .37) % 2; cloud.position.set(-1.8 + t * .4, 3.3 + t * .8, -1.65); });
  } };
}
