/* شباب المسيح — أوفلاين */
var V='v1-w110' ;
var CORE='sm-core-'+V, AUD='sm-audio-'+V;
var CORE_LIST=['/data/KATAMEROS_AR.js','/data/bibz.js','/synaxarium-data.js','/data/hy-patch.json','/data/wk.json','/data/offline-manifest.json','/data/w/agz.js','/data/w/alhan.js','/data/w/bbmap.js','/data/w/card_a4bet.js','/data/w/card_a4hbt.js','/data/w/card_a4smk.js','/data/w/card_a4soc.js','/data/w/card_ar.js','/data/w/card_bkp.js','/data/w/conf.js','/data/w/tafindex.js','/data/w/card_bst.js','/data/w/card_cf.js','/data/w/card_ch.js','/data/w/card_enc.js','/data/w/card_exp.js','/data/w/card_fe.js','/data/w/card_hero906.js','/data/w/card_jr0.js','/data/w/card_jr1.js','/data/w/card_kd.js','/data/w/card_kids.js','/data/w/card_lb.js','/data/w/card_mbd.js','/data/w/card_mda.js','/data/w/card_meet.js','/data/w/card_mf.js','/data/w/card_past.js','/data/w/card_pry.js','/data/w/card_q3.js','/data/w/card_r263k1.js','/data/w/card_sc.js','/data/w/card_set.js','/data/w/card_swm.js','/data/w/card_tjsad.js','/data/w/card_tlb.js','/data/w/day.js','/data/w/feel.js','/data/w/feelcore.js','/data/w/gx.js','/data/w/khz.js','/data/w/mbsum.js','/data/w/meal.js','/data/w/pray.js','/data/w/ql.js','/data/w/sq.js','/data/w/tafidx.js'];

self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CORE).then(function(c){
    return Promise.all(CORE_LIST.map(function(u){
      return fetch(u,{cache:'reload'}).then(function(r){ if(r&&r.ok)return c.put(u,r.clone()) }).catch(function(){});
    }));
  }));
});

function warmAudio(){
  return fetch('/data/offline-manifest.json').then(function(r){return r.json()}).then(function(m){
    var list=(m&&m.audio)||[];
    return caches.open(AUD).then(function(c){
      return c.keys().then(function(have){
        var hs={}; have.forEach(function(k){hs[k.url]=1});
        var todo=list.filter(function(u){return !hs[new URL(u,self.location.origin).href]});
        var i=0;
        function next(){
          if(i>=todo.length)return Promise.resolve();
          var batch=todo.slice(i,i+6); i+=6;
          return Promise.all(batch.map(function(u){
            return fetch(u).then(function(r){ if(r&&r.ok)return c.put(u,r.clone()) }).catch(function(){});
          })).then(next);
        }
        return next();
      });
    });
  }).catch(function(){});
}

self.addEventListener('message',function(e){ try{ if(e.data&&e.data.type==='warm-audio'){ e.waitUntil(warmAudio()); } }catch(x){} });

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CORE && k!==AUD}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  var isDoc=(req.mode==='navigate')||url.pathname==='/app'||url.pathname==='/'||url.pathname==='/index.html';
  if(isDoc){
    e.respondWith(
      fetch(req,{cache:'no-store'}).then(function(r){
        if(r&&r.ok){ var cp=r.clone(); caches.open(CORE).then(function(c){c.put('/app',cp)}).catch(function(){}); }
        return r;
      }).catch(function(){ return caches.match('/app'); })
    );
    return;
  }
  /* v1105: ملفات الكود اللي بتتغيّر مع كل نشر — network-first، مش cache-first */
  var VOLATILE=/(ask-smart|ask-offline|ask-index\.data|ask-extra\.data)\.js$/;
  if(VOLATILE.test(url.pathname)||url.pathname==='/sw.js'){
    e.respondWith(
      fetch(req,{cache:'no-store'}).then(function(r){
        if(r&&r.ok){ var cp=r.clone(); caches.open(CORE).then(function(c){c.put(req,cp)}).catch(function(){}); }
        return r;
      }).catch(function(){ return caches.match(req,{ignoreSearch:true}); })
    );
    return;
  }
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(function(hit){
      if(hit)return hit;
      return fetch(req).then(function(r){
        if(r&&r.ok){
          var cp=r.clone();
          var isAudio=/\.(mp3|ogg|m4a)$/i.test(url.pathname);
          caches.open(isAudio?AUD:CORE).then(function(c){c.put(req,cp)}).catch(function(){});
        }
        return r;
      }).catch(function(){
        if(req.mode==='navigate')return caches.match('/app');
        return new Response('',{status:504,statusText:'offline'});
      });
    })
  );
});
