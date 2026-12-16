// Verify linked practice starts in the large-type touch menus on the packaged build.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import text from '../../data/strings/en.json' with {type:'json'};
const port=process.argv[2]??'4791';
assert(['4791','4793','4801','4803','4805','4811','4813','4821'].includes(port));
const base='http://127.0.0.1:'+port+'/skatercapys/';
const dir=resolve(process.argv[3]??'test-results/venue-access');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try{
  for (const [language,width,height] of [['pt-BR',568,320],['en',844,390]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const {channel,commit}=await (await page.request.get(base+'version.json')).json();
    console.log(commit,language,width,height);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(({key,language})=>localStorage.setItem(key,JSON.stringify({settings:{
      version:1,quality:'low',captions:true,reduce:true,size:150,muted:true,language,
    }})),{key:'skatercapys-'+channel,language});
    const cdp=await page.context().newCDPSession(page);
    const finale=port==='4821';
    if(finale)await page.addInitScript(key=>{
      localStorage.setItem(key,JSON.stringify({unlocked:12,stages:{brasilia:{goals:['high','pro','sick','signature']}}}));
    },'skatercapys-'+channel+':profile');
    const terminal=(finale?['brasilia','onsen']:port.startsWith('481')?['sugarloaf','amazon']:['rio-airport','neon-lounge']).map(id=>[id,Object.keys(text.routes[id].spots)]);
    for (const [stage,spots] of port.startsWith('48')?terminal:[
      ['sao-paulo',['relay','gym','atrium','locker','gallery','skywalk','cafeteria','books']],
      ['itaipu',['trilho','channel','piston','gantry','crossover','gallery']],
      ['capivarao',['victory','medal','parade','dip','drums']],
      ['sugarloaf',['vista']],
    ]){
      await page.goto(base+'?stage='+stage+'&lang='+language);
      await page.waitForSelector('#view[data-motion=idle]');
      for(const spot of spots){
        await page.tap('.break');
        const name=language==='en'?'Try a line':'Escolher uma linha';
        await page.locator('#panel').getByRole('button',{name,exact:true}).tap();
        const target=page.locator('[data-spot="'+spot+'"]');
        await target.waitFor();
        assert(await page.locator('#panel').evaluate(p=>p.scrollWidth<=p.clientWidth));
        await target.scrollIntoViewIfNeeded();
        const b=await target.boundingBox();
        assert(b.width>=44&&b.height>=44,spot+' small target');
        await target.tap();
        await page.waitForSelector('#view[data-start="'+spot+'"][data-motion=idle]');
        assert.equal(new URL(page.url()).searchParams.get('spawn'),spot);
      }
      const stick=await page.locator('#stick').boundingBox();
      const touch={id:1,x:stick.x+stick.width/2,y:stick.y+stick.height/2};
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',[touch]);
      await send('touchMove',[{...touch,y:touch.y-35}]);
      await page.waitForSelector('#view[data-motion=rolling]');
      await page.screenshot({path:resolve(dir,language+'-'+stage+'.jpg')});
      await send('touchEnd',[]);
      console.log(stage,spots.length,'touch starts + stick');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
