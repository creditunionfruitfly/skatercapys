// Local Low rendering, independent of replay clocks and software WebGL tests.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const finale=process.argv.includes('--rc');
const peaksB=process.argv.includes('--peaks-b');
const peaks=peaksB||process.argv.includes('--peaks');
const wall=process.argv.includes('--walls');
const followup=wall||process.argv.includes('--followup');
const terminal=followup||process.argv.includes('--terminal');
const venues=finale||peaks||terminal||process.argv.includes('--venues');
const base='http://127.0.0.1:'+(finale?4821:peaksB?4813:peaks?4811:wall?4805:followup?4803:terminal?4801:venues?4791:4781)+'/skatercapys/';
const lines=finale?['pantanal','sao-paulo&spawn=relay','copacabana','morro&spawn=tank-climb','itaipu&spawn=gantry','capivarao&spawn=medal','rio-airport&spawn=e1_up','neon-lounge&spawn=patio','sugarloaf&spawn=loop','amazon&spawn=grove','brasilia','brasilia&spawn=lift','brasilia&spawn=tower','onsen','onsen&spawn=crown','onsen&spawn=lantern']:peaks?['sugarloaf','sugarloaf&spawn=loop','sugarloaf&spawn=corkscrew','sugarloaf&spawn=summit',
  'amazon','amazon&spawn=grove','amazon&spawn=loop','amazon&spawn=corkscrew','amazon&spawn=fieldlab']:terminal?['rio-airport','rio-airport&spawn=e1_up','rio-airport&spawn=shops','rio-airport&spawn=wing_flight',
  'neon-lounge','neon-lounge&spawn=patio','neon-lounge&spawn=roda','neon-lounge&spawn=mirante']:venues?['sao-paulo&spawn=relay','sao-paulo&spawn=skywalk','itaipu&spawn=gantry',
  'itaipu&spawn=gallery','capivarao&spawn=victory','capivarao&spawn=medal','sugarloaf&spawn=vista']
  :['morro&spawn=laundry','morro&spawn=tank-climb','pantanal&extra=fireflies'];
const browser=await chromium.launch({args:['--use-angle=metal']});
try {
  for(const phone of [false,true]){
    const viewport=phone?{width:844,height:390}:{width:1366,height:768};
    const page=await browser.newPage({viewport,hasTouch:phone,isMobile:phone,deviceScaleFactor:1,reducedMotion:venues?'no-preference':'reduce'});
    const info=await (await page.request.get(base+'version.json')).json();
    console.log(info.commit,viewport,await page.evaluate(()=>{
      const gl=globalThis.document.createElement('canvas').getContext('webgl2');
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
    }));
    await page.addInitScript(({key,venues,finale})=>{
      localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
      // Unlock just the bonus for timing the renderer. No progress test uses this context.
      if(finale)localStorage.setItem(key+':profile',JSON.stringify({unlocked:12,stages:{brasilia:{goals:['high','pro','sick','signature']}}}));
      if(!venues)localStorage.setItem(key+':profile',JSON.stringify({unlocked:1,stages:{pantanal:{goals:['signature']}}}));
    },{key:'skatercapys-'+info.channel,venues,finale});
    for(const route of lines){
      await page.goto(base+'?stage='+route);
      await page.waitForSelector('#view[data-tier=low][data-motion=idle]');
      await page.waitForTimeout(800);
      await page.keyboard.down('ArrowUp');
      const frames=await page.evaluate(count=>new Promise(resolve=>{
        const time=[];
        function sample(now){
          time.push(now);
          if(time.length<=count) return globalThis.requestAnimationFrame(sample);
          const dt=time.slice(1).map((v,i)=>v-time[i]).sort((a,b)=>a-b);
          resolve({fps:+(count*1000/(now-time[0])).toFixed(2),p95:+dt[Math.ceil(count*.95)-1].toFixed(1),over25:dt.filter(t=>t>25).length});
        }
        globalThis.requestAnimationFrame(sample);
      }),peaks||finale?425:180);
      await page.keyboard.up('ArrowUp');
      assert.equal(await page.locator('#view').getAttribute('data-tier'),'low');
      console.log(route,frames);
    }
    await page.close();
  }
} finally {await browser.close();}
