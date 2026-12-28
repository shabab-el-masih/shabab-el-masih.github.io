/* bible8 — قارئ الكتاب المقدس: قراءة، بحث، ملاحظات، تظليل، مفضلة، آخر قراءة، مشاركة، خطة قراءة */
(function(){
try{
 if(window.__b8)return; window.__b8=1;
 var BIB=null,LOADING=null;
 var K={n:'b8n',h:'b8h',f:'b8f',l:'b8last',p:'b8plan'};
 function ls(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def}catch(e){return def}}
 function ss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
 function load(){
  if(BIB)return Promise.resolve(BIB);
  if(LOADING)return LOADING;
  LOADING=new Promise(function(res,rej){
   function go(){
    try{
     var t=(window.__D_bibz||'').replace(/\s+/g,'');
     if(!t){try{window.__BIBPULL&&window.__BIBPULL()}catch(e){};return setTimeout(go,200)}
     var bs=atob(t),u=new Uint8Array(bs.length);
     for(var i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);
     window.__gzS(u).then(function(x){
      BIB=JSON.parse(x);BIB.ix={};
      BIB.forEach(function(b,i){BIB.ix[b[0]]=i});
      res(BIB);
     },rej);
    }catch(e){rej(e)}
   }
   go();
  });
  return LOADING;
 }
 function norm(s){return String(s||'').replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function ar(n){return String(n).replace(/[0-9]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[d]})}
 function ref(b,c,v){return b+' '+c+(v?':'+v:'')}
 function keyOf(b,c,v){return b+'|'+c+'|'+v}
 var OV=null;
 function ov(){
  if(OV&&OV.parentNode)return OV;
  OV=document.createElement('div');OV.id='b8ov';
  OV.style.cssText='position:fixed;inset:0;z-index:40000;background:#fffdf5;display:flex;flex-direction:column;direction:rtl;color:#0b1f4d;font-family:inherit';
  document.body.appendChild(OV);
  return OV;
 }
 function close(){try{if(OV&&OV.parentNode)OV.parentNode.removeChild(OV)}catch(e){};OV=null}
 function head(title,right){
  return '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0b1f4d;color:#ffe9a8;font-weight:900;font-size:15px">'
   +'<button type="button" id="b8x" style="font:inherit;font-weight:900;font-size:16px;border:2px solid #d4a017;background:#fff;color:#0b1f4d;border-radius:10px;width:36px;height:34px">✕</button>'
   +'<div style="flex:1;text-align:center">'+esc(title)+'</div>'
   +'<div style="min-width:36px;text-align:left">'+esc(right||'')+'</div></div>';
 }
 function bar(){
  var st='flex:1 1 30%;font:inherit;font-weight:800;font-size:12.5px;padding:9px;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d';
  return '<div style="display:flex;gap:6px;padding:8px 10px;background:#fff8dc;border-bottom:2px solid #d4a017;flex-wrap:wrap">'
   +'<button type="button" data-b8="read" style="'+st+'">📖 قراءة</button>'
   +'<button type="button" data-b8="search" style="'+st+'">🔍 بحث</button>'
   +'<button type="button" data-b8="fav" style="'+st+'">⭐ مفضلة</button>'
   +'<button type="button" data-b8="plan" style="'+st+'">📅 خطة</button>'
   +'<button type="button" data-b8="bmk" style="'+st+'">🔖 محفوظاتي</button>'
   +'</div>';
 }
 function body(html){return '<div id="b8b" style="flex:1;overflow:auto;padding:10px 12px 40px;font-size:16px;line-height:1.95">'+html+'</div>'}
 function view(html,title,right){
  var o=ov();
  o.innerHTML=head(title,right)+bar()+body(html);
  o.querySelector('#b8x').onclick=close;
  Array.prototype.forEach.call(o.querySelectorAll('[data-b8]'),function(b){
   b.onclick=function(){
    var t=b.getAttribute('data-b8');
    if(t==='read')readLast();
    else if(t==='search')searchView();
    else if(t==='fav')favView();
    else if(t==='plan')planView();
    else if(t==='bmk')bmkView();
   };
  });
  return o;
 }
 function chapters(bi){
  var b=BIB[bi],h='';
  h+='<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px"><button type="button" id="b8bk" style="font:inherit;font-weight:800;font-size:12.5px;padding:8px 10px;border-radius:10px;border:2px solid #d4a017;background:#fff8dc">اسفار</button>'
    +'<div style="font-weight:900;font-size:17px">'+esc(b[1])+'</div></div><div style="display:flex;flex-wrap:wrap;gap:6px">';
  for(var c=1;c<=b[2].length;c++)h+='<button type="button" data-ch="'+c+'" style="font:inherit;font-weight:800;font-size:14px;width:52px;height:44px;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d">'+ar(c)+'</button>';
  return h+'</div>';
 }
 function booksView(){
  var h='<div style="display:flex;flex-wrap:wrap;gap:6px">';
  BIB.forEach(function(b,i){
   h+='<button type="button" data-bk="'+i+'" style="font:inherit;font-weight:800;font-size:12.5px;padding:9px 10px;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d">'+esc(b[1])+'</button>';
  });
  return h+'</div>';
 }
 function renderCh(bi,ci,scrollV){
  var b=BIB[bi],ch=b[2][ci-1],S=settings();
  var notes=ls(K.n,{}),hl=ls(K.h,{}),fav=ls(K.f,{});
  var h='<div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap">'
   +'<button type="button" id="b8ch" style="font:inherit;font-weight:800;font-size:12.5px;padding:8px 10px;border-radius:10px;border:2px solid #d4a017;background:#fff8dc">الاصحاحات</button>'
   +'<div style="font-weight:900;font-size:17px">'+esc(b[1])+' '+ar(ci)+'</div>'
   +'<button type="button" id="b8prev" style="font:inherit;font-weight:800;font-size:12px;padding:7px 9px;border-radius:10px;border:2px solid #d4a017;background:#fff">‹ السابق</button>'
   +'<button type="button" id="b8next" style="font:inherit;font-weight:800;font-size:12px;padding:7px 9px;border-radius:10px;border:2px solid #d4a017;background:#fff">التالي ›</button>'
   +'</div>';
  for(var v=1;v<=ch.length;v++){
   var k=keyOf(b[0],ci,v);
   var bg=hl[k]?({y:'#fff3b0',g:'#d7f5d0',b:'#d6e8ff'}[hl[k]]||'#fff3b0'):'transparent';
   var mark=fav[k]?' ⭐':'';
   var note=notes[k]?'<div style="font-size:13px;color:#8a6d1f;font-weight:700;margin:2px 0 6px;padding-right:26px">📝 '+esc(notes[k])+'</div>':'';
   h+='<div data-v="'+v+'" style="background:'+bg+';border-radius:8px;padding:3px 4px;margin:2px 0">'+(S.vn?'<span style="font-weight:900;font-size:12.5px;color:#b3261e">'+ar(v)+'</span> ':'')+'<span>'+esc(S.dm?ch[v-1]:stripTashkeel(ch[v-1]))+'</span>'+mark+'</div>'+note;
  }
  var o=view(h,b[1]+' '+ar(ci));
  var bb=o.querySelector('#b8b');
  bb.querySelectorAll('[data-v]').forEach(function(el){
   el.onclick=function(){verseMenu(bi,ci,+el.getAttribute('data-v'))};
  });
  o.querySelector('#b8ch').onclick=function(){chapterList(bi)};
  o.querySelector('#b8prev').onclick=function(){if(ci>1)renderCh(bi,ci-1);else if(bi>0)renderCh(bi-1,BIB[bi-1][2].length)};
  o.querySelector('#b8next').onclick=function(){if(ci<b[2].length)renderCh(bi,ci+1);else if(bi<BIB.length-1)renderCh(bi+1,1)};
  ss(K.l,{b:bi,c:ci});
  if(scrollV){try{var t=bb.querySelector('[data-v="'+scrollV+'"]');if(t)t.scrollIntoView({block:'center'})}catch(e){}}
  else bb.scrollTop=0;
 }
 function chapterList(bi){
  var o=view(chapters(bi),BIB[bi][1]);
  var bb=o.querySelector('#b8b');
  bb.querySelectorAll('[data-ch]').forEach(function(el){el.onclick=function(){renderCh(bi,+el.getAttribute('data-ch'))}});
  o.querySelector('#b8bk').onclick=booksList;
 }
 function booksList(){
  var o=view(booksView(),'اسفار الكتاب المقدس');
  var bb=o.querySelector('#b8b');
  bb.querySelectorAll('[data-bk]').forEach(function(el){el.onclick=function(){chapterList(+el.getAttribute('data-bk'))}});
 }
 function settings(){var S=ls('b8set',{vn:1,dm:1});if(S.vn==null)S.vn=1;if(S.dm==null)S.dm=1;return S}
 function stripTashkeel(t){return String(t).replace(/[\u064B-\u065F\u0670\u0640]/g,'')}
 function verseMenu(bi,ci,v){
  var b=BIB[bi],txt=b[2][ci-1][v-1],k=keyOf(b[0],ci,v);
  var notes=ls(K.n,{}),hl=ls(K.h,{}),fav=ls(K.f,{}),S=settings();
  var o=ov();
  var B=function(a,ic,lb,st){return '<button type="button" data-a="'+a+'" style="font:inherit;font-weight:800;font-size:12px;padding:10px 6px;border-radius:12px;border:2px solid #d4a017;background:#fff;color:#0b1f4d;display:flex;flex-direction:column;align-items:center;gap:4px;'+(st||'')+'"><span style="font-size:19px;line-height:1">'+ic+'</span><span>'+lb+'</span></button>'};
  var h=head('الآية '+ar(v),'')+'<div style="flex:1;overflow:auto;padding:10px 12px 30px">'
   +'<div style="background:#fff8dc;border:2px solid #d4a017;border-radius:12px;padding:10px;font-size:16px;line-height:1.95">'+esc(S.dm?txt:stripTashkeel(txt))+'</div>'
   +'<div style="font-size:12px;font-weight:800;color:#5f6f93;margin:8px 2px">'+esc(b[1])+' '+ar(ci)+':'+ar(v)+'</div>'
   +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px">'
   +B('hl','🖍','تظليل','')
   +B('fav','⭐',fav[k]?'شيل مفضلة':'مفضلة','')
   +B('tafsir','📖','التفسير','background:#0b1f4d;color:#ffe9a8;border-color:#0b1f4d')
   +B('tafaudio','🎧','تفسير مسموع','')
   +B('share','📤','مشاركة','')
   +B('img','🖼','صورة الآية','')
   +B('note','📝','ملاحظة','')
   +B('copy','📋','نسخ','')
   +B('xref','🔗','الشواهد','')
   +B('map','🗺','خريطة الأصحاح','')
   +B('vn',(S.vn?'🔢':'#️⃣'),(S.vn?'إخفاء الأرقام':'إظهار الأرقام'),'')
   +B('dm',(S.dm?'🅰':'◌'),(S.dm?'إخفاء التشكيل':'إظهار التشكيل'),'')
   +B('en','🌐','اللغة','')
   +B('hd','📑','العناوين','opacity:.42')
   +B('bmk','🔖','حفظ القراءة','')
   +B('close','✕','إغلاق','')
   +'</div>'
   +(notes[k]?'<div style="margin-top:10px;font-size:14px;font-weight:700;color:#8a6d1f">📝 '+esc(notes[k])+'</div>':'')
   +'</div>';
  o.innerHTML=h;
  o.querySelector('#b8x').onclick=function(){close();renderCh(bi,ci,v)};
  var full=txt+'\n('+b[1]+' '+ar(ci)+':'+ar(v)+')';
  function keep(fn){return function(ev){try{ev.preventDefault();ev.stopPropagation()}catch(e){};fn()}}
  Array.prototype.forEach.call(o.querySelectorAll('[data-a]'),function(btn){
   var a=btn.getAttribute('data-a');
   btn.onclick=keep(function(){
    if(a==='hl'){
     var H=ls(K.h,{}),cur=H[k]||'';
     var order=['y','g','b',''];
     var nx=order[(order.indexOf(cur)+1)%4];
     if(nx)H[k]=nx;else delete H[k];ss(K.h,H);
     close();renderCh(bi,ci,v);
    }else if(a==='fav'){
     var F=ls(K.f,{});if(F[k])delete F[k];else F[k]=1;ss(K.f,F);
     close();renderCh(bi,ci,v);
    }else if(a==='tafsir'){ tafsirView(bi,ci,v); }
    else if(a==='tafaudio'){
     var u=(window.__T8AUD&&window.__T8AUD[b[0]+'|'+ci+'|'+v])||null;
     if(!u){toast('التفسير المسموع لسه مش متاح للآية دي');return}
     try{var au=new Audio(u);au.play().catch(function(){toast('مش قادر أشغّل الصوت')})}catch(e){toast('مش قادر أشغّل الصوت')}
    }
    else if(a==='img'){
     var ref=b[1]+' '+ar(ci)+':'+ar(v);
     var done=false;
     try{
      if(window.__poster175){
       done=true;
       window.__poster175({body:txt,ref:ref,__H:1080}).then(function(bl){
        if(!bl){toast('مش قادر أعمل الصورة');return}
        var u=URL.createObjectURL(bl),an=document.createElement('a');
        an.href=u;an.download='ayah-'+b[0]+ci+'-'+v+'.png';an.click();
        setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('الصورة اتحفظت');
       });
      }
     }catch(e){done=false}
     if(!done){
      try{if(window.renderShare){window.renderShare({body:txt,ref:ref});done=true}}catch(e){}
     }
     if(!done)toast('مشاركة الصورة لسه مش متاحة');
    }
    else if(a==='copy'){ try{navigator.clipboard.writeText(full).then(function(){toast('اتنسخ')},function(){toast('النسخ مشتغلش')})}catch(e){toast('النسخ مشتغلش')} }
    else if(a==='share'){
     try{if(navigator.share){navigator.share({text:full});return}}catch(e){}
     try{if(window.renderShare){window.renderShare({body:txt,ref:b[1]+' '+ar(ci)+':'+ar(v)});return}}catch(e){}
     try{navigator.clipboard.writeText(full);toast('اتنسخ — الصقه في أي مكان')}catch(e){}
    }
    else if(a==='note'){
     var t=prompt('ملاحظتك على '+b[1]+' '+ci+':'+v, ls(K.n,{})[k]||'');
     if(t!==null){var N=ls(K.n,{});if(t.trim())N[k]=t.trim();else delete N[k];ss(K.n,N)}
     close();renderCh(bi,ci,v);
    }
    else if(a==='vn'){S.vn=S.vn?0:1;ss('b8set',S);close();renderCh(bi,ci,v)}
    else if(a==='dm'){S.dm=S.dm?0:1;ss('b8set',S);close();renderCh(bi,ci,v)}
    else if(a==='en'){langView(bi,ci,v)}
    else if(a==='bmk'){
     var BM=ls('b8bmk',[]);BM.push({b:bi,c:ci,v:v,t:Date.now()});ss('b8bmk',BM);
     toast('اتحفظت القراءة — '+b[1]+' '+ar(ci)+':'+ar(v));
    }
    else if(a==='xref'){
     var xk=b[0]+'|'+ci+'|'+v;
     if(window.__XREF8){showXref(bi,ci,v,window.__XREF8[xk]||null);return}
     toast('بيدور على الشواهد…');
     xrefLoad().then(function(M){showXref(bi,ci,v,M?(M[xk]||null):null)},function(){toast('مش قادر أحمّل الشواهد — جرب تاني')});
    }
    else if(a==='map'){
     var M=(window.__MAP8&&window.__MAP8[b[0]+'|'+ci])||null;
     if(!M){toast('خريطة الأصحاح لسه مش متاحة');return}
     var mh=head('خريطة '+b[1]+' '+ar(ci),'')+'<div style="flex:1;overflow:auto;padding:12px;font-size:15px;line-height:2">'+esc(M).replace(/\n/g,'<br>')+'</div>';
     o.innerHTML=mh;o.querySelector('#b8x').onclick=function(){close();renderCh(bi,ci,v)};
    }
    else if(a==='hd'){toast('عناوين الأقسام لسه مش متاحة — محتاجين عناوين من مصدر حر')}
    else if(a==='close'){close();renderCh(bi,ci,v)}
   });
  });
 }
 var XLOAD=null,XTRIES=0;
 function xrefLoad(){
  if(window.__XREF8)return Promise.resolve(window.__XREF8);
  if(XLOAD)return XLOAD;
  XTRIES=0;
  XLOAD=new Promise(function(res,rej){
   function go(){
    try{
     var t=(window.__D_xref8||'').replace(/\s+/g,'');
     if(!t){
      XTRIES++;
      if(XTRIES===1){
       if(!document.getElementById('b8xjs')){
        var sc=document.createElement('script');sc.id='b8xjs';sc.src='d/xref8.js';
        sc.onerror=function(){rej(new Error('net'))};
        document.head.appendChild(sc);
       }
      }
      if(XTRIES>90){rej(new Error('timeout'));return}
      return setTimeout(go,150);
     }
     var bs=atob(t),u=new Uint8Array(bs.length);
     for(var i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);
     window.__gzS(u).then(function(x){var M=null;try{M=JSON.parse(x)}catch(e){};window.__XREF8=M||{};res(window.__XREF8)},rej);
    }catch(e){rej(e)}
   }
   go();
  });
  return XLOAD;
 }
 function showXref(bi,ci,v,X){
  var b=BIB[bi],o=ov();
  var hh=head('شواهد '+b[1]+' '+ar(ci)+':'+ar(v),'')+'<div style="flex:1;overflow:auto;padding:12px">';
  if(!X||!X.length){
   hh+='<div style="border:2px dashed #d4a017;border-radius:12px;padding:16px;text-align:center;font-weight:900;color:#8a6d1f;line-height:2">الشواهد لسه مش متاحة للسفر ده</div>';
  }else{
   X.forEach(function(r){
    var rb=BIB[r[0]];if(!rb)return;
    var lbl=rb[1]+' '+ar(r[1])+':'+ar(r[2]);
    hh+='<button type="button" data-x="'+r[0]+','+r[1]+','+r[2]+'" style="display:block;width:100%;text-align:right;font:inherit;font-weight:800;font-size:14px;padding:11px 12px;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d;margin-bottom:6px">🔗 '+esc(lbl)+'</button>';
   });
  }
  hh+='<div style="margin-top:14px;font-size:11.5px;color:#7a86a1;font-weight:700;line-height:1.9">المصدر: OpenBible.info — رخصة CC BY</div></div>';
  o.innerHTML=hh;
  o.querySelector('#b8x').onclick=function(){close();renderCh(bi,ci,v)};
  Array.prototype.forEach.call(o.querySelectorAll('[data-x]'),function(el){
   el.onclick=function(){var p=el.getAttribute('data-x').split(',');renderCh(+p[0],+p[1],+p[2])};
  });
 }
 function tafsirView(bi,ci,v){
  var b=BIB[bi],txt=b[2][ci-1][v-1],ref=b[1]+' '+ar(ci)+':'+ar(v);
  var T=window.__T8||null,entry=T?(T[b[0]]||null):null,bodyTxt=null;
  if(entry){
   if(entry[ci]&&entry[ci][v])bodyTxt=entry[ci][v];
   else if(entry[b[0]+'|'+ci+'|'+v])bodyTxt=entry[b[0]+'|'+ci+'|'+v];
  }
  var o=ov();
  var h=head('التفسير','')+'<div style="flex:1;overflow:auto;padding:10px 12px 40px">'
   +'<div style="background:#fff8dc;border:2px solid #d4a017;border-radius:12px;padding:10px;font-size:15px;line-height:1.95">'+esc(txt)+'</div>'
   +'<div style="font-size:12px;font-weight:800;color:#5f6f93;margin:8px 2px">'+esc(ref)+'</div>';
  if(bodyTxt){
   h+='<div style="font-size:15px;line-height:2;padding:4px 2px">'+esc(bodyTxt)+'</div>';
  }else{
   h+='<div style="margin-top:12px;border:2px dashed #d4a017;border-radius:12px;padding:16px;text-align:center;font-weight:900;font-size:15px;color:#8a6d1f;line-height:2">التفسير لسه مش متاح للسفر ده</div>'
    +'<div style="margin-top:10px;font-size:12px;font-weight:700;color:#7a86a1;line-height:1.9;text-align:center">الواجهة جاهزة لاستقبال نص التفسير لما المصدر يتحدد ويتعتمد.</div>';
  }
  h+='</div>';
  o.innerHTML=h;
  o.querySelector('#b8x').onclick=function(){close();renderCh(bi,ci,v)};
 }
 function langView(bi,ci,v){
  var o=ov();
  function row(name,note,on){
   return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border:2px solid #d4a017;border-radius:12px;padding:11px 12px;margin-bottom:8px;background:'+(on?'#fff8dc':'#fff')+'">'
    +'<div style="font-weight:900;font-size:14.5px">'+name+'</div>'
    +'<div style="font-size:12px;font-weight:800;color:'+(on?'#0b1f4d':'#8a6d1f')+'">'+note+'</div></div>';
  }
  var h=head('اللغة','')+'<div style="flex:1;overflow:auto;padding:10px 12px 40px">'
   +row('العربية','متاح',true)
   +row('English','النص لسه مش متاح — محتاجين نسخة إنجليزية حرة',false)
   +row('اليوناني / القبطي','لسه مش متاح — محتاجين مصدر حر',false)
   +'<div style="margin-top:10px;font-size:12px;font-weight:700;color:#7a86a1;line-height:1.9">النص العربي هو الأساس. اللغات التانية بتتضاف لما يبقى عندنا نص حر مسموح بيه.</div>'
   +'</div>';
  o.innerHTML=h;
  o.querySelector('#b8x').onclick=function(){close();renderCh(bi,ci,v)};
 }
 function bmkView(){
  var BM=ls('b8bmk',[]);
  var h='<div style="font-weight:800;color:#5f6f93;margin-bottom:8px">'+ar(BM.length)+' علامة محفوظة</div>';
  if(!BM.length)h+='<div style="border:2px dashed #d4a017;border-radius:12px;padding:16px;text-align:center;font-weight:900;color:#8a6d1f">مفيش حاجة محفوظة لسه. اضغط على آية واختار «حفظ القراءة».</div>';
  else{
   BM.slice().reverse().forEach(function(x,i){
    var bi=BIB[x.b],ref=(bi?bi[1]:'?')+' '+ar(x.c)+':'+ar(x.v);
    h+='<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px">'
     +'<button type="button" data-jump="'+x.b+','+x.c+','+x.v+'" style="flex:1;text-align:right;font:inherit;font-weight:800;font-size:14px;padding:11px 12px;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d">🔖 '+esc(ref)+'</button>'
     +'<button type="button" data-del="'+(BM.length-1-i)+'" style="font:inherit;font-weight:900;font-size:14px;padding:11px 12px;border-radius:10px;border:2px solid #b3261e;background:#fff;color:#b3261e">✕</button></div>';
   });
  }
  var o=view(h,'محفوظاتي');
  var bb=o.querySelector('#b8b');
  bb.querySelectorAll('[data-jump]').forEach(function(el){el.onclick=function(){
   var p=el.getAttribute('data-jump').split(',');renderCh(+p[0],+p[1],+p[2]);
  }});
  bb.querySelectorAll('[data-del]').forEach(function(el){el.onclick=function(){
   var BM2=ls('b8bmk',[]);BM2.splice(+el.getAttribute('data-del'),1);ss('b8bmk',BM2);bmkView();
  }});
 }
 function toast(t){try{if(window.toast){window.toast(t);return}}catch(e){};var d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0b1f4d;color:#ffe9a8;padding:10px 16px;border-radius:12px;z-index:50000;font-weight:800';document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},1800)}
 function readLast(){
  var L=ls(K.l,null);
  if(L&&BIB[L.b])return renderCh(L.b,L.c);
  booksList();
 }
 function searchView(){
  var o=view('<div style="display:flex;gap:6px"><input id="b8q" placeholder="اكتب كلمة أو جملة" style="flex:1;font:inherit;font-size:16px;padding:10px;border-radius:12px;border:2px solid #d4a017"><button type="button" id="b8go" style="font:inherit;font-weight:900;padding:10px 14px;border-radius:12px;border:2px solid #0b1f4d;background:#0b1f4d;color:#ffe9a8">بحث</button></div><div id="b8r" style="margin-top:10px"></div>','بحث في الكتاب المقدس');
  var q=o.querySelector('#b8q'),r=o.querySelector('#b8r');
  function run(){
   var s=norm(q.value);if(!s){r.innerHTML='<div style="color:#5f6f93;font-weight:700">اكتب حاجة الأول</div>';return}
   r.innerHTML='<div style="font-weight:800;color:#5f6f93">بيدور…</div>';
   setTimeout(function(){
    var out=[],lim=200,t0=Date.now();
    for(var bi=0;bi<BIB.length&&out.length<lim;bi++){
     var b=BIB[bi];
     for(var ci=1;ci<=b[2].length&&out.length<lim;ci++){
      var ch=b[2][ci-1];
      for(var v=1;v<=ch.length;v++){
       if(norm(ch[v-1]).indexOf(s)>=0){
        out.push({bi:bi,ci:ci,v:v,t:ch[v-1]});
        if(out.length>=lim)break;
       }
      }
     }
    }
    var h='<div style="font-weight:800;color:#5f6f93;margin-bottom:8px">'+ar(out.length)+(out.length>=lim?'+':'')+' نتيجة · '+ar(Date.now()-t0)+' ms</div>';
    out.forEach(function(x,i){
     h+='<div data-r="'+i+'" style="border-bottom:1px solid #eadfbe;padding:8px 2px;cursor:pointer"><div style="font-weight:900;font-size:13px;color:#b3261e">'+esc(BIB[x.bi][1])+' '+ar(x.ci)+':'+ar(x.v)+'</div><div style="font-size:15px;line-height:1.9">'+esc(x.t.slice(0,220))+'</div></div>';
    });
    r.innerHTML=h;
    r.querySelectorAll('[data-r]').forEach(function(el){
     el.onclick=function(){var x=out[+el.getAttribute('data-r')];renderCh(x.bi,x.ci,x.v)};
    });
   },30);
  }
  o.querySelector('#b8go').onclick=run;
  q.onkeydown=function(e){if(e.key==='Enter')run()};
  q.focus();
 }
 function favView(){
  var F=ls(K.f,{}),N=ls(K.n,{});
  var ks=Object.keys(F);
  if(!ks.length)return view('<div style="color:#5f6f93;font-weight:700">مفيش آيات في المفضلة لسه.</div>','المفضلة');
  var h='';
  ks.forEach(function(k){
   var p=k.split('|'),bi=BIB.ix[p[0]],ci=+p[1],v=+p[2];
   if(bi==null)return;
   var t=BIB[bi][2][ci-1]&&BIB[bi][2][ci-1][v-1];
   if(!t)return;
   h+='<div data-f="'+esc(k)+'" style="border-bottom:1px solid #eadfbe;padding:8px 2px;cursor:pointer"><div style="font-weight:900;font-size:13px;color:#b3261e">'+esc(BIB[bi][1])+' '+ar(ci)+':'+ar(v)+'</div><div style="font-size:15px;line-height:1.9">'+esc(t)+'</div>'+(N[k]?'<div style="font-size:12.5px;color:#8a6d1f;font-weight:700">📝 '+esc(N[k])+'</div>':'')+'</div>';
  });
  var o=view(h,'المفضلة والملاحظات');
  o.querySelectorAll('[data-f]').forEach(function(el){
   el.onclick=function(){
    var p=el.getAttribute('data-f').split('|');
    renderCh(BIB.ix[p[0]],+p[1],+p[2]);
   };
  });
 }
 function planView(){
  var P=ls(K.p,null)||{start:new Date().toISOString().slice(0,10),years:1};
  var totalCh=0;BIB.forEach(function(b){totalCh+=b[2].length});
  var days=P.years===1?365:730;
  var per=totalCh/days;
  var start=new Date(P.start+'T00:00:00');
  var today=new Date();today.setHours(0,0,0,0);
  var dayNo=Math.floor((today-start)/86400000)+1;
  if(dayNo<1)dayNo=1;
  var from=Math.floor((dayNo-1)*per),to=Math.floor(dayNo*per);
  function at(idx){
   var n=0;
   for(var bi=0;bi<BIB.length;bi++){
    var L=BIB[bi][2].length;
    if(idx<n+L)return {bi:bi,ci:idx-n+1};
    n+=L;
   }
   return {bi:BIB.length-1,ci:BIB[BIB.length-1][2].length};
  }
  var h='<div style="font-weight:900;font-size:16px;margin-bottom:6px">خطة القراءة — يوم '+ar(dayNo)+' من '+ar(days)+'</div>'
   +'<div style="display:flex;gap:6px;margin-bottom:10px"><button type="button" id="b8y1" style="flex:1;font:inherit;font-weight:800;font-size:12.5px;padding:9px;border-radius:10px;border:2px solid #d4a017;background:'+(P.years===1?'#0b1f4d':'#fff')+';color:'+(P.years===1?'#ffe9a8':'#0b1f4d')+'">سنة</button>'
   +'<button type="button" id="b8y2" style="flex:1;font:inherit;font-weight:800;font-size:12.5px;padding:9px;border-radius:10px;border:2px solid #d4a017;background:'+(P.years===2?'#0b1f4d':'#fff')+';color:'+(P.years===2?'#ffe9a8':'#0b1f4d')+'">سنتين</button></div>'
   +'<div style="font-weight:800;color:#5f6f93;margin-bottom:6px">قراءة النهارده:</div>';
  for(var i=from;i<to;i++){
   var x=at(i);
   h+='<button type="button" data-p="'+i+'" style="display:block;width:100%;text-align:right;font:inherit;font-weight:800;font-size:14px;padding:10px;margin:6px 0;border-radius:10px;border:2px solid #d4a017;background:#fff;color:#0b1f4d">'+esc(BIB[x.bi][1])+' '+ar(x.ci)+'</button>';
  }
  var o=view(h,'خطة القراءة');
  o.querySelectorAll('[data-p]').forEach(function(el){
   el.onclick=function(){var x=at(+el.getAttribute('data-p'));renderCh(x.bi,x.ci)};
  });
  o.querySelector('#b8y1').onclick=function(){P.years=1;ss(K.p,P);planView()};
  o.querySelector('#b8y2').onclick=function(){P.years=2;ss(K.p,P);planView()};
 }
 function entry(){
  var C=document.getElementById('mxc');
  if(!C||!window.__curTab||window.__curTab!=='bk')return;
  if(C.querySelector('#b8enter'))return;
  var d=document.createElement('div');
  d.id='b8enter';
  d.style.cssText='margin:8px 0;display:flex;gap:6px;flex-wrap:wrap';
  d.innerHTML='<button type="button" style="flex:1;font:inherit;font-weight:900;font-size:13.5px;padding:11px;border-radius:12px;border:2px solid #0b1f4d;background:#0b1f4d;color:#ffe9a8">📖 افتح القارئ — قراءة وبحث وملاحظات</button>'
   +'<button type="button" style="font:inherit;font-weight:800;font-size:12.5px;padding:11px;border-radius:12px;border:2px solid #d4a017;background:#fff8dc;color:#0b1f4d">⏵ آخر قراءة</button>';
  var bs=d.querySelectorAll('button');
  bs[0].onclick=function(){load().then(function(){readLast()},function(){toast('ملف الكتاب مش متحمّل')})};
  bs[1].onclick=function(){load().then(function(){readLast()})};
  C.insertBefore(d,C.firstChild);
 }
 setInterval(entry,900);
 setTimeout(entry,800);
 window.__b8open=function(){load().then(function(){readLast()})};
}catch(e){}
})();
