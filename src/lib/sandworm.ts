import * as THREE from 'three';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function loadSandworm(signal: AbortSignal) {
  const response = await fetch('/models/arrakis-sandworm.glb', { signal });
  if (!response.ok) throw new Error('Sandworm model could not be loaded');
  const model = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  const sculpt = model.scene.getObjectByName('portfolio_sandworm');
  if (!(sculpt instanceof THREE.Mesh)) throw new Error('Sandworm mesh is missing');

  const worm = new THREE.Group();
  // Sculta's export is Y-up. The shader uses +X at the mouth.
  sculpt.geometry.applyMatrix4(new THREE.Matrix4().set(
    0, 1, 0, 0,
    0, 0, 1, 0,
    1, 0, 0, 0,
    0, 0, 0, 1
  ));
  const position = sculpt.geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  const skin = new THREE.Color('#846549');
  const throat = new THREE.Color('#120b09');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const angle = Math.atan2(z, y);
    const radius = Math.hypot(y, z);
    // Break the symmetry of the revolved sculpt with overlapping annuli
    // and a fluted collar. Bake these once, before the scroll deformation.
    const collar = THREE.MathUtils.smoothstep(x, -4.8, -.15);
    const interior = x > -2.15 ? 1 - THREE.MathUtils.smoothstep(radius, 1.1, 1.43) : 0;
    const flute = Math.sin(angle * 13 + .4 * Math.sin(x * 3));
    const ring = Math.cos((x + .1) * Math.PI / .6 + .32 * Math.sin(angle * 5));
    const ridge = THREE.MathUtils.smoothstep(-.85, .75, ring);
    const flare = 1 + collar * (.32 + .045 * Math.cos(angle * 3) + .028 * flute);
    const scale = flare * (1 + (1 - collar) * (.115 * ridge + .023 * flute));
    position.setXYZ(i, x + collar * (.13 * Math.cos(angle * 3) + .065 * flute) * radius,
      y * scale, z * scale);
    const weathering = .38 + .75 * ridge + .13 * flute + .08 * Math.sin(7 * angle + x);
    color.copy(skin).multiplyScalar(weathering).lerp(throat, interior);
    color.toArray(colors, i * 3);
  }
  sculpt.geometry.computeVertexNormals();
  sculpt.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  (Array.isArray(sculpt.material) ? sculpt.material : [sculpt.material]).forEach(material => material.dispose());
  sculpt.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  worm.add(sculpt);

  // Bake the teeth into one draw, in body coordinates, so every detail can
  // follow the same surface deformation without separate moving segments.
  const toothSource = new THREE.ConeGeometry(.038, .78, 3);
  const tooth = toothSource.toNonIndexed();
  toothSource.dispose();
  const basePositions = tooth.attributes.position, baseNormals = tooth.attributes.normal;
  const teethPositions = new Float32Array(basePositions.count * 180 * 3);
  const teethNormals = new Float32Array(teethPositions.length);
  const dummy = new THREE.Object3D(), direction = new THREE.Vector3(), point = new THREE.Vector3();
  const normalMatrix = new THREE.Matrix3();
  for (let i = 0; i < 180; i++) {
    const row = Math.floor(i / 60), angle = (i % 60 + row * .5) / 60 * Math.PI * 2;
    const radius = 1.38 - row * .23 + .06 * Math.cos(angle * 3);
    dummy.position.set(-.17 - row * .38 + .12 * Math.cos(angle * 3), Math.cos(angle) * radius, Math.sin(angle) * radius);
    dummy.scale.y = 1 + .23 * Math.sin(i * 93.7);
    direction.set(-.42, -Math.cos(angle), -Math.sin(angle)).normalize();
    dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    dummy.updateMatrix(); normalMatrix.getNormalMatrix(dummy.matrix);
    for (let j = 0; j < basePositions.count; j++) {
      point.fromBufferAttribute(basePositions, j).applyMatrix4(dummy.matrix);
      teethPositions.set([point.x, point.y, point.z], (i * basePositions.count + j) * 3);
      point.fromBufferAttribute(baseNormals, j).applyMatrix3(normalMatrix).normalize();
      teethNormals.set([point.x, point.y, point.z], (i * basePositions.count + j) * 3);
    }
  }
  tooth.dispose();
  const teeth = new THREE.BufferGeometry();
  teeth.setAttribute('position', new THREE.BufferAttribute(teethPositions, 3));
  teeth.setAttribute('normal', new THREE.BufferAttribute(teethNormals, 3));
  worm.add(new THREE.Mesh(teeth, new THREE.MeshStandardMaterial({ color: '#e0bb86', roughness: 1 })));
  return worm;
}
