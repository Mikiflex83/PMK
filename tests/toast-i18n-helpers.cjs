const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const {ASSETS}=require('./lib/assets.cjs');
const rows=[];

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.PMK_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage();
    await page.goto('about:blank');
    await page.setContent('<html lang="fr"><body></body></html>');
    await page.addScriptTag({content:`
      window.PMKConfig={
        getLanguage(){return document.documentElement.lang.startsWith('en')?'en':'fr';},
        tr(fr,en){return this.getLanguage()==='en'?(en||fr||''):(fr||en||'');},
        services:{register(){}}
      };
    `});
    await page.addScriptTag({content:fs.readFileSync(path.join(ASSETS,'000-pmk-toast.js'),'utf8')});

    const toastResult=await page.evaluate(async()=>{
      const first=PMKToast.show('Bonjour',{id:'pmk-test-toast',kind:'ok',duration:50,className:'pmk-test-ok',removeOnClose:true});
      const role=first.element.getAttribute('role');
      const live=first.element.getAttribute('aria-live');
      const text=first.element.textContent;
      await new Promise(r=>setTimeout(r,80));
      const removed=!document.getElementById('pmk-test-toast');
      const err=PMKToast.show('Erreur',{id:'pmk-test-err',kind:'error',duration:0,className:'pmk-test-err',keep:true,removeOnClose:false});
      return {role,live,text,removed,errRole:err.element.getAttribute('role'),errLive:err.element.getAttribute('aria-live'),kind:PMKToast.normalizeKind('danger')};
    });
    assert.equal(toastResult.role,'status');
    assert.equal(toastResult.live,'polite');
    assert.equal(toastResult.text,'Bonjour');
    assert.equal(toastResult.removed,true);
    assert.equal(toastResult.errRole,'alert');
    assert.equal(toastResult.errLive,'assertive');
    assert.equal(toastResult.kind,'error');
    rows.push({name:'PMKToast show/a11y/timer',passed:true});

    const i18n=await page.evaluate(()=>{
      const fr=PMKConfig.tr('Bonjour','Hello');
      document.documentElement.lang='en';
      const en=PMKConfig.tr('Bonjour','Hello');
      document.documentElement.lang='fr';
      const fallback=PMKConfig.tr('Seul','');
      return {fr,en,fallback,lang:PMKConfig.getLanguage()};
    });
    assert.equal(i18n.fr,'Bonjour');
    assert.equal(i18n.en,'Hello');
    assert.equal(i18n.fallback,'Seul');
    assert.equal(i18n.lang,'fr');
    rows.push({name:'PMKConfig.tr respects getLanguage',passed:true});

    console.log(rows.map(r=>'PASS '+r.name).join('\n'));
  }finally{
    fs.writeFileSync(path.join(ROOT,'tests/validation/toast-i18n-helpers.json'),JSON.stringify({kind:'Toast and i18n shared helpers',rows},null,2)+'\n');
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
