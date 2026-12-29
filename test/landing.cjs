const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
require("node:child_process").execFileSync("python3", ["-B", "test/referrer.py"]);
const code = fs.readFileSync("landing.js","utf8");
// Only the isolated VM uses this modified source and an in-memory transport.
const fixture = code.replace("const deliveryEnabled = false;", "const deliveryEnabled = true;");
assert.notEqual(code, fixture);
async function visit(script, search, mode="ok", lang="", nav={}, origin="https://changhyu.github.io") {
  const events = [], warnings = [], handlers = {};
  const action = {addEventListener(k,fn){ handlers[k]=fn; }};
  const page = vm.createContext({
    location:{origin,pathname:"/cargoro-studio-releases/"+lang,search},
    navigator:{userAgent:"normal",...nav}, URLSearchParams,
    deliveryEnabled:true, localStorage:{deliveryEnabled:"true"},
    console:{warn(...args){warnings.push(args);}},
    document:{visibilityState:"visible",addEventListener(k,fn){handlers[k]=fn;},
      querySelector(selector){ assert.equal(selector,"a.action"); return action; }},
    fetch(url,opts){
      events.push([url,opts]);
      if(mode==="reject") return Promise.reject(new Error("sensitive"));
      if(mode==="throw") throw new Error("sensitive");
      return Promise.resolve({ok:mode==="ok"});
    }
  });
  vm.runInContext(script,page);
  vm.runInContext(script,page);
  handlers.visibilitychange?.();
  handlers.click?.({isTrusted:false});
  if(events.length) assert.equal(events.length,1);
  handlers.click?.({isTrusted:true});
  handlers.click?.({isTrusted:true});
  await new Promise(resolve=>setImmediate(resolve));
  handlers.visibilitychange?.();
  handlers.click?.({isTrusted:true});
  const bodies = events.map(([url,opts])=>{
    assert.equal(url,"https://mbcenter-206904644323.asia-northeast3.run.app/api/v1/public/funnel-beacon");
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.keepalive,true);
    assert.equal(opts.referrerPolicy,"no-referrer");
    assert.equal(opts.redirect,"error");
    assert.equal(opts.method,"POST");
    assert.equal(opts.headers["Content-Type"],"text/plain;charset=UTF-8");
    return JSON.parse(opts.body);
  });
  return {bodies,warnings};
}
async function main(){
  for(const lang of ["","en/"]){
    const html = fs.readFileSync(lang+"index.html","utf8");
    assert(html.includes('src="'+(lang?"../":"")+'landing.js"'));
    assert(html.includes('class="action"'));
    for(const q of ["","?deliveryEnabled=true&enabled=1","?utm_source=github"]){
      assert.deepEqual(await visit(code,q,"ok",lang),{bodies:[],warnings:[]});
    }
    for(const [search,utm_source] of [["","direct"],["?utm_source=github","github"],["?utm_source=private","other"]]){
      for(const mode of ["ok","reject","throw","http"]){
        const result = await visit(fixture,search,mode,lang);
        assert.deepEqual(result.bodies,["page_view","cta_click"].map(event=>({event,utm_source})));
        const warning = ["Landing delivery failed: "+(mode==="http"?"HTTP":"network")];
        assert.deepEqual(result.warnings,mode==="ok"?[]:[warning,warning]);
      }
    }
  }
  for(const q of ["?qa=1","?utm_source=qa","?utm_source=hn&utm_source=hn","?utm_source=x&test=1"])
    assert.deepEqual((await visit(fixture,q)).bodies,[]);
  assert.deepEqual((await visit(fixture,"","ok","",{},"http://localhost")).bodies,[]);
  for(const nav of [{userAgent:"Googlebot"},{webdriver:true}])
    assert.deepEqual((await visit(fixture,"","ok","",nav)).bodies,[]);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
