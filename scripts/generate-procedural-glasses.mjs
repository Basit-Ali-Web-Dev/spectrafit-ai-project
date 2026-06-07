import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

class NodeFileReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.({ target: this });
    this.onload?.({ target: this });
  }

  async readAsDataURL(blob) {
    const buffer = Buffer.from(await blob.arrayBuffer());
    const mime = blob.type || "application/octet-stream";
    this.result = `data:${mime};base64,${buffer.toString("base64")}`;
    this.onloadend?.({ target: this });
    this.onload?.({ target: this });
  }
}

globalThis.FileReader = globalThis.FileReader ?? NodeFileReader;

const OUTPUT_DIR = resolve("public/models");

const materialCache = new Map();

function material(name, color, options = {}) {
  const key = JSON.stringify([name, color, options]);
  if (materialCache.has(key)) return materialCache.get(key);

  const mat = new THREE.MeshStandardMaterial({
    name,
    color,
    roughness: options.roughness ?? 0.42,
    metalness: options.metalness ?? 0.08,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: THREE.DoubleSide,
    depthWrite: options.depthWrite ?? !options.transparent,
  });

  materialCache.set(key, mat);
  return mat;
}

function addBox(group, name, position, scale, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  group.add(mesh);
  return mesh;
}

function addSphere(group, name, position, scale, mat, segments = 24) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, segments), mat);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  group.add(mesh);
  return mesh;
}

function addCylinderBetween(group, name, start, end, radius, mat, radialSegments = 18) {
  const startVec = new THREE.Vector3(...start);
  const endVec = new THREE.Vector3(...end);
  const mid = startVec.clone().add(endVec).multiplyScalar(0.5);
  const direction = endVec.clone().sub(startVec);
  const length = direction.length();
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, radialSegments),
    mat
  );
  mesh.name = name;
  mesh.position.copy(mid);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );
  group.add(mesh);
  return mesh;
}

function addOvalLens(group, name, x, rx, ry, lensMat, rimMat, rimThickness = 0.032) {
  const lensShape = new THREE.Shape();
  lensShape.absellipse(0, 0, rx * 0.92, ry * 0.92, 0, Math.PI * 2, false);
  const lens = new THREE.Mesh(new THREE.ShapeGeometry(lensShape, 48), lensMat);
  lens.name = `${name} lens`;
  lens.position.set(x, 0, 0.012);
  group.add(lens);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, rimThickness, 14, 72), rimMat);
  rim.name = `${name} rim`;
  rim.position.set(x, 0, 0);
  rim.scale.set(rx, ry, 1);
  group.add(rim);

  return { lens, rim };
}

function addRectangleLens(group, name, x, width, height, lensMat, rimMat, rim = 0.034) {
  addBox(group, `${name} lens`, [x, 0, 0.012], [width, height, 0.012], lensMat);
  addBox(group, `${name} top rim`, [x, height / 2, 0], [width + rim, rim, 0.055], rimMat);
  addBox(group, `${name} bottom rim`, [x, -height / 2, 0], [width + rim, rim, 0.055], rimMat);
  addBox(group, `${name} inner rim`, [x - width / 2, 0, 0], [rim, height + rim, 0.055], rimMat);
  addBox(group, `${name} outer rim`, [x + width / 2, 0, 0], [rim, height + rim, 0.055], rimMat);
}

function addTemples(group, mat, hingeX = 0.72, y = 0.02, z = 0, flare = 0.2) {
  addSphere(group, "left hinge", [-hingeX, y, z], [0.045, 0.045, 0.045], mat);
  addSphere(group, "right hinge", [hingeX, y, z], [0.045, 0.045, 0.045], mat);
  addCylinderBetween(group, "left temple", [-hingeX, y, z], [-hingeX - flare, y + 0.06, -0.78], 0.028, mat);
  addCylinderBetween(group, "right temple", [hingeX, y, z], [hingeX + flare, y + 0.06, -0.78], 0.028, mat);
  addCylinderBetween(group, "left temple tip", [-hingeX - flare, y + 0.06, -0.78], [-hingeX - flare * 0.75, y - 0.09, -1.08], 0.022, mat);
  addCylinderBetween(group, "right temple tip", [hingeX + flare, y + 0.06, -0.78], [hingeX + flare * 0.75, y - 0.09, -1.08], 0.022, mat);
}

