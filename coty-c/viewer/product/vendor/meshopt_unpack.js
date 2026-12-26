/* meshopt_unpack.js — 코티 3D 모델 meshopt 압축판(model.m.bin)을 뷰어가 읽던 q 형식으로 되돌림 (2026-12-23, C확정 미리보기)
 * 뷰어(viewer.js)는 그대로 두고, 미리보기 서버가 보낼 때 "받은 뒤 이 함수로 풀기" 한 줄만 끼움.
 * q 형식(레코드마다): 위치 Uint16×3·점, 법선 Int8×3·점, 2바이트 맞춤, 삼각형 Uint16×3
 * 해독기: meshoptimizer 1.3 meshopt_decoder.mjs (MIT, LICENSE-meshoptimizer.md) */
import { MeshoptDecoder } from './meshopt_decoder.mjs';
export async function unpack(meta, buf) {
  await MeshoptDecoder.ready;
  const src = new Uint8Array(buf), out = new Uint8Array(meta.meshopt.qlen);
  for (const r of meta.records) {
    if (!r.included || !r.mv) continue;
    const V = r.vertices, T = r.triangles, vb = new Uint8Array(V * 12);
    MeshoptDecoder.decodeVertexBuffer(vb, V, 12, src.subarray(r.mv[0], r.mv[0] + r.mv[1]));
    let o = r.offset;
    for (let j = 0; j < V; j++) { out.set(vb.subarray(j * 12, j * 12 + 6), o + j * 6); out.set(vb.subarray(j * 12 + 6, j * 12 + 9), o + V * 6 + j * 3); }
    o += V * 9; o += o % 2;
    MeshoptDecoder.decodeIndexBuffer(out.subarray(o, o + T * 6), T * 3, 2, src.subarray(r.mi[0], r.mi[0] + r.mi[1]));
  }
  return out.buffer;
}
