import sys, os, json
from playwright.sync_api import sync_playwright
from PIL import Image
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS_A = r"""
(mock)=>{ const V=window.V,S=V.S,C=V.C,ctx=V.ctx,M=S.old,W=1920,H=1080;
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  V.bg(ctx);
  const view=V.viewFor(M,48,2.3,140), P=V.screen(M,view);
  // map, faded out towards the right so the headline has clean paper
  const c=S.tmp.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.clearRect(0,0,W,H);
  V.drawMap(c,M,view);
  c.globalCompositeOperation='destination-in'; const g=c.createLinearGradient(900,0,1330,0); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(0,0,W,H);
  c.globalCompositeOperation='source-over';
  ctx.drawImage(S.tmp,0,0);
  const o=P(37,4);
  V.glow(ctx,o[0],o[1],520,'236,120,40',0.42);
  const R=(pts)=>V.spline(pts,16);
  const routes=[
    [[o[0],o[1]],[905,330],[1040,165],[1470,98],[1900,84]],
    [[o[0],o[1]],[900,610],[1000,838],[1420,946],[1900,930]],
    [[o[0],o[1]],P(33,16),P(31.5,27),P(34,36),P(30,43)],
    [[o[0],o[1]],P(31,-8),P(26,-20),P(23,-31)],
    [[o[0],o[1]],P(28,8),P(15,10),P(2,10),P(-11,11)],
  ];
  for(const r of routes){ const pts=R(r); V.inkLine(ctx,pts,1,{color:'rgba(240,130,40,0.30)',width:34}); }
  for(const r of routes){ const pts=R(r); V.inkLine(ctx,pts,1,{color:'#5E1E12',width:17,head:36}); V.inkLine(ctx,pts,1,{color:'#A8371F',width:12,head:32}); }
  V.glow(ctx,o[0],o[1],120,'255,170,70',0.85);
  V.dot(ctx,o[0],o[1],34,'#F6EBCF'); V.dot(ctx,o[0],o[1],26,'#5E1E12'); V.dot(ctx,o[0],o[1],20,'#D9571E'); V.dot(ctx,o[0]-6,o[1]-7,6,'rgba(255,236,200,0.75)');
  V.ring(ctx,o[0],o[1],56,'#A8371F',5,0.7); V.ring(ctx,o[0],o[1],84,'#A8371F',4,0.4);
  const out={o};
  if(mock){
    const f={font:'Cinzel',weight:900,size:212,ls:-2}; const x=1012;
    out.w=['WHY','DID WE','LEAVE?'].map(s=>V.measure(ctx,s,f));
    V.text(ctx,'WHY',x,372,Object.assign({color:'#33241A'},f));
    V.text(ctx,'DID WE',x,582,Object.assign({color:'#33241A'},f));
    V.text(ctx,'LEAVE?',x,792,Object.assign({color:'#8E3320'},f));
  }
  return out;
}"""
JS_B = r"""
(mock)=>{ const V=window.V,S=V.S,ctx=V.ctx;
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  S.campfire(ctx,2.3,1.22);
  const out={};
  if(mock){ const f={font:'Cinzel',weight:900,size:214,ls:-2,align:'center',color:'#F1E3C0'};
    out.w=['WHY DID','WE LEAVE?'].map(s=>V.measure(ctx,s,f));
    V.text(ctx,'WHY DID',960,262,f); V.text(ctx,'WE LEAVE?',960,478,f); }
  return out;
}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files','--disable-web-security','--font-render-hinting=none'])
    pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('file://'+ROOT+'/index.html'); pg.wait_for_function('window.V && (V.ready===true||V.error)',timeout=180000)
    pg.evaluate("document.fonts.load('900 100px Cinzel','WHY')")
    for name,js in [('A',JS_A),('B',JS_B)]:
        for mock in [True,False]:
            r=pg.evaluate(f"({js})({'true' if mock else 'false'})")
            tag='mock' if mock else 'bg'
            png=f'{ROOT}/thumb/{name}_{tag}.png'; pg.screenshot(path=png)
            if mock: print(name, json.dumps(r))
            else: Image.open(png).convert('RGB').save(f'{ROOT}/thumb/thumb-bg-{"map" if name=="A" else "campfire"}.jpg', quality=93, subsampling=0)
    b.close()
