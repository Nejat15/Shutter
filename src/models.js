// Photo-scanned furniture from Poly Haven (CC0), shipped as meshopt-compressed GLB beside the page.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { dress } from './textures.js';

export const NAMES = ['Rockingchair_01', 'ArmChair_01', 'Sofa_01', 'GothicCabinet_01', 'GothicBed_01', 'GothicCommode_01', 'ClassicNightstand_01', 'ClassicConsole_01', 'vintage_cabinet_01', 'dining_table', 'WoodenTable_01', 'painted_wooden_chair_01', 'wooden_bookshelf_worn', 'old_bed_frame', 'vintage_wooden_drawer_01', 'Chandelier_02', 'brass_candleholders', 'vintage_oil_lamp', 'Lantern_01', 'vintage_grandfather_clock_01', 'mantel_clock_01', 'Camera_01', 'ornate_mirror_01', 'fancy_picture_frame_01', 'tea_set_01', 'wooden_crate_01', 'wine_barrel_01', 'chess_set', 'book_encyclopedia_set_01', 'large_iron_gate', 'boulder_01', 'creature_head', 'mannequin'];
export const LIB = {};
const TINT = { Sofa_01: .58, ArmChair_01: .6, GothicBed_01: .82, old_bed_frame: .8, painted_wooden_chair_01: .62, mannequin: .62 }; // years of dust on pale cloth

export async function loadModels(onEach) {
  const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), seen = new Set();
  // the hosted page ships every model inside one script; loose .glb files are the fallback
  const pack = await new Promise(r => { const t = document.createElement('script'); t.src = 'models/pack.js'; t.onload = () => r(self.__MODELS || null); t.onerror = () => r(null); document.head.appendChild(t); });
  const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  await Promise.all(NAMES.map(async n => {
    try {
      const g = pack?.[n] ? await L.parseAsync(bytes(pack[n]), '') : await L.loadAsync('models/' + n + '.glb'), s = g.scene; if (pack) delete pack[n];
      s.traverse(o => {
        if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (o.isSkinnedMesh) { s.userData.skinned = true; o.frustumCulled = false; }
        for (const m of [].concat(o.material)) {
          if (seen.has(m)) continue; seen.add(m); m.shadowSide = THREE.DoubleSide;
          if (/flame/i.test(m.name)) m.visible = false; // nothing burns until you light it
          if (TINT[n]) m.color.multiplyScalar(TINT[n]);
          if (m.map) m.map.anisotropy = 8;
          if (!m.transparent && m.alphaTest === 0 && !m.transmission) dress(m, .45);
          else m.depthWrite = !m.transparent || m.opacity > .9;
        }
      });
      s.updateMatrixWorld(true); s.userData.box = new THREE.Box3().setFromObject(s); LIB[n] = s;
    } catch (e) { console.warn('model ' + n + ' did not load', e); }
    onEach?.();
  }));
}
