/* حسابات الأعياد والأصوام — ثوابت قبطية + متحركة من عيد القيامة */
window.SMFeasts=(function(){
  var CM=['توت','بابه','هاتور','كيهك','طوبة','أمشير','برمهات','برمودة','بشنس','بؤونة','أبيب','مسرى','النسيء'];
  function jdn(y,m,d){var a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;
    return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045}
  function easter(y){var a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,
    m=Math.floor((d+e+114)/31),dd=((d+e+114)%31)+1;
    var gap=Math.floor(y/100)-Math.floor(y/400)-2; /* الفرق بين اليولياني والجريجوري: 13 يومًا حتى 2099، 14 من 2100 */
    var j=jdn(y,m,dd)+gap, dt=new Date(Date.UTC(2000,0,1));
    dt.setUTCDate(dt.getUTCDate()+(j-jdn(2000,1,1)));
    return new Date(dt.getUTCFullYear(),dt.getUTCMonth(),dt.getUTCDate());}
  function addDays(dt,n){var d=new Date(dt.getTime());d.setDate(d.getDate()+n);return d}
  function copticNY(y){/* 1 توت = 11 سبتمبر، و12 سبتمبر في السنة اللي قبل سنة كبيسة جريجورية (مع استثناء القرون غير الكبيسة زي 2100) */
    var nextLeap=((y+1)%4===0)&&!(((y+1)%100===0)&&((y+1)%400!==0));
    return new Date(y,8,nextLeap?12:11)}
  function copticMD(d){var y=d.getFullYear(),ny=copticNY(y);
    if(d<ny){y=y-1;ny=copticNY(y)}
    var days=Math.floor((d-ny)/86400000)+1;
    var m=Math.min(13,Math.ceil(days/30)),day=days-(m-1)*30;
    return {m:m,d:day,y:y-283};}
  function copticToGreg(y,m,d){var ny=copticNY(y+283);var dt=new Date(ny.getTime());dt.setDate(dt.getDate()+(m-1)*30+(d-1));return dt}
  var AR='٠١٢٣٤٥٦٧٨٩';
  function ar(s){return String(s).replace(/[0-9]/g,function(x){return AR[+x]})}
  var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var GM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var FIXED=[[4,28,'آخر أيام صوم الميلاد (٢٨ كيهك)'],[4,29,'عيد الميلاد المجيد'],[5,11,'عيد الغطاس'],
    [6,8,'دخول المسيح الهيكل'],[7,29,'عيد البشارة'],[9,24,'دخول المسيح أرض مصر'],
    [11,5,'عيد الرسل — بطرس وبولس'],[11,1,'بداية صوم العذراء'],[11,13,'عيد التجلي'],
    [11,15,'آخر أيام صوم العذراء'],[11,16,'صعود جسد العذراء مريم'],[1,1,'عيد النيروز — رأس السنة القبطية'],
    [1,17,'عيد الصليب المجيد'],[3,16,'بداية صوم الميلاد — ٤٣ يوم']];
  function list(year){
    var out=[],E=easter(year);
    FIXED.forEach(function(f){
      var cands=[copticToGreg(year-284,f[0],f[1]),copticToGreg(year-283,f[0],f[1])];
      var dt=null;
      for(var k=0;k<cands.length;k++){ if(cands[k].getFullYear()===year){ dt=cands[k]; break } }
      if(!dt)dt=cands[0];
      out.push({dt:dt,name:f[2]});
    });
    [[-69,'صوم يونان (نينوى) — ٣ أيام'],[-55,'بداية الصوم الكبير'],[-7,'أحد الشعانين'],
     [-6,'أسبوع الآلام'],[0,'عيد القيامة المجيد'],[39,'عيد الصعود'],[49,'عيد العنصرة (حلول الروح القدس)'],
     [50,'بداية صوم الرسل']].forEach(function(m){ out.push({dt:addDays(E,m[0]),name:m[1]}) });
    out.sort(function(a,b){return a.dt-b.dt});
    return out.map(function(x){
      var c=copticMD(x.dt);
      return {name:x.name,
        greg:WD[x.dt.getDay()]+' '+ar(x.dt.getDate())+' '+GM[x.dt.getMonth()]+' '+ar(x.dt.getFullYear()),
        coptic:ar(c.d)+' '+(CM[c.m-1]||'')+' '+ar(c.y),
        iso:x.dt.getFullYear()+'-'+('0'+(x.dt.getMonth()+1)).slice(-2)+'-'+('0'+x.dt.getDate()).slice(-2)};
    });
  }
  return {list:list,easter:easter,copticMD:copticMD};
})();
