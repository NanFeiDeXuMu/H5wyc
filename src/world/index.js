// 整张地图:大院在北,骑楼街在南,中间由拱门外的夹道和巷子连起来,可以一路走过去。
import { sceneCtx } from './env.js';
import { buildCourtyard } from './courtyard.js';
import { buildStreet } from './street.js';
import { bake } from './parts.js';

// 骑楼街在自己的文件里用的是局部坐标(街心 z=0),整体平移这么多拼到大院南边。
// 这样巷口正好对上大院西墙外的夹道。
export const STREET_AT = { x: -23, z: 29.1 };

export function buildWorld() {
  const ctx = sceneCtx();
  const yard = buildCourtyard(ctx);
  buildStreet(ctx.shifted(STREET_AT.x, STREET_AT.z));
  bake(ctx.root); // 合并静态模型,减少绘制次数

  return {
    root: ctx.root,
    bounds: ctx.bounds,
    isBlocked: ctx.isBlocked,
    addPillar: ctx.pillar,
    heightAt: yard.heightAt,
    animated: ctx.animated,
    // 阴影要罩住的范围
    center: { x: -8, z: 9 },
    extent: 60,
    // 自由相机的俯瞰机位
    overview: { from: [-8, 74, 66], to: [-8, 0, 10] },
    // 出生点和快速前往的落点
    places: {
      courtyard: { x: 2.6, z: 9.6, yaw: 0.1 },
      gate: { x: -13.0, z: -3, yaw: -Math.PI / 2 },
      street: { x: STREET_AT.x + 5.5, z: STREET_AT.z - 6.4, yaw: Math.PI },
    },
    // 玩家现在在哪一片(用来显示地名和切换按钮上的字)
    areaOf: (x, z) => (z > 21.5 ? 'street' : x > -14.6 && z < 12.3 ? 'courtyard' : null),
  };
}
