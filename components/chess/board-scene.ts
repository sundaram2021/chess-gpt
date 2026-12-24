import {
  BoxGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshPhongMaterial,
  PCFSoftShadowMap, PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer, type Material,
} from "three";
import { createPiece } from "./piece-model";
import type { BoardSquareData } from "@/types/chess";

export interface Position {
  squares: BoardSquareData[];
  selected?: string | null;
  checked?: string | null;
  preview?: boolean;
  lastMove?: { from: string; to: string } | null;
}

export const view = { width: 10.4, height: 8.8, distance: 18, tilt: 38 };

export function createBoardScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  const angle = view.tilt * Math.PI / 180;
  const fov = 360 / Math.PI * Math.atan(view.height / (2 * view.distance));
  const camera = new PerspectiveCamera(fov, view.width / view.height, 1, 40);
  camera.position.set(0, view.distance * Math.cos(angle), view.distance * Math.sin(angle));
  camera.lookAt(0, 0, 0);

  const key = new DirectionalLight(0xfff5e5, 2.25);
  key.position.set(-5, 9, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  key.shadow.normalBias = .015;
  const rim = new DirectionalLight(0xfff8e7, 2);
  rim.position.set(3, 3, -5);
  scene.add(key, rim, new HemisphereLight(0xfffdf5, 0xcdb79d, 1.25));

  function layer(size: number, height: number, y: number, color: number) {
    const mesh = new Mesh(new BoxGeometry(size, height, size), new MeshPhongMaterial({ color }));
    mesh.position.y = y;
    scene.add(mesh);
  }
  layer(8.46, .22, -.17, 0x30251e);
  layer(8.46, .025, -.11, 0xc79c5d);
  layer(8.46, .09, -.057, 0x533f30);
  layer(8.08, .015, -.01, 0xcda868);

  const tile = new BoxGeometry(1, .01, 1);
  const tiles = Array.from({ length: 64 }, (_, i) => {
    const square = new Mesh(tile, new MeshPhongMaterial({ specular: 0x090909 }));
    square.position.set(i % 8 - 3.5, -.005, Math.floor(i / 8) - 3.5);
    square.receiveShadow = true;
    scene.add(square);
    return square;
  });
  const models = new Map<string, Group>();
  const pieces = new Group();
  scene.add(pieces);

  let frame = 0;
  let previousMove: Position["lastMove"];
  function draw({ squares, selected, checked, lastMove, preview }: Position) {
    cancelAnimationFrame(frame);
    pieces.clear();
    const animate = lastMove && previousMove !== undefined && (lastMove.from !== previousMove?.from || lastMove.to !== previousMove.to)
      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    previousMove = lastMove;
    const from = animate ? squares.findIndex(s => s.square === lastMove.from) : -1;
    squares.forEach(({ square, piece, isLight }, i) => {
      const target = tiles[i];
      const last = !preview && (lastMove?.from === square || lastMove?.to === square);
      target.material.color.setHex(
        square === checked ? 0xc85847 : square === selected ? 0xb1cb91 :
        last ? (isLight ? 0xe8d18a : 0xb5a55d) : isLight ? 0xe4d5b9 : 0x557b69
      );
      if (!piece) return;
      const id = piece.color + piece.type;
      if (!models.has(id)) models.set(id, createPiece(piece.type, piece.color));
      const model = models.get(id)!.clone();
      model.userData.square = square;
      pieces.add(model);
      model.position.copy(target.position);
      if (square === selected) model.position.y += .1;
      if (from >= 0 && lastMove?.to === square) {
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / (preview ? 570 : 200)));
          model.position.lerpVectors(tiles[from].position, target.position, t * t * (3 - 2 * t));
          model.position.y += Math.sin(t * Math.PI) * .23;
          renderer.render(scene, camera);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        model.position.copy(tiles[from].position);
        frame = requestAnimationFrame(step);
      }
    });
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(() => {
    const width = Math.min(1600, Math.round(canvas.clientWidth * Math.max(2, devicePixelRatio)));
    if (!width) return;
    renderer.setSize(width, Math.round(width * view.height / view.width), false);
    renderer.render(scene, camera);
  });
  observer.observe(canvas);
  return {
    draw,
    pieceAt(clientX: number, clientY: number): BoardSquareData["square"] | undefined {
      const bounds = canvas.getBoundingClientRect();
      const pointer = new Vector2(
        2 * (clientX - bounds.left) / bounds.width - 1,
        1 - 2 * (clientY - bounds.top) / bounds.height,
      );
      const ray = new Raycaster();
      ray.setFromCamera(pointer, camera);
      const [hit] = ray.intersectObjects(pieces.children);
      return hit?.object.parent?.userData.square;
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      pieces.clear();
      const materials = new Set<Material>();
      for (const root of [scene, ...models.values()]) {
        root.traverse(node => {
          if (node instanceof Mesh) {
            node.geometry.dispose();
            materials.add(node.material);
          }
        });
      }
      materials.forEach(material => material.dispose());
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
