import os
from playwright.sync_api import sync_playwright
import json,sys,statistics as st
REC='''()=>{window.__f=[];window.__lt=[];window.__on=true;const g=window.__g=(window.__g||0)+1;const loop=t=>{if(!window.__on||window.__g!==g)return;window.__f.push(t);requestAnimationFrame(loop)};requestAnimationFrame(loop);
try{window.__po&&window.__po.disconnect();window.__po=new PerformanceObserver(l=>l.getEntries().forEach(e=>window.__lt.push(e.duration)));window.__po.observe({type:'longtask',buffered:false})}catch(e){}}'''
STOP='''()=>{window.__on=false;const f=window.__f;const d=[];for(let i=1;i<f.length;i++)d.push(f[i]-f[i-1]);return {d,lt:window.__lt}}'''
def summ(name,r):
    d=r['d']
    if not d: print(name,'no frames');return
    dur=sum(d);fps=len(d)/(dur/1000)
    jank=sum(1 for x in d if x>50)
    print(f"  {name:26s} fps={fps:5.1f} median={st.median(d):5.1f}ms p95={sorted(d)[int(len(d)*.95)-1]:6.1f}ms max={max(d):6.1f}ms frames>50ms={jank}/{len(d)} longtasks={len(r['lt'])} maxLT={max(r['lt']) if r['lt'] else 0:.0f}ms")
    return dict(fps=fps,p95=sorted(d)[int(len(d)*.95)-1],max=max(d))
def run(rate,lite):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        ctx=b.new_context(viewport={'width':1280,'height':800},device_scale_factor=1.5,is_mobile=True,has_touch=True)
        pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(f"localStorage.setItem('ict2_state_v1',JSON.stringify({{set:{{theme:'light',fs:17,lite:{str(lite).lower()},hap:true}}}}))")
        cdp=ctx.new_cdp_session(pg);cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        pg.goto('http://localhost:8765/index.html');pg.wait_for_function('window.__APP_READY',timeout=120000)
        boot=pg.evaluate("performance.now()")
        nav=pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0];return {dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd}})()")
        print(f"== CPU throttle x{rate} | lite={lite} | ready by {boot:.0f}ms (DOMContentLoaded {nav['dcl']:.0f}ms)")
        pg.wait_for_timeout(1500)
        res={}
        frames=[]
        def onf(ev):
            frames.append(ev['metadata']['timestamp']);cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
        cdp.on('Page.screencastFrame',onf)
        def visual(name,fn,wait):
            frames.clear();cdp.send('Page.startScreencast',{'format':'jpeg','quality':20,'maxWidth':320,'maxHeight':200,'everyNthFrame':1})
            pg.wait_for_timeout(300);frames.clear();fn();pg.wait_for_timeout(wait);cdp.send('Page.stopScreencast')
            f=sorted(frames);
            if len(f)>1:
                d=[(f[i]-f[i-1])*1000 for i in range(1,len(f))];span=(f[-1]-f[0])*1000
                print(f"  [visual] {name:19s} painted frames={len(f)} over {span:.0f}ms, biggest gap={max(d):.0f}ms")
            else: print(f"  [visual] {name} frames={len(f)}")
        def meas(name,fn,wait):
            pg.evaluate(REC);fn();pg.wait_for_timeout(wait);res[name]=summ(name,pg.evaluate(STOP))
        meas('open lesson (push anim)',lambda:pg.evaluate("document.querySelector('[data-open=\"u1l1\"]').click()"),1500)
        def scroll():
            for i in range(25): pg.mouse.wheel(0,220); pg.wait_for_timeout(40)
        pg.mouse.move(640,400)
        meas('scroll lesson content',scroll,800)
        meas('back (pop anim)',lambda:pg.go_back(),1400)
        meas('switch tab -> quiz',lambda:pg.evaluate("document.querySelector('.tabbar [data-t=\"quiz\"]').click()"),900)
        meas('open quiz setup',lambda:pg.evaluate("document.querySelector('[data-setup=\"u1l2\"]').click()"),1400)
        meas('start quiz',lambda:pg.evaluate("document.querySelector('.tab.on .page.top .go').click()"),1500)
        meas('answer question',lambda:pg.evaluate("document.querySelector('.tab.on .page.top .opt').click()"),1000)
        meas('next question',lambda:pg.evaluate("document.querySelector('.tab.on .page.top .nx').click()"),1000)
        # input latency: click -> next paint
        lat=pg.evaluate("""()=>new Promise(r=>{const t0=performance.now();document.querySelector('.tab.on .page.top .opt').click();requestAnimationFrame(()=>setTimeout(()=>r(performance.now()-t0),0))})""")
        print(f"  tap->feedback painted      ≈ {lat:.0f}ms")
        pg.go_back();pg.wait_for_timeout(1500);pg.go_back();pg.wait_for_timeout(1500)
        meas('switch tab -> summaries',lambda:pg.evaluate("document.querySelector('.tabbar [data-t=\"sums\"]').click()"),900)
        meas('search typing',lambda:(pg.evaluate("document.querySelector('.tabbar [data-t=\"lessons\"]').click()"),pg.wait_for_timeout(300),pg.fill('.tab.on input[type=search]','الذكاء')),1200)
        pg.evaluate("document.querySelector('.tabbar [data-t=\"lessons\"]').click()");pg.fill('.tab.on input[type=search]','');pg.wait_for_timeout(500)
        visual('push lesson',lambda:pg.evaluate("document.querySelector('[data-open=\"u2l3\"]').click()"),700)
        pg.wait_for_timeout(1500)
        visual('pop lesson',lambda:pg.go_back(),700)
        print('  errors:',errs)
        b.close()
for rate,lite in [tuple(json.loads(sys.argv[1]))]:
    run(rate,lite)
