import border from '../assets/finale/certificate.webp';
import courtyard from '../assets/finale/courtyard.webp';
import { ART } from './art.js';
import { CARDS } from './cards.js';

function load(src) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

// Draw into a native canvas so long-press saving works even in browsers without download support.
export async function certificate(nick, date) {
  const [frame, picture, ...icons] = await Promise.all([border, courtyard, ...CARDS.map(c =>
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART[c.id].replace('<svg ', '<svg width="128" height="128" ')),
  )].map(load));
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1620;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(frame, 0, 0, 1080, 1620);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const kai = 'KaiTi, STKaiti, "Kaiti SC", serif';
  const text = (value, y, size, color='#552b18', family=kai, weight='bold', width=834) => {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px ' + family;
    ctx.fillText(value, 540, y, width);
  };
  const english = (value, y, size) => text(value, y, size, '#704326','Georgia, serif','italic');
  ctx.fillStyle = '#a46d34';
  for (const x of [308,672]) ctx.fillRect(x,164,100,2);
  ctx.fillRect(340,965,400,2);
  text('岭 南 街 坊',164,42);
  ctx.strokeStyle = '#99672c';
  ctx.lineWidth = 3;
  ctx.strokeRect(128,218,824,461);
  ctx.drawImage(picture,136,226,808,445);
  ctx.strokeRect(136,226,808,445);
  text('岭南文化探索者',765,87,'#123e46');
  english('Lingnan Culture Explorer',842,38);
  text(nick,922,58,'#492412',kai,'bold',590);
  text('九卡集齐 · 九题全对',1010,36);
  english('All nine cards collected · All nine answers correct',1057,25);
  icons.forEach((img,i)=>{
    const x=540+(i-4)*89;
    ctx.beginPath(); ctx.arc(x,1132,38,0,Math.PI*2);
    ctx.fillStyle='#fff0c9'; ctx.fill(); ctx.lineWidth=2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x,1132,34,0,Math.PI*2); ctx.lineWidth=1; ctx.stroke();
    ctx.drawImage(img,x-31,1101,62,62);
  });
  text('得闲饮茶，下次再见！',1232,44);
  english('Let’s have tea again sometime!',1286,28);
  ctx.save();
  ctx.translate(540,1375);
  ctx.rotate(-0.17);
  ctx.strokeStyle=ctx.fillStyle='#af2e1b';
  ctx.globalCompositeOperation='multiply';
  ctx.lineWidth=5; ctx.strokeRect(-77,-42,154,84);
  ctx.lineWidth=2; ctx.strokeRect(-71,-36,142,72);
  ctx.font='bold 58px '+kai;
  ctx.fillText('通关',0,0);
  ctx.restore();
  text(date,1460,27,'#684221','Georgia, serif','normal');
  return canvas.toDataURL('image/png');
}
