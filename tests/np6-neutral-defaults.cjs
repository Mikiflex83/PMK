const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {resolveAsset,readAsset}=require('./lib/assets.cjs');
const ROOT=path.resolve(__dirname,'..');
const rows=[];
let browser;

async function check(name,fn){
  try{await fn();rows.push({name,passed:true});console.log('PASS '+name);}
  catch(e){rows.push({name,passed:false,error:e.stack});throw e;}
}

(async()=>{
  browser=await chromium.launch({executablePath:process.env.PMK_CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  try{
    await check('NP-6: legacyProfilesEnabled false and institutional defaults are neutral',async()=>{
      const p=await browser.newPage({locale:'fr-FR'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('**/*',r=>{
        if(r.request().isNavigationRequest())return r.fulfill({contentType:'text/html; charset=utf-8',body:'<html lang="fr"><body><span class="loggedinusername is_superlibrarian">Admin</span></body></html>'});
        return r.fulfill({contentType:'application/json',body:'{}'});
      });
      await p.goto('http://pmk.test/cgi-bin/koha/mainpage.pl');
      await p.evaluate(()=>{
        const db={collection:()=>({doc:()=>({
          get:async()=>({exists:false,data:()=>null}),
          set:async()=>{}
        })})};
        window.PMKConfigNativeStorage={kind:'koha',db,serverTimestamp:()=>null};
      });
      let source=readAsset('000-pmk-config-firestore.js').replace('window.PMKConfig = {','window.__defs = modules; window.PMKConfig = {');
      await p.addScriptTag({content:source});
      await p.waitForFunction(()=>window.PMKConfig && typeof window.PMKConfig.legacyProfilesEnabled==='function');
      const state=await p.evaluate(async()=>{
        const globals=await PMKConfig.getGlobalSettings({force:true});
        const search=PMKConfig.getDefinition('catalogue-search-behavior');
        const tree=PMKConfig.getDefinition('cataloguing-tree-assistant');
        const external=PMKConfig.getDefinition('external-links');
        const home=PMKConfig.getDefinition('147-home-submenus');
        const address=PMKConfig.getDefinition('070');
        return {
          legacyFn:PMKConfig.legacyProfilesEnabled(),
          globals,
          searchDefaults:search&&search.defaults,
          treeMode:tree&&tree.defaults&&tree.defaults.runtimeMode,
          electre:(external&&external.defaults&&external.defaults.customLinks||[]).find(x=>x.id==='electre'),
          homeSections:home&&home.defaults&&home.defaults.sections,
          geoBias:address&&address.defaults&&address.defaults.geoBias
        };
      });
      assert.equal(state.legacyFn,false);
      assert.equal(state.globals.legacyProfilesEnabled,false);
      assert.equal(state.searchDefaults.scanner.preferHistoricalSignatures,false);
      assert.equal(state.searchDefaults.profiles.find(x=>x.id==='dr-prefix').enabled,false);
      assert.equal(state.searchDefaults.profiles.find(x=>x.id==='numeric-10').enabled,false);
      assert.equal(state.treeMode,'generic');
      assert.equal(state.electre.enabled,false);
      assert.deepEqual(state.homeSections,[]);
      assert.equal(state.geoBias.enabled,false);
      assert.equal(state.geoBias.referenceCity,'');
      assert.deepEqual(errors,[]);
      await p.close();
    });
  }finally{
    await browser?.close();
    fs.mkdirSync(ROOT+'/tests/validation',{recursive:true});
    fs.writeFileSync(ROOT+'/tests/validation/np6-neutral-defaults.json',JSON.stringify({kind:'NP-6 neutral defaults',rows},null,2)+'\n');
  }
})().catch(e=>{console.error(e);process.exitCode=1});
