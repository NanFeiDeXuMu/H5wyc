# 把 人物立绘/ 里的原图抠掉背景、加一圈白描边、缩到游戏用的尺寸,输出到 assets/portraits/<id>.webp。
# 换了立绘之后重新运行:  py -3 tools/portraits.py   然后  npm run build
# 需要 Pillow、numpy、scipy、rembg(用本机已有的 isnet-general-use 模型,不联网)。
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from rembg import new_session, remove

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '人物立绘')
OUT = os.path.join(ROOT, 'assets', 'portraits')

# 原图文件名(前几位即可) -> NPC 的 id。对应关系是按需求文档里的服饰描述认的。
WHO = {
    '3d4d9c': 'baozugong',   # 浅灰绿格纹西装、米白开领衬衫
    '561dc4': 'baozupo',     # 藏青底大红花旗袍,一手叉腰一手指前
    '6cb86d': 'xiyangcai',   # 灰色条纹西装、鲜红领带、裤脚略短
    '6eba91': 'jigongfu',    # 草编斗笠、棕色旧布上衣
    '72ab87': 'lanyi',       # 盘发插发簪、碎花大襟衫、深蓝围裙
    '788ecf': 'axiang',      # 阿香:紫灰碎花斜襟大襟衫、盘发红头绳
    'aa338c': 'ameui',       # 奀妹:双麻花辫、红围巾、蓝底碎花棉袄
    'c0d700': 'jinyisheng',  # 黑色圆框眼镜、条纹马甲、花纹领带
    'cf03f6': 'ruishu',      # 细条纹无袖马甲、双手捧布料
    'e942ea': 'fazai',       # 细条纹旧开襟衬衫
}
HEIGHT = 760   # 输出时人物的像素高度
OUTLINE = 4    # 白描边的宽度(像素)
PAD = 10


def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def matte_of(im, session):
    """返回 0..1 的透明度"""
    if im.mode == 'RGBA':
        a = np.asarray(im.getchannel('A'), dtype=np.float32) / 255
        if (a < 0.02).mean() > 0.2:          # 原图自带透明通道,直接用
            return np.clip((a - 0.25) / 0.5, 0, 1)
    rgb = im.convert('RGB')
    a = np.asarray(remove(rgb, session=session, only_mask=True), dtype=np.float32) / 255
    px = np.asarray(rgb, dtype=np.float32)
    corners = np.concatenate([px[:6, :6].reshape(-1, 3), px[:6, -6:].reshape(-1, 3), px[-6:, :6].reshape(-1, 3)])
    if corners.max() < 6:
        # 纯黑底:原图是已经抠好再铺到黑底上的,所以凡是不黑的像素一定是人物;
        # 模型只用来判断"黑头发、黑布鞋"这类本身就黑的部分。
        bright = np.clip((px.max(axis=2) - 10) / 26, 0, 1)
        a = np.maximum(a, bright)
    return a


def process(path, session):
    im = Image.open(path)
    a = matte_of(im, session)
    # 只留最大的一块,去掉零星杂点和角落的水印
    lbl, n = ndimage.label(a > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(lbl), lbl, range(1, n + 1))
        keep = ndimage.binary_dilation(lbl == (1 + int(np.argmax(sizes))), iterations=3)
        a = a * keep
    # 收掉一像素的边,去掉贴着背景的暗边
    a = ndimage.minimum_filter(a, size=3)
    a = ndimage.gaussian_filter(a, 0.6)

    ys, xs = np.where(a > 0.5)
    box = (max(xs.min() - 2, 0), max(ys.min() - 2, 0), min(xs.max() + 3, im.width), min(ys.max() + 3, im.height))
    rgba = np.dstack([np.asarray(im.convert('RGB')), (a * 255).astype(np.uint8)])
    cut = Image.fromarray(rgba, 'RGBA').crop(box)
    scale = HEIGHT / cut.height
    cut = cut.resize((max(1, round(cut.width * scale)), HEIGHT), Image.LANCZOS)

    # 白描边:把轮廓往外扩一圈填白,再把人物叠上去。画布左右留等宽的边,脚底贴着下沿。
    w, h = cut.width + PAD * 2, cut.height + PAD + OUTLINE
    canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    canvas.paste(cut, (PAD, PAD))
    alpha = np.asarray(canvas.getchannel('A'), dtype=np.float32) / 255
    ring = ndimage.maximum_filter(alpha, footprint=disk(OUTLINE))
    ring = ndimage.gaussian_filter(ring, 0.7)
    white = Image.fromarray(np.dstack([np.full((h, w, 3), 252, np.uint8), (ring * 255).astype(np.uint8)]), 'RGBA')
    return Image.alpha_composite(white, canvas)


def main():
    os.makedirs(OUT, exist_ok=True)
    session = new_session('isnet-general-use')
    done = []
    for f in sorted(os.listdir(SRC)):
        npc = WHO.get(f[:6])
        if not npc:
            print('跳过(不在对照表里):', f)
            continue
        out = process(os.path.join(SRC, f), session)
        out.save(os.path.join(OUT, npc + '.webp'), 'WEBP', quality=88, method=6)
        done.append((npc, out))
        print(f'{f[:6]} -> {npc}.webp  {out.width}x{out.height}')
    # 附带输出一张拼图,方便检查抠图效果(第一个参数给出保存路径时才生成)
    if len(sys.argv) > 1 and done:
        tw = sum(o.width for _, o in done) + 20 * (len(done) + 1)
        sheet = Image.new('RGB', (tw, HEIGHT + 60), (96, 132, 110))
        x = 20
        for _, o in done:
            sheet.paste(o, (x, 30), o)
            x += o.width + 20
        sheet.save(sys.argv[1], quality=88)


if __name__ == '__main__':
    main()
