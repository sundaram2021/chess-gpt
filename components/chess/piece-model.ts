import {
  BoxGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshPhongMaterial,
  Shape, SphereGeometry, Vector2, type BufferGeometry,
} from "three";
import type { PieceType, SideColor } from "@/types/chess";

// Profiles are (radius, height) in board-square units.
function turned(profile: number[][]) {
  return new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 40);
}

function horse() {
  const outline = new Shape();
  outline.moveTo(-.23, .26);
  outline.bezierCurveTo(-.22, .39, .04, .49, -.04, .68);
  outline.lineTo(-.28, .55);
  outline.lineTo(-.37, .64);
  outline.lineTo(-.18, .93);
  outline.lineTo(-.19, 1.06);
  outline.lineTo(-.04, .98);
  outline.bezierCurveTo(.24, .94, .17, .51, .24, .26);
  return new ExtrudeGeometry(outline, {
    depth: .15, bevelThickness: .055, bevelSize: .025, bevelSegments: 5,
  }).translate(.04, 0, -.075);
}

export function createPiece(type: PieceType, color: SideColor) {
  const piece = new Group();
  const finish = new MeshPhongMaterial({
    color: color === "w" ? 0xfff1d6 : 0x252829,
    specular: color === "w" ? 0x655749 : 0x545557,
    shininess: 34,
  });
  function part(geometry: BufferGeometry, y = 0, x = 0, z = 0) {
    const mesh = new Mesh(geometry, finish);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    piece.add(mesh);
    return mesh;
  }
  function ball(radius: number, y: number) {
    return part(new SphereGeometry(radius, 32, 20), y);
  }

  part(turned([
    [0, 0], [.31, 0], [.35, .025], [.355, .075], [.335, .1],
    [.29, .115], [.31, .14], [.3, .18], [.24, .23], [.2, .28], [0, .28],
  ]));
  const neck = { p: .49, r: .56, b: .63, n: .28, q: .72, k: .76 }[type];
  if (type !== "n") {
    const r = type === "r" ? .21 : .115;
    part(turned([
      [0, .19], [.26, .19], [r + .02, neck * .66], [r, neck - .06],
      [.18, neck - .04], [.23, neck], [.22, neck + .04], [0, neck + .04],
    ]));
  }

  switch (type) {
    case "p":
      ball(.195, .69);
      piece.scale.setScalar(.85);
      break;
    case "n":
      part(horse());
      piece.rotation.y = color === "w" ? -.42 : Math.PI - .42;
      break;
    case "r":
      part(turned([[0,.56],[.22,.56],[.29,.64],[.29,.76],[0,.76]]));
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        part(new BoxGeometry(.14,.14,.11), .81, .23 * Math.sin(a), .23 * Math.cos(a)).rotation.y = a;
      }
      break;
    case "b":
      part(turned([[0,.65],[.16,.68],[.2,.79],[.18,.88],[.1,.99],[0,1.08]]));
      ball(.065, 1.06);
      break;
    case "q":
      part(turned([[0,.74],[.135,.76],[.19,.9],[.28,1.02],[.24,1.04],[0,.94]]));
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ball(.054, 1.055).position.set(.246 * Math.cos(a), 1.055, .246 * Math.sin(a));
      }
      ball(.1, 1.06);
      break;
    case "k":
      part(turned([[0,.78],[.14,.8],[.235,.94],[.215,1],[0,1.055]]));
      part(new BoxGeometry(.085,.33,.095), 1.18);
      part(new BoxGeometry(.285,.085,.095), 1.22);
  }
  return piece;
}
