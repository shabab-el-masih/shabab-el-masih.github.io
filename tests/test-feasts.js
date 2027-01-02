/* اختبار تلقائي لحسابات الأعياد في data/feasts.js
   التشغيل من جذر الموقع:  node tests/test-feasts.js
   - يطبع PASS/FAIL لكل تاريخ ويخرج بكود 1 لو أي تاريخ اتغيّر.
   - كل التواريخ هنا متحقَّق منها من مصدر قبطي مستقل (الأنبا تكلا) أو من خوارزمية الفصح اليولياني.
   لو التصحيح اتمسح أو الحساب اتغيّر، الاختبار بيمسكها فورًا. */
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');

const SRC=path.join(__dirname,'..','data','feasts.js');
function loadFeasts(){
  const src=fs.readFileSync(SRC,'utf8');
  const ctx={window:{}};vm.createContext(ctx);vm.runInContext(src,ctx);
  return ctx.window.SMFeasts;
}

// ---- ١) تواريخ ثابتة متحقَّق منها بالمصدر ----
const FIXED={
  2027:{'عيد الميلاد المجيد':'2027-01-07','عيد الغطاس':'2027-01-19',
        'عيد النيروز — رأس السنة القبطية':'2027-09-12'},
  2028:{'عيد الميلاد المجيد':'2028-01-08','عيد الغطاس':'2028-01-20',
        'عيد النيروز — رأس السنة القبطية':'2028-09-11'},
  2032:{'عيد الميلاد المجيد':'2032-01-08','عيد الغطاس':'2032-01-20'},
  2099:{'عيد النيروز — رأس السنة القبطية':'2099-09-11'},
  2100:{'عيد النيروز — رأس السنة القبطية':'2100-09-11'}
};
// ---- ٢) عيد القيامة: الفصح اليولياني + الفرق مع الجريجوري ----
// (13 يومًا حتى 2099، و14 يومًا من 2100)
const EASTER={
 2027:'2027-05-02',2028:'2028-04-16',2029:'2029-04-08',2030:'2030-04-28',
 2031:'2031-04-13',2032:'2032-05-02',2033:'2033-04-24',2034:'2034-04-09',
 2035:'2035-04-29',2036:'2036-04-20',2037:'2037-04-05',2038:'2038-04-25',
 2039:'2039-04-17',2040:'2040-05-06',2041:'2041-04-21',2042:'2042-04-13',
 2043:'2043-05-03',2044:'2044-04-24',2045:'2045-04-09',2046:'2046-04-29',
 2047:'2047-04-21',2048:'2048-04-05',2049:'2049-04-25',2050:'2050-04-17',
 2099:'2099-04-12',2100:'2100-05-02',2101:'2101-04-24'
};
// ---- ٣) العنصرة = القيامة + ٤٩ يومًا (بعدها ٧ أسابيع) ----
const PENTECOST={
 2027:'2027-06-20',2028:'2028-06-04',2029:'2029-05-27',2030:'2030-06-16',
 2031:'2031-06-01',2032:'2032-06-20',2033:'2033-06-12',2034:'2034-05-28',
 2035:'2035-06-17',2100:'2100-06-20',2101:'2101-06-12'
};

let pass=0,fail=0;
const failList=[];
function check(year,name,expected,list){
  const item=list.find(x=>x.name===name || x.name.startsWith(name));
  if(!item){ fail++; failList.push(`MISSING ${year} ${name}`); return; }
  if(item.iso!==expected){ fail++; failList.push(`FAIL ${year} ${name}: got ${item.iso}, expected ${expected}`); }
  else pass++;
}

const F=loadFeasts();
for(const [y,obj] of Object.entries(FIXED)){ const L=F.list(+y); for(const [n,v] of Object.entries(obj)) check(+y,n,v,L); }
for(const [y,v] of Object.entries(EASTER)) check(+y,'عيد القيامة المجيد',v,F.list(+y));
for(const [y,v] of Object.entries(PENTECOST)) check(+y,'عيد العنصرة',v,F.list(+y));

// ---- ٤) ثبات عبر المناطق الزمنية: نفس المخرجات في القاهرة وUTC ونيويورك ----
function runInTZ(tz){
  const code=`const fs=require('fs'),vm=require('vm');const c={window:{}};vm.createContext(c);`+
    `vm.runInContext(fs.readFileSync(${JSON.stringify(SRC)},'utf8'),c);`+
    `const L=c.window.SMFeasts.list(2028).map(x=>x.name+'='+x.iso).join('|');process.stdout.write(L);`;
  return cp.execFileSync(process.execPath,['-e',code],{env:{...process.env,TZ:tz},encoding:'utf8'});
}
try{
  const base=runInTZ('Africa/Cairo');
  for(const tz of ['UTC','America/New_York','Asia/Tokyo']){
    if(runInTZ(tz)!==base){ fail++; failList.push(`FAIL timezone ${tz}: النتيجة بتتغيّر مع التوقيت`); }
    else pass++;
  }
}catch(e){ fail++; failList.push('FAIL timezone check crashed: '+e.message); }

console.log(failList.join('\n'));
console.log(`\nfeasts: ${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
