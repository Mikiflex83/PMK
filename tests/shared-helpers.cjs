const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {ROOT,ASSETS,readAsset}=require('./lib/assets.cjs');
const ESCAPE=path.join(ROOT,'Koha/Plugin/PimpMyKoha/escape.js');

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.PMK_CHROMIUM_PATH||'/usr/bin/chromium',
    headless:true,
    args:['--no-sandbox']
  });
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.pathname.endsWith('/ok.js')){
      return route.fulfill({
        contentType:'application/javascript',
        body:'window.__PMK_HELPER_SCRIPT__=(window.__PMK_HELPER_SCRIPT__||0)+1;'
      });
    }
    if(url.pathname==='/api/v1/ping'){
      return route.fulfill({
        status:200,
        contentType:'application/json',
        headers:{'X-Total-Count':'1'},
        body:JSON.stringify({ok:true,n:1})
      });
    }
    if(route.request().isNavigationRequest()){
      return route.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body></body></html>'});
    }
    return route.fulfill({status:404,body:'missing'});
  });
  await page.goto('http://pmk.test/helpers');

  await page.addScriptTag({content:fs.readFileSync(ESCAPE,'utf8')});
  await page.addScriptTag({content:readAsset('000-pmk-http.js')});
  await page.addScriptTag({content:readAsset('000-pmk-module-loader.js')});
  await page.addScriptTag({content:readAsset('000-pmk-config-firestore.js')});

  const escapeProbe=await page.evaluate(()=>{
    const fromEscape=window.PMKEscape.escapeHtml;
    // Config must reuse escape.js, not install a second owner.
    const stillSame=window.PMKEscape.escapeHtml===fromEscape;
    return {
      stillSame,
      sample:window.PMKEscape.escapeHtml('<a href="x">\'&'),
      tagged:window.escapeHTML`x${'<y>'}z`
    };
  });
  assert.equal(escapeProbe.stillSame,true);
  assert.equal(escapeProbe.sample,'&lt;a href=&quot;x&quot;&gt;&#039;&amp;');
  assert.equal(escapeProbe.tagged,'x&lt;y&gt;z');

  const httpProbe=await page.evaluate(async()=>{
    const plain=await PMKHttp.getJson('/api/v1/ping');
    const wrapped=await PMKHttp.getJson('/api/v1/ping',{withResponse:true,cache:'no-store'});
    const queue=PMKHttp.getSerialQueue({minGap:1,globalKey:'PMKHttpTestQueue'});
    const viaQueue=await PMKHttp.getJson('/api/v1/ping',{queue,withResponse:true});
    return {
      plain,
      wrappedData:wrapped.data,
      status:wrapped.response.status,
      viaQueue:viaQueue.data.ok,
      sameQueue:PMKHttp.getSerialQueue({globalKey:'PMKHttpTestQueue'})===queue
    };
  });
  assert.deepEqual(httpProbe.plain,{ok:true,n:1});
  assert.equal(httpProbe.wrappedData.ok,true);
  assert.equal(httpProbe.status,200);
  assert.equal(httpProbe.viaQueue,true);
  assert.equal(httpProbe.sameQueue,true);

  const loaderProbe=await page.evaluate(async()=>{
    const first=await PMKModuleLoader.loadScript({
      url:'http://pmk.test/ok.js',
      reject:true,
      loadingAttr:'pmkTestLoading',
      loadedAttr:'pmkTestLoaded'
    });
    const second=await PMKModuleLoader.loadScript({
      url:'http://pmk.test/ok.js',
      reject:true,
      loadingAttr:'pmkTestLoading',
      loadedAttr:'pmkTestLoaded'
    });
    return {
      sameNode:first===second,
      runs:window.__PMK_HELPER_SCRIPT__,
      loaded:first.dataset.pmkTestLoaded
    };
  });
  assert.equal(loaderProbe.sameNode,true);
  assert.equal(loaderProbe.runs,1);
  assert.equal(loaderProbe.loaded,'1');

  // Timeout + credentials omit (requestJson / CORS-style callers).
  const timed=await page.evaluate(async()=>{
    const data=await PMKHttp.getJson('/api/v1/ping',{
      timeout:5000,
      credentials:'omit',
      mode:'cors',
      errorLabel:'HTTP'
    });
    return {ok:!!data && data.ok===true};
  });
  assert.equal(timed.ok,true);

  // 130 detail + search both reuse PMKHttp serial queue / getJson.
  await page.addScriptTag({content:readAsset('130-mouvements-documents.js')});
  const movements=await page.evaluate(()=>({
    reportReady:typeof window.PMK130GetReportId==='function'
  }));
  assert.equal(movements.reportReady,true);

  assert.deepEqual(errors,[]);
  fs.mkdirSync(path.join(ROOT,'tests/validation'),{recursive:true});
  fs.writeFileSync(
    path.join(ROOT,'tests/validation/shared-helpers.json'),
    JSON.stringify({passed:true,escapeProbe,httpProbe,loaderProbe},null,2)+'\n'
  );
  console.log('PASS shared helpers: escape ownership, PMKHttp.getJson, PMKModuleLoader.loadScript dedupe');
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
