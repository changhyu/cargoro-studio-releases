const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code = fs.readFileSync("landing.js","utf8");
for (const path of ["index.html","en/index.html"]) {
  const html = fs.readFileSync(path,"utf8");
  assert(html.includes('content="no-referrer"'));
  assert(html.includes('src="'+(path.startsWith("en")?"../":"")+'landing.js"'));
  assert(html.includes('class="action"'));
}
function visit(search, overrides={}) {
  const events = [], handlers = {};
  const action = {addEventListener(k,fn){ handlers[k]=fn; }};
  const page = vm.createContext({
    location:{origin:"https://changhyu.github.io",pathname:"/cargoro-studio-releases/",search},
    navigator:{userAgent:"normal"}, URLSearchParams,
    document:{visibilityState:"visible",addEventListener(k,fn){handlers[k]=fn;},
      querySelector(selector){ assert.equal(selector,"a.action"); return action; }},
    fetch(url,opts){
      events.push([url,opts]);
      return Promise.reject(new Error("offline"));
    },
    ...overrides
  });
  vm.runInContext(code,page);
  vm.runInContext(code,page);
  handlers.visibilitychange?.();
  handlers.click?.({isTrusted:false});
  const before = events.length;
  handlers.click?.({isTrusted:true});
  handlers.click?.({isTrusted:true});
  if(events.length) assert.equal(before,1);
  return events.map(([url,opts])=>{
    assert.equal(url,"https://mbcenter-206904644323.asia-northeast3.run.app/api/v1/public/funnel-beacon");
    assert.equal(opts.credentials,"omit");
    assert.equal(opts.keepalive,true);
    assert.equal(opts.referrerPolicy,"no-referrer");
    assert.equal(opts.redirect,"error");
    assert.equal(opts.method,"POST");
    assert.equal(opts.headers["Content-Type"],"text/plain;charset=UTF-8");
    return JSON.parse(opts.body);
  });
}
for(const [search,utm_source] of [["","direct"],["?utm_source=github","github"],["?utm_source=private","other"]]){
  assert.deepEqual(visit(search),["page_view","cta_click"].map(event=>({event,utm_source})));
}
for(const q of ["?qa=1","?utm_source=qa","?utm_source=hn&utm_source=hn","?utm_source=x&test=1"]) assert.deepEqual(visit(q),[]);
assert.deepEqual(visit("",{navigator:{userAgent:"Googlebot"}}),[]);
assert.deepEqual(visit("",{navigator:{webdriver:true}}),[]);
assert.deepEqual(visit("",{location:{origin:"http://localhost"}}),[]);
assert.deepEqual(visit("",{fetch(){throw new Error("blocked")}}),[]);