function addNosePads(group, mat) {
  addSphere(group, "left nose pad", [-0.11, -0.12, 0.07], [0.045, 0.075, 0.018], mat, 18);
  addSphere(group, "right nose pad", [0.11, -0.12, 0.07], [0.045, 0.075, 0.018], mat, 18);
}

function makeCrystalClearOptical() {
  const group = new THREE.Group();
  const silver = material("brushed silver", "#c7d2de", { metalness: 0.35, roughness: 0.28 });
  const lens = material("clear lens", "#dff7ff", {
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    roughness: 0.12,
  });
  const pad = material("soft nose pad", "#f4fbff", { transparent: true, opacity: 0.64, depthWrite: false });

  addRectangleLens(group, "left", -0.38, 0.56, 0.36, lens, silver, 0.024);
  addRectangleLens(group, "right", 0.38, 0.56, 0.36, lens, silver, 0.024);
  addCylinderBetween(group, "fine bridge", [-0.16, 0.02, 0.02], [0.16, 0.02, 0.02], 0.022, silver);
  addTemples(group, silver, 0.72, 0.03, 0.01, 0.17);
  addNosePads(group, pad);
  return group;
}

function makeNeonSportWrap() {
  const group = new THREE.Group();
  const graphite = material("matte graphite sport frame", "#0f172a", {
    roughness: 0.34,
    metalness: 0.12,
  });
  const cyan = material("electric cyan sport trim", "#22d3ee", {
    roughness: 0.2,
    metalness: 0.08,
  });
  const lensMat = material("blue mirrored sport lens", "#38bdf8", {
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    roughness: 0.08,
  });
  const pad = material("clear sport nose pad", "#f8fbff", {
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  function addSportLens(name, side) {
    const shape = new THREE.Shape();
    const sx = side;
    shape.moveTo(sx * 0.18, 0.13);
    shape.bezierCurveTo(sx * 0.34, 0.22, sx * 0.63, 0.2, sx * 0.78, 0.08);
    shape.lineTo(sx * 0.68, -0.18);
    shape.bezierCurveTo(sx * 0.48, -0.28, sx * 0.27, -0.22, sx * 0.17, -0.05);
    shape.lineTo(sx * 0.18, 0.13);

    const lens = new THREE.Mesh(new THREE.ShapeGeometry(shape, 56), lensMat);
    lens.name = `${name} curved sport lens`;
    lens.position.z = 0.02;
    group.add(lens);

    addCylinderBetween(group, `${name} top rim`, [sx * 0.2, 0.15, 0.035], [sx * 0.77, 0.09, 0.035], 0.026, graphite);
    addCylinderBetween(group, `${name} bottom rim`, [sx * 0.2, -0.08, 0.025], [sx * 0.68, -0.2, 0.025], 0.02, graphite);
    addCylinderBetween(group, `${name} outer rim`, [sx * 0.76, 0.08, 0.035], [sx * 0.69, -0.18, 0.025], 0.025, graphite);
    addCylinderBetween(group, `${name} cyan highlight`, [sx * 0.28, 0.19, 0.06], [sx * 0.67, 0.16, 0.06], 0.012, cyan);
  }

  addSportLens("left", -1);
  addSportLens("right", 1);
  addCylinderBetween(group, "arched nose bridge", [-0.18, 0.08, 0.045], [0.18, 0.08, 0.045], 0.028, graphite);
  addCylinderBetween(group, "lower bridge", [-0.1, -0.07, 0.035], [0.1, -0.07, 0.035], 0.018, graphite);
  addBox(group, "left hinge block", [-0.82, 0.05, 0.015], [0.07, 0.15, 0.08], graphite);
  addBox(group, "right hinge block", [0.82, 0.05, 0.015], [0.07, 0.15, 0.08], graphite);
  addTemples(group, graphite, 0.84, 0.08, 0, 0.22);
  addNosePads(group, pad);
  return group;
}

function makeBrowlineTitan() {
  const group = new THREE.Group();
  const charcoal = material("charcoal brow", "#0f172a", { roughness: 0.35, metalness: 0.08 });
  const gold = material("warm titanium", "#d7a441", { metalness: 0.28, roughness: 0.26 });
  const lens = material("warm clear lens", "#eef7ff", {
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    roughness: 0.1,
  });
  const pad = material("clear pad", "#ffffff", { transparent: true, opacity: 0.58, depthWrite: false });

  addOvalLens(group, "left", -0.38, 0.31, 0.28, lens, gold, 0.018);
  addOvalLens(group, "right", 0.38, 0.31, 0.28, lens, gold, 0.018);
  addBox(group, "left brow", [-0.38, 0.29, 0.03], [0.66, 0.08, 0.07], charcoal);
  addBox(group, "right brow", [0.38, 0.29, 0.03], [0.66, 0.08, 0.07], charcoal);
  addCylinderBetween(group, "gold bridge", [-0.13, 0.08, 0.02], [0.13, 0.08, 0.02], 0.025, gold);
  addTemples(group, charcoal, 0.72, 0.13, 0, 0.18);
  addNosePads(group, pad);
  return group;
}

function makeRimlessAir() {
  const group = new THREE.Group();
  const skyMetal = material("sky titanium", "#60a5fa", { metalness: 0.22, roughness: 0.22 });
  const lens = material("rimless air lens", "#f0fbff", {
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    roughness: 0.06,
  });
  const pad = material("air pad", "#ffffff", { transparent: true, opacity: 0.62, depthWrite: false });

  addOvalLens(group, "left", -0.35, 0.3, 0.27, lens, skyMetal, 0.004);
  addOvalLens(group, "right", 0.35, 0.3, 0.27, lens, skyMetal, 0.004);
  addCylinderBetween(group, "minimal bridge", [-0.12, 0.04, 0.035], [0.12, 0.04, 0.035], 0.018, skyMetal);
  addCylinderBetween(group, "left lower connector", [-0.18, -0.06, 0.03], [-0.03, -0.1, 0.03], 0.012, skyMetal);
  addCylinderBetween(group, "right lower connector", [0.18, -0.06, 0.03], [0.03, -0.1, 0.03], 0.012, skyMetal);
  addTemples(group, skyMetal, 0.66, 0.02, 0, 0.14);
  addNosePads(group, pad);
  return group;
}

function makeBlueLightRectangle() {
  const group = new THREE.Group();
  const navy = material("midnight acetate", "#172554", { roughness: 0.34, metalness: 0.02 });
  const teal = material("teal hinge accent", "#14b8a6", { roughness: 0.22, metalness: 0.06 });
  const lens = material("blue light lens", "#bfdbfe", {
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    roughness: 0.1,
  });

  addRectangleLens(group, "left", -0.39, 0.58, 0.34, lens, navy, 0.04);
  addRectangleLens(group, "right", 0.39, 0.58, 0.34, lens, navy, 0.04);
  addCylinderBetween(group, "bridge", [-0.13, 0.03, 0.025], [0.13, 0.03, 0.025], 0.03, navy);
  addBox(group, "left teal hinge", [-0.72, 0.03, 0.04], [0.09, 0.13, 0.08], teal);
  addBox(group, "right teal hinge", [0.72, 0.03, 0.04], [0.09, 0.13, 0.08], teal);
  addTemples(group, navy, 0.76, 0.03, 0, 0.18);
  return group;
}

function makeSunsetShield() {
  const group = new THREE.Group();
  const violet = material("polished violet frame", "#6d28d9", {
    roughness: 0.26,
    metalness: 0.1,
  });
  const amber = material("warm amber sun lens", "#fb923c", {
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    roughness: 0.08,
  });
  const magenta = material("magenta temple accent", "#d946ef", {
    roughness: 0.22,
    metalness: 0.08,
  });
  const gold = material("sunset bridge metal", "#f59e0b", {
    roughness: 0.24,
    metalness: 0.22,
  });
  const pad = material("clear sunset nose pad", "#ffffff", {
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });

  function addAngularSunLens(name, side) {
    const shape = new THREE.Shape();
    const sx = side;
    shape.moveTo(sx * 0.16, 0.18);
    shape.bezierCurveTo(sx * 0.34, 0.32, sx * 0.66, 0.25, sx * 0.78, 0.05);
    shape.bezierCurveTo(sx * 0.73, -0.22, sx * 0.48, -0.34, sx * 0.25, -0.24);
    shape.bezierCurveTo(sx * 0.12, -0.1, sx * 0.08, 0.08, sx * 0.16, 0.18);

    const lens = new THREE.Mesh(new THREE.ShapeGeometry(shape, 56), amber);
    lens.name = `${name} amber angular lens`;
    lens.position.z = 0.02;
    group.add(lens);

    addCylinderBetween(group, `${name} upper rim`, [sx * 0.16, 0.18, 0.04], [sx * 0.77, 0.06, 0.04], 0.028, violet);
    addCylinderBetween(group, `${name} lower rim`, [sx * 0.22, -0.22, 0.03], [sx * 0.7, -0.18, 0.03], 0.022, violet);
    addCylinderBetween(group, `${name} outer rim`, [sx * 0.77, 0.05, 0.04], [sx * 0.7, -0.18, 0.03], 0.028, violet);
    addCylinderBetween(group, `${name} magenta brow flash`, [sx * 0.28, 0.26, 0.06], [sx * 0.62, 0.2, 0.06], 0.014, magenta);
  }

  addAngularSunLens("left", -1);
  addAngularSunLens("right", 1);
  addCylinderBetween(group, "gold double bridge upper", [-0.16, 0.1, 0.05], [0.16, 0.1, 0.05], 0.024, gold);
  addCylinderBetween(group, "gold double bridge lower", [-0.11, -0.02, 0.045], [0.11, -0.02, 0.045], 0.016, gold);
  addBox(group, "left violet hinge", [-0.82, 0.04, 0.015], [0.07, 0.14, 0.08], violet);
  addBox(group, "right violet hinge", [0.82, 0.04, 0.015], [0.07, 0.14, 0.08], violet);
  addTemples(group, violet, 0.84, 0.08, 0, 0.2);
  addNosePads(group, pad);
  return group;
}

function makeCatEyeMuse() {
  const group = new THREE.Group();
  const rose = material("rose acetate", "#be185d", { roughness: 0.32, metalness: 0.04 });
  const gold = material("warm hinge metal", "#f0b44d", { roughness: 0.26, metalness: 0.24 });
  const lens = material("soft rose clear lens", "#fce7f3", {
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    roughness: 0.08,
  });
  const pad = material("rose nose pad", "#ffffff", { transparent: true, opacity: 0.6, depthWrite: false });

  addOvalLens(group, "left", -0.38, 0.3, 0.24, lens, rose, 0.026);
  addOvalLens(group, "right", 0.38, 0.3, 0.24, lens, rose, 0.026);
  addCylinderBetween(group, "left lifted brow", [-0.62, 0.13, 0.035], [-0.82, 0.3, 0.035], 0.034, rose);
  addCylinderBetween(group, "right lifted brow", [0.62, 0.13, 0.035], [0.82, 0.3, 0.035], 0.034, rose);
  addCylinderBetween(group, "left top rim lift", [-0.58, 0.18, 0.03], [-0.18, 0.18, 0.03], 0.024, rose);
  addCylinderBetween(group, "right top rim lift", [0.58, 0.18, 0.03], [0.18, 0.18, 0.03], 0.024, rose);
  addCylinderBetween(group, "gold bridge", [-0.13, 0.04, 0.035], [0.13, 0.04, 0.035], 0.024, gold);
  addTemples(group, rose, 0.82, 0.16, 0, 0.18);
  addNosePads(group, pad);
  return group;
}

function makeSpectraAvatar() {
  const group = new THREE.Group();
  const skin = material("warm studio face", "#f3c7a6", {
    roughness: 0.46,
    metalness: 0.02,
  });
  const hair = material("soft charcoal hair", "#111827", {
    roughness: 0.38,
    metalness: 0.02,
  });
  const orange = material("spectrafit orange accent", "#ff5a00", {
    roughness: 0.28,
    metalness: 0.08,
  });
  const cyan = material("scan cyan glass", "#22d3ee", {
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    roughness: 0.08,
  });
  const black = material("avatar optical frame", "#020617", {
    roughness: 0.32,
    metalness: 0.08,
  });
  const white = material("studio white", "#f8fafc", {
    roughness: 0.35,
    metalness: 0.04,
  });

  addSphere(group, "head", [0, 0.16, 0], [0.44, 0.52, 0.4], skin, 40);
  addSphere(group, "hair cap", [0, 0.52, -0.02], [0.46, 0.2, 0.38], hair, 32);
  addSphere(group, "left ear", [-0.43, 0.15, 0], [0.07, 0.12, 0.04], skin, 20);
  addSphere(group, "right ear", [0.43, 0.15, 0], [0.07, 0.12, 0.04], skin, 20);
  addSphere(group, "neck", [0, -0.38, -0.02], [0.16, 0.18, 0.14], skin, 24);
  addSphere(group, "shoulders", [0, -0.72, -0.06], [0.72, 0.22, 0.22], white, 32);
  addSphere(group, "orange collar glow", [0, -0.55, 0.02], [0.34, 0.06, 0.06], orange, 24);

  addBox(group, "left avatar lens", [-0.18, 0.18, 0.43], [0.24, 0.14, 0.014], cyan);
  addBox(group, "right avatar lens", [0.18, 0.18, 0.43], [0.24, 0.14, 0.014], cyan);
  addBox(group, "left avatar top rim", [-0.18, 0.255, 0.44], [0.28, 0.018, 0.034], black);
  addBox(group, "right avatar top rim", [0.18, 0.255, 0.44], [0.28, 0.018, 0.034], black);
  addBox(group, "left avatar bottom rim", [-0.18, 0.105, 0.44], [0.28, 0.018, 0.034], black);
  addBox(group, "right avatar bottom rim", [0.18, 0.105, 0.44], [0.28, 0.018, 0.034], black);
  addBox(group, "left avatar outer rim", [-0.325, 0.18, 0.44], [0.018, 0.16, 0.034], black);
  addBox(group, "right avatar outer rim", [0.325, 0.18, 0.44], [0.018, 0.16, 0.034], black);
  addBox(group, "left avatar inner rim", [-0.035, 0.18, 0.44], [0.018, 0.16, 0.034], black);
  addBox(group, "right avatar inner rim", [0.035, 0.18, 0.44], [0.018, 0.16, 0.034], black);
  addCylinderBetween(group, "avatar glasses bridge", [-0.04, 0.18, 0.455], [0.04, 0.18, 0.455], 0.012, black);
  addCylinderBetween(group, "left avatar temple", [-0.33, 0.2, 0.42], [-0.48, 0.2, 0.14], 0.014, black);
  addCylinderBetween(group, "right avatar temple", [0.33, 0.2, 0.42], [0.48, 0.2, 0.14], 0.014, black);

  addCylinderBetween(group, "left scan rail", [-0.62, 0.58, -0.16], [-0.18, 0.74, -0.18], 0.012, cyan);
  addCylinderBetween(group, "right scan rail", [0.18, 0.74, -0.18], [0.62, 0.58, -0.16], 0.012, cyan);
  addCylinderBetween(group, "lower orange signal", [-0.44, -0.18, 0.28], [0.44, -0.18, 0.28], 0.012, orange);
  addSphere(group, "left tracking node", [-0.62, 0.58, -0.16], [0.035, 0.035, 0.035], orange, 18);
  addSphere(group, "right tracking node", [0.62, 0.58, -0.16], [0.035, 0.035, 0.035], orange, 18);
  addSphere(group, "center tracking node", [0, 0.74, -0.18], [0.03, 0.03, 0.03], cyan, 18);

  group.rotation.x = -0.05;
  return group;
}

const models = [
  ["crystal-clear-optical.glb", makeCrystalClearOptical],
  ["neon-sport-wrap.glb", makeNeonSportWrap],
  ["browline-titan.glb", makeBrowlineTitan],
  ["rimless-air.glb", makeRimlessAir],
  ["blue-light-rectangle.glb", makeBlueLightRectangle],
  ["sunset-shield.glb", makeSunsetShield],
  ["cat-eye-muse.glb", makeCatEyeMuse],
  ["spectra-ai-avatar.glb", makeSpectraAvatar],
];

async function exportGlb(fileName, createModel) {
  const scene = new THREE.Scene();
  scene.name = fileName.replace(/\.glb$/, "");
  scene.add(createModel());

  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, {
    binary: true,
    onlyVisible: true,
    trs: false,
  });

  const outputPath = resolve(OUTPUT_DIR, fileName);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, Buffer.from(glb));
  console.log(`Generated ${outputPath}`);
}

for (const [fileName, createModel] of models) {
  await exportGlb(fileName, createModel);
}
