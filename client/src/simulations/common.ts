import * as THREE from 'three';

export type SimulationId = 'beaver' | 'roots' | 'forest' | 'drought' | 'pollution';
export type Highlight = 'none' | 'factory' | 'waste';
export interface SimulationState {
  progress: number;
  soilVisible: boolean;
  treesVisible: boolean;
  shadow: number;
  factoryVisible: boolean;
  waterVisible: boolean;
  smokeVisible: boolean;
  wasteVisible: boolean;
  highlight: Highlight;
}
export interface SceneContents {
  update: (state: SimulationState, seconds: number) => void;
}

export function material(color: THREE.ColorRepresentation, options: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...options });
}
export function box(width: number, height: number, depth: number, color: THREE.ColorRepresentation, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
export function sphere(radius: number, color: THREE.ColorRepresentation, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
export function cylinder(radiusTop: number, radiusBottom: number, height: number, color: THREE.ColorRepresentation, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 12), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
export function branch(a: THREE.Vector3, b: THREE.Vector3, radius: number, color: THREE.ColorRepresentation) {
  const delta = new THREE.Vector3().subVectors(b, a);
  const mesh = cylinder(radius, radius * 1.12, delta.length(), color);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}
export function platform(scene: THREE.Scene, color: THREE.ColorRepresentation = '#8fae78') {
  scene.add(box(9, 0.35, 6, color, 0, -0.28, 0));
}
export function smallPlant(x: number, z: number, color = '#58a45d') {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const stem = cylinder(0.04, 0.055, 0.7, '#567b46', 0, 0.35, 0);
  group.add(stem);
  const leaves: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>[] = [];
  for (const [lx, ly, lz, tilt] of [[-.23, .52, 0, .75], [.22, .65, 0, -.75], [0, .78, .08, 0]]) {
    const leaf = sphere(.22, color, lx, ly, lz);
    leaf.scale.set(.55, 1.4, .35);
    leaf.rotation.z = tilt;
    leaves.push(leaf);
    group.add(leaf);
  }
  return { group, leaves, stem };
}
export function tallTree(x: number, z: number, height = 3) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.add(cylinder(.17, .23, height, '#896345', 0, height / 2, 0));
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.12, 2.25, 8), material('#4e8c5a'));
  crown.position.set(0, height + .5, 0);
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);
  return group;
}
