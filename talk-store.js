/* On-device conversation history (IndexedDB). Nothing here is sent to any server. */
(function(){
"use strict";
var DB="nino-talk-history", V=1, DAYS=30;
function open(){
  return new Promise(function(res,rej){
    if(!window.indexedDB){ rej(new Error("No IndexedDB")); return; }
    var r=indexedDB.open(DB,V);
    r.onupgradeneeded=function(){ var d=r.result; if(!d.objectStoreNames.contains("convos")) d.createObjectStore("convos",{keyPath:"id"}); if(!d.objectStoreNames.contains("videos")) d.createObjectStore("videos"); };
    r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); };
  });
}
function tx(stores,mode,fn){
  return open().then(function(db){ return new Promise(function(res,rej){
    var t=db.transaction(stores,mode), out; t.oncomplete=function(){ db.close(); res(out); }; t.onerror=t.onabort=function(){ db.close(); rej(t.error||new Error("tx")); };
    out=fn(t);
  }); });
}
function req(r){ return new Promise(function(res,rej){ r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }); }
var S={
  DAYS:DAYS,
  save:function(meta,blob){
    return tx(["convos","videos"],"readwrite",function(t){ t.objectStore("convos").put(meta); t.objectStore("videos").put(blob,meta.id); });
  },
  update:function(id,patch){
    return open().then(function(db){ return new Promise(function(res,rej){
      var t=db.transaction("convos","readwrite"), st=t.objectStore("convos"), g=st.get(id);
      g.onsuccess=function(){ if(g.result){ for(var k in patch) g.result[k]=patch[k]; st.put(g.result); } };
      t.oncomplete=function(){ db.close(); res(); }; t.onerror=t.onabort=function(){ db.close(); rej(t.error); };
    }); });
  },
  list:function(){
    return open().then(function(db){ return new Promise(function(res,rej){
      var t=db.transaction("convos","readonly"), r=t.objectStore("convos").getAll();
      r.onsuccess=function(){ db.close(); res((r.result||[]).sort(function(a,b){return b.ts-a.ts;})); }; r.onerror=function(){ db.close(); rej(r.error); };
    }); });
  },
  get:function(id){ return open().then(function(db){ return new Promise(function(res,rej){ var r=db.transaction("convos","readonly").objectStore("convos").get(id); r.onsuccess=function(){ db.close(); res(r.result); }; r.onerror=function(){ db.close(); rej(r.error); }; }); }); },
  video:function(id){ return open().then(function(db){ return new Promise(function(res,rej){ var r=db.transaction("videos","readonly").objectStore("videos").get(id); r.onsuccess=function(){ db.close(); res(r.result); }; r.onerror=function(){ db.close(); rej(r.error); }; }); }); },
  remove:function(id){ return tx(["convos","videos"],"readwrite",function(t){ t.objectStore("convos").delete(id); t.objectStore("videos").delete(id); }); },
  prune:function(){
    var cutoff=Date.now()-DAYS*864e5;
    return S.list().then(function(all){ var old=all.filter(function(c){return c.ts<cutoff;}); return Promise.all(old.map(function(c){return S.remove(c.id);})).then(function(){return old.length;}); });
  },
  when:function(ts){
    var now=new Date(), d=new Date(ts), diff=(now-d)/1000;
    function t(x){ return x.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}); }
    if(diff<60) return "Just now";
    if(diff<3600){ var m=Math.floor(diff/60); return m+" minute"+(m>1?"s":"")+" ago"; }
    var sod=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    if(d.getTime()>=sod){ var h=Math.floor(diff/3600); return h+" hour"+(h>1?"s":"")+" ago"; }
    if(d.getTime()>=sod-864e5) return "Yesterday at "+t(d);
    if(d.getTime()>=sod-6*864e5) return d.toLocaleDateString([], {weekday:"long"})+" at "+t(d);
    return d.toLocaleDateString([], {month:"short",day:"numeric"})+" at "+t(d);
  },
  uid:function(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
};
window.TalkStore=S;
})();
