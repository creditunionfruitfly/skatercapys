// Check the actual served guide and direct URLs at both common breakpoints.
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const path=process.argv[2]??'test-results/peaks-guide';
await mkdir(path,{recursive:true});
const browser=await chromium.launch();
const url='http://127.0.0.1:4813/Review/';
try{
  const page=await browser.newPage();
  const all=new Set();
  for(const name of ['', 'results.html']){
    await page.goto(url+name);
    await page.locator('details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
    for(const width of [568,1280,375]){
      await page.setViewportSize({width,height:width===568?320:740});
      assert(await page.evaluate(()=>globalThis.document.body.scrollWidth<=globalThis.innerWidth),name+' '+width+' too wide');
      if(!name)await page.screenshot({path:path+'/'+width+'.jpg',quality:91});
    }
    for(const u of await page.locator('[href],[src]').evaluateAll(nodes=>nodes.map(n=>n.src||n.href)))all.add(u);
  }
  const starts=new Set();
  for(const u of all){
    const target=new URL(u);
    assert.equal(target.origin,'http://127.0.0.1:4813');
    assert((await page.request.head(u)).ok(),u);
    const lang=target.searchParams.get('lang');
    if(target.searchParams.has('stage')&&!lang) {
      starts.add(u);
      target.searchParams.set('lang','pt-BR');
      assert(all.has(target.href),target.href);
    }
  }
  assert.equal(starts.size,33);
  console.log(all.size,'guide URLs OK, all',starts.size,'starts in both languages');
}finally{await browser.close();}
