from playwright.sync_api import sync_playwright
import os
out=os.path.expanduser('~/shots')
JSRUN='''async (l)=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const top=()=>{const t=document.querySelector('.tab.on');const ps=t.querySelectorAll('.page');return ps[ps.length-1]};
document.querySelector(`[data-setup="${l}"]`).click();await sl(600);top().querySelector('.s-n button[data-v="all"]').click();top().querySelector('.go').click();await sl(600);
let k=0;while(true){const o=top().querySelectorAll('.opt');if(!o.length)break;o[k%o.length].click();k++;await sl(5);const n=top().querySelector('.nx');if(!n)return 'nonext@'+k;n.click();await sl(5)}
const res=top().querySelector('.result')?'result ok':'noresult';top().querySelector('.out').click();await sl(650);history.back();await sl(650);return k+' '+res}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
    ctx=b.new_context(viewport={'width':800,'height':1280},device_scale_factor=1.5,is_mobile=True,has_touch=True)
    pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_function('window.__APP_READY');pg.wait_for_timeout(1200)
    pg.click('.tabbar [data-t="quiz"]');pg.wait_for_timeout(400)
    tot=0
    for l in ['u1l1','u1l2','u1l3','u1l4','u2l1','u2l2','u2l3','u2l4']:
        r=pg.evaluate(JSRUN,l);print(l,r);tot+=int(r.split()[0])
    print('TOTAL',tot)
    pg.click('[data-quick="wrong"]');pg.wait_for_timeout(700);print('wrong quiz opts',len(pg.query_selector_all('.tab.on .page.top .opt')))
    pg.go_back();pg.wait_for_timeout(700)
    pg.click('[data-quick="rand"]');pg.wait_for_timeout(700);pg.screenshot(path=out+'/10_q.png')
    pg.query_selector_all('.tab.on .page.top .opt')[0].click();pg.wait_for_timeout(450);pg.screenshot(path=out+'/11_ans.png')
    for i in range(10):
        o=pg.query_selector_all('.tab.on .page.top .opt')
        if not o:break
        if i>0:o[0].click()
        pg.click('.tab.on .page.top .nx')
    pg.wait_for_timeout(900);pg.screenshot(path=out+'/12_result.png',full_page=False)
    pg.go_back();pg.wait_for_timeout(700)
    pg.click('[data-setup="u2l2"]');pg.wait_for_timeout(700);pg.screenshot(path=out+'/09_setup.png')
    pg.go_back();pg.wait_for_timeout(700)
    pg.click('.tabbar [data-t="sums"]');pg.wait_for_timeout(500);pg.screenshot(path=out+'/07_sum.png')
    pg.click('.tabbar [data-t="settings"]');pg.wait_for_timeout(500);pg.screenshot(path=out+'/13_settings.png')
    pg.click('.tab.on .th .seg button[data-v="dark"]');pg.wait_for_timeout(300)
    pg.click('.tabbar [data-t="lessons"]');pg.wait_for_timeout(400);pg.screenshot(path=out+'/14_dark.png')
    pg.click('[data-open="u2l2"]');pg.wait_for_timeout(700);pg.evaluate("document.querySelector('.tab.on .page.top .code-wrap').scrollIntoView({block:'center'})");pg.wait_for_timeout(300);pg.screenshot(path=out+'/15_dark_code.png')
    # lesson -> quiz cross tab
    pg.evaluate("document.querySelector('.tab.on .page.top [data-quiz]').click()");pg.wait_for_timeout(900)
    print('cur tab', pg.evaluate("document.querySelector('.tab.on').dataset.tab"), 'top has go', bool(pg.query_selector('.tab.on .page.top .go')))
    pg.go_back();pg.wait_for_timeout(700);print('after back tab',pg.evaluate("document.querySelector('.tab.on').dataset.tab"),pg.evaluate("document.querySelector('.tab.on').querySelectorAll('.page').length"))
    pg.go_back();pg.wait_for_timeout(700);print('after back2 tab',pg.evaluate("document.querySelector('.tab.on').dataset.tab"),pg.evaluate("document.querySelector('.tab.on').querySelectorAll('.page').length"))
    print('ERRORS',errs)
    b.close()
