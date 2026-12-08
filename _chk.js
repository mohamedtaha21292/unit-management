
const KEY='ums_v1';
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DOMAINS=[
 {k:'doc',ar:'التوثيق',en:'Documentation',keys:['doc3','doc0','doc2','doc1'],items:['التأكد من هوية المريض والرقم الطبي','موافقة المريض على إقرار المنظار','توثيق Time-out قبل البدء','اكتمال تقرير الإجراء بالنتيجة والتوصيات']},
 {k:'inf',ar:'مكافحة العدوى',en:'Infection Control',items:['غسيل الأيدي قبل وبعد الإجراء','سجل إعادة معالجة المناظير','أدوات الحماية متوفرة PPE','فصل المخلفات وفق التصنيف']},
 {k:'pat',ar:'سلامة المريض',en:'Patient Safety',items:['اكتمال قائمة التحقق قبل الإجراء','مراقبة العلامات الحيوية أثناء التهدئة','جاهزية عربة الطوارئ واكتمال محتوياتها','إجراءات الحماية من السقوط مطبقة']},
 {k:'eqp',ar:'المعدات والأدوية',en:'Equipment & Medication',items:['فحص تشغيل الأجهزة قبل الاستخدام','صلاحية أدوية الطوارئ','توافر الأدوية والمستلزمات','توثيق الأعطال والإبلاغ عنها']},
 {k:'mgt',ar:'إدارة الوحدة',en:'Unit Management',keys:['mgt0','mgt2','mgt3'],items:['تحديث جدول العمل وتغطية الفريق','مراجعة مؤشرات الأداء الشهرية','مراجعة سجل الحوادث واكتمال البلاغات']}
];

const ITEMS=[];DOMAINS.forEach((d,di)=>d.items.forEach((t,ii)=>ITEMS.push({k:(d.keys&&d.keys[ii])||(d.k+ii),di,ii,t,ar:d.ar})));
const INC_TYPES=['سقوط مريض','خطأ دواء','نقص مستلزمات','عطل بجهاز','خطأ هوية مريض','خطأ عينة أو تحضير','إصابة وخز إبرة','تلف معدة أو نطاق','عدوى مرتبطة بالإجراء','شكوى مريض'];
const SEVS=[{k:'low',ar:'منخفضة',c:'var(--ok)'},{k:'mid',ar:'متوسطة',c:'var(--warn)'},{k:'high',ar:'عالية',c:'var(--bad)'},{k:'crit',ar:'حرجة',c:'#7f1d1d'}];
const ISTATUS=[{k:'open',ar:'مفتوح'},{k:'invest',ar:'تحت التحقيق'},{k:'action',ar:'إجراء تصحيحي'},{k:'closed',ar:'مغلق'}];
const DIMS=[{k:'att',ar:'الالتزام والحضور'},{k:'qual',ar:'جودة العمل'},{k:'team',ar:'العمل الجماعي'},{k:'doc',ar:'التوثيق'},{k:'init',ar:'المبادرة والتحسين'}];
const DEF={v:1,audits:[],actions:[],incidents:[],kpis:{},targets:{cases:300,compl:1},perf:[],extraStaff:[],seq:1,cfg:{incDays:14}};
let S=load(),F={},DEMO=false;

function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!o)return JSON.parse(JSON.stringify(DEF));
 const d=Object.assign(JSON.parse(JSON.stringify(DEF)),o);
 if(d.audits&&d.audits.length)d.audits.forEach(a=>{if(a&&a.res)Object.keys(a.res).forEach(k=>{if(a.res[k]==='na')delete a.res[k]})});
 return d;}
function save(){try{localStorage.setItem(KEY+'_bak',localStorage.getItem(KEY)||'');localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('تعذر الحفظ — مساحة المتصفح ممتلئة')}}
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
function ymd(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pd(s){const a=String(s||'').split('-').map(Number);return new Date(a[0],(a[1]||1)-1,a[2]||1)}
function addDays(s,n){const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)}
function ago(s){return Math.round((pd(ymd())-pd(s))/86400000)}
function fdate(s){if(!s)return '—';const d=pd(s);return d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear()}
function fshort(s){if(!s)return '—';const d=pd(s);return d.getDate()+' '+MONTHS[d.getMonth()]}
function eom(){const d=new Date();return ymd(new Date(d.getFullYear(),d.getMonth()+1,0))}
function mk(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function kpiMonthList(){const out=[],d=new Date();
 for(let i=5;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);out.push(mk(x))}
 const cur=mk();
 kpiMonths().forEach(m=>{if(/^\d{4}-\d{2}$/.test(m)&&m<cur&&out.indexOf(m)<0)out.push(m)});
 return out.sort()}
function fm(k){const a=String(k).split('-');return MONTHS[+a[1]-1]+' '+a[0]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function num(n){return (n==null||n==='')?'—':Number(n).toLocaleString('en-US')}
function toast(t){const b=document.getElementById('flt');b.innerHTML='<div class="card" style="margin:0;text-align:center;font-weight:700">'+esc(t)+'</div>';b.classList.add('on');clearTimeout(window._tt);
 window._tt=setTimeout(()=>{b.classList.remove('on');const c=cur();if(c.v==='audit'&&c.id==='new'){b.innerHTML='';auditBar()}},1800)}

/* ---------- derived ---------- */
function score(a){let ok=0,bad=0;ITEMS.forEach(i=>{const r=a.res&&a.res[i.k];if(r==='ok')ok++;else if(r==='bad')bad++});
 return (ok+bad)?Math.round(ok*100/(ok+bad)):0}
function badItems(a){return ITEMS.filter(i=>a.res&&a.res[i.k]==='bad')}
function lastAudit(){return S.audits.slice().sort((x,y)=>y.date<x.date?-1:1)[0]||null}
function openActions(){return S.actions.filter(a=>a.status!=='done')}
function openIncidents(){return S.incidents.filter(i=>i.status!=='closed')}
function kpiMonths(){return Object.keys(S.kpis).sort()}
function incDays(){return (S.cfg&&+S.cfg.incDays)||14}
function setIncDays(v){const n=Math.max(1,Math.min(120,+v||14));S.cfg=S.cfg||{};S.cfg.incDays=n;save();toast('مدة متابعة الحادثة '+n+' يوم');render()}
function incTypes(){return (S.cfg&&Array.isArray(S.cfg.incTypes))?S.cfg.incTypes:INC_TYPES.slice()}
function pickIncType(k){const L=incTypes();if(!L[k])return;F.inc=F.inc||{date:ymd(),time:nowHM(),desc:'',type:''};F.inc.type=(F.inc.type===L[k]?'':L[k]);render()}
function addIncType(){const L=incTypes();
 openSheet('نوع حادثة جديد','<input id="nt" placeholder="اسم النوع"><div class="row" style="margin-top:10px"><button class="btn" onclick="saveIncType()">حفظ</button><button class="btn gh" onclick="closeSheet()">إلغاء</button></div>'
 +(L.length?'<label class="f" style="margin-top:16px">الأنواع الحالية</label>'+L.map((t,k)=>'<div class="item"><div class="tx">'+esc(t)+'</div><button class="btn ico gh" title="مسح" onclick="delIncType('+k+')">✕</button></div>').join(''):''))}
function delIncType(k){const L=incTypes().slice();const t=L[k];if(t==null)return;
 confirmBox('مسح النوع «'+t+'» من القائمة؟',()=>{L.splice(k,1);S.cfg=S.cfg||{};S.cfg.incTypes=L;save();closeSheet();F.inc&&F.inc.type===t&&(F.inc.type='');render();toast('تم مسح النوع')})}
function saveIncType(){const el=document.getElementById('nt');const v=((el&&el.value)||'').trim();
 if(!v){toast('اكتب النوع');return}
 S.cfg=S.cfg||{};const L=incTypes();if(L.indexOf(v)<0)L.push(v);S.cfg.incTypes=L;save();
 F.inc=F.inc||{date:ymd(),time:nowHM(),desc:'',type:''};F.inc.type=v;closeSheet();render();toast('تم إضافة النوع')}
function lastKpi(){const m=kpiMonths();return m.length?S.kpis[m[m.length-1]]:null}
const PROC_BASE=[{k:'meda',ar:'معدة'},{k:'colon',ar:'قولون'},{k:'both',ar:'معدة وقولون'},{k:'ercp',ar:'ERCP'},{k:'lb',ar:'L.B'},{k:'bm',ar:'Bone marrow'},{k:'tee',ar:'TEE'},{k:'bronch',ar:'Bronchoscopy'}];
function procList(){const ex=(S.cfg&&Array.isArray(S.cfg.kpiExtra))?S.cfg.kpiExtra:[];return PROC_BASE.concat(ex.map(e=>({k:e.k,ar:e.ar,extra:true})))}
function extraProc(){return procList().slice(4)}
function totalCases(v){v=v||{};return procList().reduce((a,p)=>a+(+v[p.k]||0),0)}
function extraTable(TRfn,Tfn){const exs=extraProc();if(!exs.length)return '';let rows='';
 kpiMonths().slice().reverse().slice(0,12).forEach(m=>{const v=S.kpis[m];if(!v)return;const vals=exs.map(p=>+v[p.k]||0);if(!vals.some(x=>x>0))return;
  rows+=TRfn([fm(m)].concat(vals.map(x=>num(x))).concat(['<b>'+num(vals.reduce((a,b)=>a+b,0))+'</b>']))});
 if(!rows)return '';
 return '<div class="printonly" style="margin-top:8px"><div style="font-weight:800;font-size:10px;color:#0f5a5f;margin:0 0 3px">إجراءات أخرى</div>'+Tfn(['الشهر'].concat(exs.map(p=>p.ar)).concat(['الإجمالي']),rows)+'</div>'}
function ktotText(){return 'إجمالي الحالات: '+num(totalCases(F.kpiVals||{}))}
function kpiRows(v){const t=S.targets;const rows=[];
 const cases=totalCases(v),compl=+v.compl||0;
 rows.push({k:'cases',ar:'إجمالي الحالات',val:cases,tar:t.cases,ok:cases>=t.cases,unit:'حالة',dir:'up',pct:t.cases?Math.min(100,Math.round(cases*100/t.cases)):0});
 rows.push({k:'compl',ar:'معدل المضاعفات',val:cases?(compl*100/cases):0,tar:t.compl,ok:cases?((compl*100/cases)<=t.compl):true,unit:'%',dir:'down'});
 return rows}
function perfScore(p){const s=p.s||{};const v=DIMS.map(d=>+s[d.k]||0);const avg=v.reduce((a,b)=>a+b,0)/DIMS.length;return Math.round(avg*20)}
function band(sc){return sc>=85?{ar:'ممتاز',c:'ok'}:sc>=70?{ar:'جيد',c:'pri'}:sc>=60?{ar:'يحتاج متابعة',c:'warn'}:{ar:'خطة تحسين',c:'bad'}}
function staffNames(){const out=[];S.extraStaff.forEach(n=>out.push(n));
 try{const raw=localStorage.getItem('endo_sys_v4')||localStorage.getItem('endo_sys_v3');
  if(raw){const o=JSON.parse(raw);(o.staff||[]).forEach(s=>{if(s&&s.name&&!out.includes(s.name))out.push(s.name)})}}catch(e){}
 S.perf.forEach(p=>{if(p.name&&!out.includes(p.name))out.push(p.name)});
 return out}

/* ---------- follow-up: one list of everything still open ---------- */
function followItems(){
 const out=[],t=ymd();
 openActions().forEach(a=>out.push({id:a.id,kind:'act',src:a.src,title:a.title,owner:a.owner||'',due:a.due||'',raw:a,
  sub:(a.src==='audit'?'إجراء تصحيحي · مراجعة':a.src==='inc'?'إجراء تصحيحي · حادثة':'خطة تحسين · أداء')}));
 openIncidents().forEach(i=>{const due=addDays(i.date,incDays());
  out.push({id:i.id,kind:'inc',src:'inc',title:'حادثة: '+i.type+(i.desc?' — '+i.desc:''),owner:i.owner||'',due,raw:i,
   sub:'حادثة'+((SEVS.find(s=>s.k===i.sev)||{}).ar?' '+SEVS.find(s=>s.k===i.sev).ar:'')+' · مفتوحة '+(ago(i.date)||0)+' يوم'})});
 const la=lastAudit();
 const cm=ymd().slice(0,7);
 if(!(la&&String(la.date||'').slice(0,7)===cm))
  out.push({id:'audit',kind:'audit',src:'audit',cad:'monthly',title:la?'جولة مراجعة نظم الإدارة':'أول جولة مراجعة',owner:'م. محمد طه',due:eom(),
   raw:la,sub:la?'آخر جولة '+fdate(la.date)+' · '+score(la)+'%':'لم تُسجل أي جولة بعد'});
 const lk=lastKpi();
 const kpiThisMonth=!!(lk&&String(lk.m||'').slice(0,7)===cm);
 if(kpiThisMonth){const bad=kpiRows(lk).filter(r=>!r.ok);
  bad.forEach(r=>out.push({id:'kpi'+r.k,kind:'kpi',src:'kpi',cad:'monthly',title:r.ar+' تحت المستهدف ('+fm(lk.m)+')',owner:'م. محمد طه',due:eom(),
   raw:r,sub:'الحالي '+r.val.toFixed(r.unit==='%'?1:0)+r.unit+' · '+(r.dir==='up'?'الهدف ':'الحد الأقصى ')+r.tar+r.unit}));
 } else out.push({id:'kpi',kind:'kpi',src:'kpi',cad:'monthly',title:'تسجيل أرقام الشهر',owner:'م. محمد طه',due:eom(),raw:null,sub:'لا توجد أرقام مسجلة لهذا الشهر'});
 const team=teamStats();
 if(team.low.length)out.push({id:'perf',kind:'perf',src:'perf',title:'خطة تحسين لـ '+team.low.map(p=>p.name).join(' و '),owner:'م. محمد طه',due:addDays(t,7),raw:null,
  sub:'تقييم أقل من 60% — يحتاج خطة ومتابعة'});
 out.forEach(o=>{const d=o.due?ago(o.due)*-1:null;o.days=d});
 return out}
function buckets(){const it=followItems();const b={late:[],week:[],later:[],none:[]};
 it.forEach(o=>{if(o.days==null)b.none.push(o);else if(o.days<0)b.late.push(o);else if(o.days<=7)b.week.push(o);else b.later.push(o)});
 [b.late,b.week,b.later,b.none].forEach(a=>a.sort((x,y)=>(x.days==null?999:x.days)-(y.days==null?999:y.days)));
 return b}
function teamStats(){const by={};S.perf.forEach(p=>{const cur=by[p.name];if(!cur||(p.date||'')>(cur.date||''))by[p.name]=p});
 const list=Object.values(by).map(p=>({name:p.name,sc:perfScore(p),date:p.date}));
 return {list:list.sort((a,b)=>b.sc-a.sc),avg:list.length?Math.round(list.reduce((a,b)=>a+b.sc,0)/list.length):0,
  low:list.filter(p=>p.sc<60)}}

/* ---------- routing ---------- */
const ROUTES=['home','audit','kpi','perf','inc','follow'];
function go(h){location.hash='#/'+h}
function cur(){const h=(location.hash||'#/home').replace(/^#\/?/,'').split('/');return {v:h[0]||'home',id:h[1]||''}}
function render(){
 const c=cur();
 const views={home:viewHome,audit:viewAudit,kpi:viewKpi,perf:viewPerf,inc:viewInc,follow:viewFollow,report:viewReport,staffrep:viewStaff,pubrep:viewPub};
 const f=views[c.v]||viewHome;
 const noFt=(c.v==='report'||c.v==='staffrep'||c.v==='pubrep');
 document.getElementById('app').innerHTML=backBar()+f(c.id)+(noFt?'':footer());
 window.scrollTo(0,0);
 if(c.v==='audit'&&c.id==='new')F.audit=F.audit||{date:ymd(),auditor:'م. محمد طه',res:{},note:''};
}
function footer(){return '<div class="ft" dir="ltr"><b>Mr. Mohamed Taha</b><br>H.N - Endoscopy</div>'}
function chip6(v,l,c,g,src,sc){return '<div class="six1" onclick="go(\''+g+'\')"><b style="color:var(--'+c+')">'+v+'</b><span>'+l+'</span><i style="color:'+sc+'">'+src+'</i></div>'}

/* ================= HOME ================= */
function viewHome(){
 const b=buckets(),la=lastAudit(),lk=lastKpi(),team=teamStats();
 const openAll=b.late.length+b.week.length+b.later.length+b.none.length;
 const cmk=ymd().slice(0,7);
 const lkCur=(lk&&String(lk.m||'').slice(0,7)===cmk)?lk:null;
 const kbad=lkCur?kpiRows(lkCur).filter(r=>!r.ok).length:0;
 const incs=openIncidents();
 const oldest=incs.length?Math.max.apply(null,incs.map(i=>ago(i.date))):0;
 const srowHtml=(la?('<div class="srow"><div class="ring sm" style="--p:'+score(la)+'%"><i>'+score(la)+'</i></div>'
 +'<div style="flex:1"><div style="font-weight:800;font-size:13px">آخر مراجعة '+score(la)+'%</div>'
 +'<div class="sub" style="font-size:11px">'+fdate(la.date)+(badItems(la).length?' · '+badItems(la).length+' ملاحظة':' · بدون ملاحظات')+'</div></div></div>'):'');
 const chips=[];
 chips.push(chip6(team.list.length?team.avg+'%':'—','تقييم الفريق',team.list.length?(team.avg>=85?'ok':team.avg>=70?'pri':'bad'):'mut','perf','الأداء','#6d28d9'));
 chips.push(chip6(incs.length,'حوادث مفتوحة',incs.length?'bad':'ok','inc','الحوادث','#dc2626'));
 chips.push(chip6(incs.length?oldest:'—','أقدم حادثة',incs.length?'warn':'mut','inc','الحوادث','#dc2626'));
 chips.push(chip6(kbad,'تحت المستهدف',kbad?'bad':'ok','kpi','المؤشرات','#b45309'));
 chips.push('<div class="six1" onclick="go(\'follow\')"><b style="color:var(--'+(b.late.length?'bad':(openAll?'warn':'ok'))+')">'+openAll+'</b><span>متابعة مفتوحة</span><i style="color:#14707a">المتابعة</i>'+(b.late.length?'<u>منها '+b.late.length+' متأخر</u>':'')+'</div>');
 const statbox='<div class="card statbox">'
 +'<div class="sth"><span class="stt">حالة الوحدة <span class="e">UNIT STATUS</span></span><span class="vo">عرض فقط</span></div>'
 +srowHtml
 +'<div class="six'+(chips.length===5?' five':'')+'">'+chips.join('')+'</div>'
 +'</div>';
 return statbox+'<div class="card"><div class="h2">أقسام النظام <span class="e">SYSTEM SECTIONS</span></div><div class="secgrid">'
 +sec('audit','b1','مراجعة نظم الإدارة','Auditing Management Systems',la?('آخر جولة '+score(la)+'%'):'ابدأ جولة مراجعة','M9 5h6M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 13l2 2 4-4')
 +sec('kpi','b2','مؤشرات الأداء','Key Performance Indicators (KPIs)',lkCur?(num(totalCases(lkCur))+' حالة · '+fm(lkCur.m)):'سجّل أرقام الشهر','M4 20V11M10 20V4M16 20v-6M22 20H2')
 +sec('perf','b3','إدارة الأداء','Performance Management',team.list.length?('متوسط الفريق '+team.avg+'%'):'قيّم الفريق','M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11.2a3 3 0 1 0 0-6M18 20c0-2.4-.9-4.4-2.4-5.5')
 +sec('inc','b4','الإبلاغ عن الحوادث والتحقيق','Incident Reporting & Investigation',incs.length?(incs.length+' حادثة — راجعها'):'لا توجد حوادث مفتوحة','M12 3.5l8.5 15.5H3.5zM12 9.5v4M12 16.5h.01')
  +'</div>'
+'<div class="stile wide b5" onclick="go(\'follow\')">'
 +'<div class="top"><div class="sic"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h10l-1 3 1 3H4zM4 4v17M14.5 13.5h5M14.5 17.5h5"/></svg></div>'
 +'<div><div class="st1">نقطة المتابعة</div><div class="st2">FOLLOW-UP</div></div></div>'
 +'<div class="badges"><span class="badge bad">متأخر '+b.late.length+'</span><span class="badge warn">هذا الأسبوع '+b.week.length+'</span><span class="badge pri">لاحقاً '+b.later.length+'</span></div>'
 +'</div>'
 +'</div>'
 +'<div class="card"><div class="h2">التقارير <span class="e">REPORTS</span></div><div class="replist">'
+'<div class="reprow r1" onclick="go(\'report\')"><div class="ric"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/></svg></div><div><b>تقرير مفصل</b><div class="rmut">كل حاجة بالأرقام: مؤشرات، مراجعات، أداء، حوادث، متابعة</div></div><span class="rtag">PDF</span></div>'
+'<div class="reprow r2" onclick="go(\'staffrep\')"><div class="ric"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11.2a3 3 0 1 0 0-6M18 20c0-2.4-.9-4.4-2.4-5.5"/></svg></div><div><b>تقرير الزملاء</b><div class="rmut">تقييم كل زميل لوحده بالمعايير والسجل — داخلي</div></div><span class="rtag">PDF</span></div>'
+'<div class="reprow r3" onclick="go(\'pubrep\')"><div class="ric"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18"/></svg></div><div><b>نسخة للجهات الخارجية</b><div class="rmut">بلا أسماء ولا درجات فردية — أرقام مجمّعة فقط</div></div><span class="rtag">PDF</span></div>'
+'</div></div>'
}
function secHead(en,ar){return '<div class="sechd"><div class="e">'+en+'</div><div class="a">'+ar+'</div></div>'}
function sec(r,cls,t1,t2,t3,path){
 return '<div class="stile '+cls+'" onclick="go(\''+r+'\')"><div class="sic"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg></div>'
 +'<div class="st1">'+t1+'</div><div class="st2">'+t2+'</div><div class="st3">'+t3+'</div></div>'}
function arw(){return '<span class="arw"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>'}
function st3(){var a=[].slice.call(arguments);return a.map(function(x,i){return '<span class="nw">'+x+(i<a.length-1?' ·':'')+'</span>'}).join(' ')}
function backBar(){
 const c=cur(),ar='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
 if(c.v==='home')return '<button class="back" onclick="backToCover()">'+ar+'رجوع لشاشة الدخول</button>';
 if(c.v==='report'||c.v==='staffrep'||c.v==='pubrep')return '<button class="back" onclick="go(\'home\')">'+ar+'رجوع للرئيسية</button>';
 if(c.id)return '<button class="back" onclick="go(\''+c.v+'\')">'+ar+'رجوع</button>';
 return '<button class="back" onclick="go(\'home\')">'+ar+'رجوع للأقسام</button>'}
function backToCover(){const c=document.getElementById('cover');if(c){c.style.display='';c.classList.remove('off')}if(!window._cvT){cvTick();window._cvT=setInterval(cvTick,1000)}}

/* ================= 1) AUDIT ================= */
function viewAudit(id){
 const H=secHead('Auditing Management Systems','مراجعة نظم الإدارة','جولة على بنود الوحدة: كل بند بضغطة (مطابق أو ملاحظة)، والنتيجة والنسبة تتحسب لوحدها.');
 if(id==='new')return H+viewAuditNew();
 if(id)return H+viewAuditDetail(id);
 const list=S.audits.slice().sort((a,b)=>b.date<a.date?-1:1);
 const la=list[0];
 let h=H+'<button class="btn" style="margin-bottom:12px" onclick="go(\'audit/new\')">+ جولة مراجعة جديدة</button>';
 if(!list.length)return h+'<div class="card"><div class="empty">لا توجد جولات مراجعة.</div></div>';
 h+='<div class="card"><div class="h2">آخر جولة <span class="e">LAST ROUND</span></div><div style="display:flex;gap:14px;align-items:center">'
 +'<div class="ring" style="--p:'+score(la)+'%"><i>'+score(la)+'</i></div><div style="flex:1">'
 +'<div style="font-weight:800">'+fdate(la.date)+'</div><div class="mut">'+esc(la.auditor||'')+' · '+(badItems(la).length+' ملاحظة')+'</div></div></div>'
 +domainBars(la)+'</div>';
 h+='<div class="card"><div class="h2">سجل الجولات <span class="e">HISTORY</span></div>';
 h+=list.map(a=>{const sc=score(a);const bd=band(sc);
  return '<div class="item" onclick="go(\'audit/'+a.id+'\')" style="cursor:pointer"><div class="tx"><b>'+fdate(a.date)+'</b>'
  +'<div class="meta"><span class="badge '+bd.c+'">'+sc+'%</span><span>'+badItems(a).length+' ملاحظة</span></div></div>'
  +'<button class="btn ico gh" title="مسح" onclick="event.stopPropagation();delAudit(\''+a.id+'\')">✕</button></div>'}).join('')
 +'</div>';
 return h}
function domainBars(a){
 return DOMAINS.map(d=>{const its=ITEMS.filter(i=>i.di===DOMAINS.indexOf(d));
  let ok=0,bad=0;its.forEach(i=>{const r=a.res[i.k];if(r==='ok')ok++;else if(r==='bad')bad++});
  const ans=ok+bad;const p=ans?Math.round(ok*100/ans):0;const c=p>=85?'var(--ok)':p>=70?'var(--warn)':'var(--bad)';
  return '<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>'+d.ar+'</span><b style="color:'+(ans?c:'var(--mut)')+'">'+(ans?p+'%':'—')+'</b></div><div class="bar"><i style="width:'+(ans?p:0)+'%;background:'+c+'"></i></div></div>'}).join('')}
function viewAuditNew(){
 if(!F.audit)F.audit={date:ymd(),auditor:'م. محمد طه',res:{},note:''};
 const A=F.audit;
 let h='<div class="card"><div class="h2">جولة مراجعة جديدة <span class="e">NEW AUDIT</span></div>'
 +'<div class="row"><div><label class="f">التاريخ</label><input type="date" value="'+A.date+'" onchange="F.audit.date=this.value"></div>'
 +'<div><label class="f">المراجع</label><input value="'+esc(A.auditor)+'" oninput="F.audit.auditor=this.value"></div></div></div>';
 DOMAINS.forEach((d,di)=>{
  const its=ITEMS.filter(i=>i.di===di);
  h+='<div class="card"><div class="h2" style="justify-content:space-between">'+d.ar+' <span style="display:flex;gap:6px"><button class="btn ico gh" onclick="allOk('+di+')">الكل سليم</button><button class="btn ico gh" onclick="clearSec('+di+')">مسح</button></span></div>';
  its.forEach(i=>{const r=A.res[i.k]||'';
   h+='<div class="item"><div class="tx">'+esc(i.t)+'</div><div class="three">'
   +'<button id="b_'+i.k+'_ok" class="ok'+(r==='ok'?' on':'')+'" onclick="tap(\''+i.k+'\',\'ok\')">✓</button>'
   +'<button id="b_'+i.k+'_bad" class="bad'+(r==='bad'?' on':'')+'" onclick="tap(\''+i.k+'\',\'bad\')">×</button>'
   +'</div></div>'});
  h+='</div>'});
 h+='<div class="card"><label class="f">ملاحظة عامة (اختياري)</label><textarea oninput="F.audit.note=this.value">'+esc(A.note||'')+'</textarea></div>';
 return h+'<div style="height:52px"></div>'}
function tap(k,r){const A=F.audit;A.res[k]=(A.res[k]===r)?'':r;
 ['ok','bad'].forEach(t=>{const el=document.getElementById('b_'+k+'_'+t);if(el)el.classList.toggle('on',A.res[k]===t)});
 auditBar()}
function allOk(di){ITEMS.filter(i=>i.di===di).forEach(i=>{F.audit.res[i.k]='ok';
 ['ok','bad'].forEach(t=>{const el=document.getElementById('b_'+i.k+'_'+t);if(el)el.classList.toggle('on',t==='ok')})});auditBar()}
function clearSec(di){const A=F.audit;if(!A)return;const its=ITEMS.filter(i=>i.di===di);
 const marked=its.filter(i=>A.res[i.k]).length;
 if(!marked){toast('القسم ده مفيهوش علامات');return}
 confirmBox('مسح علامات «'+DOMAINS[di].ar+'»؟ كل بنود القسم هترجع من غير علامة.',()=>{its.forEach(i=>{delete A.res[i.k]});render();auditBar();toast('تم مسح علامات القسم')})}
function clearRound(){const A=F.audit;if(!A)return;
 if(!ITEMS.filter(i=>A.res[i.k]).length){toast('مفيش علامات في الجولة');return}
 confirmBox('مسح كل علامات الجولة؟ هتبدأ من جديد.',()=>{A.res={};render();auditBar();toast('تم مسح الجولة')})}
function auditBar(){const A=F.audit;let ok=0,bad=0;
 ITEMS.forEach(i=>{const r=A.res[i.k];if(r==='ok')ok++;else if(r==='bad')bad++});
 const sc=(ok+bad)?Math.round(ok*100/(ok+bad)):0;const done=ok+bad;
 const f=document.getElementById('flt');
 f.innerHTML='<div style="display:flex;gap:8px;align-items:stretch"><button class="btn" onclick="saveAudit()">حفظ الجولة · <span dir="ltr">'+sc+'%</span> · <span dir="ltr">'+done+'/'+ITEMS.length+'</span></button><button class="btn gh" style="width:auto;padding:0 16px;font-size:13px;flex:none" onclick="clearRound()">مسح</button></div>';
 f.classList.add('on')}
function saveAudit(){const A=F.audit;let ok=0,bad=0;
 ITEMS.forEach(i=>{const r=A.res[i.k];if(r==='ok')ok++;else if(r==='bad')bad++});
 if(!ok&&!bad){toast('حدد نتيجة بند واحد على الأقل');return}
 const a={id:uid('au'),date:A.date||ymd(),auditor:A.auditor||'م. محمد طه',res:Object.assign({},A.res),note:A.note||''};
 S.audits.push(a);
 const findings=badItems(a);
 findings.forEach(f=>S.actions.push({id:uid('ac'),title:f.t,owner:'م. محمد طه',due:addDays(ymd(),7),src:'audit',ref:a.id,status:'open'}));
 save();F.audit=null;document.getElementById('flt').classList.remove('on');
 openSheet('تم حفظ الجولة',(findings.length
  ?'<div class="card" style="background:var(--bg);box-shadow:none"><div style="font-size:26px;font-weight:800;color:var(--pri);text-align:center">'+score(a)+'%</div><div class="mut" style="text-align:center">نتيجة الجولة</div></div>'
   +'<p class="sub">'+findings.length+' ملاحظة تم تحويلها إلى إجراءات تصحيحية في المتابعة، مدتها أسبوع.</p>'
  :'<p class="sub">لا توجد ملاحظات في هذه الجولة. النتيجة '+score(a)+'%.</p>')
  +'<button class="btn" onclick="closeSheet();go(\'follow\')">افتح المتابعة</button><button class="btn gh sm" style="margin-top:8px" onclick="closeSheet();go(\'audit\')">رجوع للمراجعة</button>');
 go('audit')}
function viewAuditDetail(id){
 const a=S.audits.find(x=>x.id===id);if(!a)return '<div class="card"><div class="empty">الجولة غير موجودة</div></div>';
 let h='<div class="card"><div style="display:flex;gap:14px;align-items:center"><div class="ring" style="--p:'+score(a)+'%"><i>'+score(a)+'</i></div>'
 +'<div style="flex:1"><div style="font-weight:800">جولة '+fdate(a.date)+'</div><div class="mut">'+esc(a.auditor||'')+' · '+badItems(a).length+' ملاحظة</div></div></div>'
 +domainBars(a)+(a.note?'<div class="sub" style="margin-top:10px">📝 '+esc(a.note)+'</div>':'')+'</div>';
 DOMAINS.forEach((d,di)=>{const its=ITEMS.filter(i=>i.di===di);
  h+='<div class="card"><div class="h2">'+d.ar+'</div>'+its.map(i=>{const r=a.res[i.k]||'';
   const ic=r==='ok'?'<span style="color:var(--ok);font-weight:800">✓</span>':r==='bad'?'<span style="color:var(--bad);font-weight:800">×</span>':'<span class="mut"></span>';
   return '<div class="item"><div class="tx">'+esc(i.t)+'</div>'+ic+'</div>'}).join('')+'</div>'});
 const acts=S.actions.filter(x=>x.src==='audit'&&x.ref===a.id);
 if(acts.length)h+='<div class="card"><div class="h2">إجراءات تصحيحية</div>'+acts.map(x=>
  '<div class="item"><div class="tx">'+esc(x.title)+'<div class="meta">'+esc(x.owner||'')+' · '+(x.due?fshort(x.due):'')+'</div></div>'
  +'<span class="badge '+(x.status==='done'?'ok':'bad')+'">'+(x.status==='done'?'تم':'مفتوح')+'</span></div>').join('')+'</div>';
 h+='<button class="btn gh sm" onclick="delAudit(\''+a.id+'\')">حذف الجولة</button><button class="btn gh sm" onclick="go(\'audit\')">رجوع</button>';
 return h}
function delAudit(id){confirmBox('مسح الجولة؟ هتختفي من السجل والتقارير. الإجراءات المرتبطة بها تفضل في المتابعة.',()=>{S.audits=S.audits.filter(a=>a.id!==id);save();go('audit');render()})}

/* ================= 2) KPI ================= */
function viewKpi(){
 const H=secHead('Key Performance Indicators (KPIs)','مؤشرات الأداء','أرقام الشهر مرة واحدة: معدة، قولون، معدة وقولون، ERCP، والمضاعفات. الإجمالي والمعدل يتحسبوا تلقائياً.');
 const months=kpiMonthList();
 const sel=(F.kpiM&&months.indexOf(F.kpiM)>=0)?F.kpiM:mk();
 const v=S.kpis[sel]||{m:sel};
 if(!F.kpiVals||F.kpiVM!==sel){F.kpiVals=Object.assign({m:sel},v);F.kpiVM=sel}
 let h=H+'<div class="card"><div class="h2">الشهر <span class="e">MONTH</span></div><div class="chips">'
 +months.map(m=>'<button class="chip sm'+(m===sel?' on':'')+'" onclick="setMonth(\''+m+'\')">'+fm(m)+'</button>').join('')+'</div></div>';
 h+='<div class="card"><div class="h2">أرقام الشهر <span class="e">MONTHLY FIGURES</span></div>'
 +'<div class="kpgrid">'+procList().map(p=>'<div><label class="f">'+esc(p.ar)+'</label><input type="number" inputmode="numeric" id="i_'+p.k+'" value="'+(v[p.k]==null||v[p.k]===''?'':v[p.k])+'" oninput="kpiSet(\''+p.k+'\',this.value)"></div>').join('')+'</div>'
 +'<button class="btn gh sm" style="margin-top:8px" onclick="kpiTypeSheet()">+ إجراء آخر</button>'
 +'<div class="mut" id="ktot" style="margin:14px 0 2px;font-weight:800;color:var(--pri)">'+ktotText()+'</div>'
 +'<label class="f">المضاعفات</label><div class="row"><div><input type="number" inputmode="numeric" id="i_compl" value="'+(v.compl==null||v.compl===''?'':v.compl)+'" oninput="kpiSet(\'compl\',this.value)"></div>'
 +'<button class="chip sm'+((String(v.compl)==='0')?' on':'')+'" id="noc" style="flex:none;white-space:nowrap;padding:0 14px" onclick="noCompl()">لا يوجد مضاعفات</button></div>'
 +'<button class="btn" style="margin-top:14px" onclick="saveKpi()">حفظ أرقام '+fm(sel)+'</button>'
 +(S.kpis[sel]?'<button class="btn gh sm" style="margin-top:10px" onclick="delKpi(\''+sel+'\')">مسح أرقام '+fm(sel)+'</button>':'')
 +'</div>';
 h+='<div id="kpibox">'+kpiBox()+'</div>';
 h+=trendCard();
 h+='<button class="btn gh sm" onclick="targetsSheet()">تعديل المستهدفات</button>';
 return h}
function kpiBox(){
 const v=F.kpiVals||{};const rows=kpiRows(v);
 let h='<div class="card"><div class="h2">مؤشرات '+fm(F.kpiM||mk())+' <span class="e">VS TARGET</span></div>';
 if(!totalCases(v))h+='<div class="empty">لا توجد مؤشرات لهذا الشهر.</div>';
 rows.forEach(r=>{const c=r.ok?'var(--ok)':'var(--bad)';
  h+='<div style="margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:baseline">'
  +'<span style="font-size:13.5px;font-weight:600">'+r.ar+'</span>'
  +'<b style="font-size:15px;color:'+c+'">'+(r.unit==='%'?r.val.toFixed(1):num(r.val))+(r.unit==='%'?'%':'')+'</b></div>';
  if(r.dir==='up')h+='<div class="bar"><i style="width:'+(totalCases(v)?r.pct:0)+'%;background:'+c+'"></i></div>';
  h+='<div class="mut">'+(r.dir==='up'?'الهدف ':'الحد الأقصى ')+r.tar+(r.unit==='%'?'%':' حالة')+''+'</div></div>'});
 h+='</div>';return h}
function trendCard(){
 const months=[];const d=new Date();
 for(let i=5;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1);months.push(mk(x))}
 const vals=months.map(m=>({m,v:S.kpis[m]?totalCases(S.kpis[m]):null}));
 const max=Math.max.apply(null,vals.map(x=>x.v||0).concat([1]));
 let h='<div class="card"><div class="h2">إجمالي الحالات — ٦ شهور <span class="e">6 MONTH TREND</span></div><div class="spark">';
 vals.forEach(x=>{h+='<div style="height:'+(x.v?(x.v*100/max):2)+'%;'+(x.v?'':'background:var(--bd)')+'"><span>'+MONTHS[+x.m.split('-')[1]-1].slice(0,3)+'</span></div>'});
 h+='</div><div style="height:18px"></div><div class="sub">'+vals.filter(x=>x.v!=null).map(x=>fm(x.m)+': '+num(x.v)).join(' · ')+'</div></div>';
 return h}
function setMonth(m){F.kpiM=m;F.kpiVals=Object.assign({m:m},S.kpis[m]||{});render()}
function kpiSet(k,v){F.kpiVals[k]=v===''?'':+v;
 var b=document.getElementById('kpibox');if(b)b.innerHTML=kpiBox();
 var t=document.getElementById('ktot');if(t)t.textContent=ktotText();
 var n=document.getElementById('noc');if(n&&k==='compl')n.classList.toggle('on',String(F.kpiVals.compl)==='0')}
function noCompl(){F.kpiVals.compl=0;var i=document.getElementById('i_compl');if(i)i.value=0;
 var n=document.getElementById('noc');if(n)n.classList.add('on');
 var b=document.getElementById('kpibox');if(b)b.innerHTML=kpiBox();
 var t=document.getElementById('ktot');if(t)t.textContent=ktotText()}
function kpiTypeSheet(){const ex=extraProc();
 openSheet('إجراء آخر','<input id="pt" placeholder="اسم الإجراء"><div class="row" style="margin-top:10px"><button class="btn" onclick="saveKpiType()">حفظ</button><button class="btn gh" onclick="closeSheet()">إلغاء</button></div>'
 +(ex.length?'<label class="f" style="margin-top:16px">الإجراءات المضافة</label>'+ex.map((p,k)=>'<div class="item"><div class="tx">'+esc(p.ar)+'</div><button class="btn ico gh" title="مسح" onclick="delKpiType('+k+')">✕</button></div>').join(''):''))}
function saveKpiType(){const el=document.getElementById('pt');const t=(el&&el.value||'').trim();if(!t){toast('اكتب اسم الإجراء');return}
 S.cfg=S.cfg||{};S.cfg.kpiExtra=Array.isArray(S.cfg.kpiExtra)?S.cfg.kpiExtra:[];
 S.cfg.kpiExtra.push({k:'x'+Date.now().toString(36),ar:t});save();closeSheet();render();toast('تمت الإضافة')}
function delKpiType(k){const L=(S.cfg.kpiExtra||[]).slice();const pr=L[k];if(!pr)return;
 confirmBox('مسح إجراء «'+pr.ar+'»؟ الأرقام المسجلة له مش هتتحسب في الإجمالي.',()=>{L.splice(k,1);S.cfg.kpiExtra=L;save();closeSheet();render();toast('تم مسح الإجراء')})}
function saveKpi(){const m=F.kpiM||mk();const v=Object.assign({m:m},F.kpiVals);v.m=m;
 if(!(totalCases(v)>0)){toast('أدخل أرقام الشهر أولاً');return}
 S.kpis[m]=v;save();toast('تم حفظ أرقام '+fm(m));render()}
function delKpi(m){if(!S.kpis[m]){toast('لا توجد أرقام محفوظة للشهر ده');return}
 confirmBox('مسح أرقام '+fm(m)+'؟ هتختفي من المؤشرات والتقارير.',()=>{delete S.kpis[m];save();F.kpiVals=null;render();toast('تم مسح أرقام '+fm(m))})}
function targetsSheet(){
 openSheet('المستهدفات الشهرية','<label class="f">إجمالي الحالات (شهرياً)</label><input type="number" id="t_cases" value="'+S.targets.cases+'">'
 +'<label class="f">أقصى معدل مضاعفات %</label><input type="number" step="0.1" id="t_compl" value="'+S.targets.compl+'">'
 +'<button class="btn" style="margin-top:14px" onclick="saveTargets()">حفظ المستهدفات</button>'
 +'<button class="btn gh sm" style="margin-top:10px" onclick="resetTargets()">إرجاع المستهدفات الافتراضية</button>')}
function resetTargets(){confirmBox('إرجاع المستهدفات الافتراضية؟ (300 حالة، 1% مضاعفات)',()=>{S.targets={cases:300,compl:1};save();closeSheet();render();toast('تم إرجاع المستهدفات')})}
function saveTargets(){S.targets={cases:+document.getElementById('t_cases').value||300,compl:+document.getElementById('t_compl').value||1};
 save();closeSheet();render();toast('تم تحديث المستهدفات')}

/* ================= 3) PERFORMANCE ================= */
function quarter(){const d=new Date();return d.getFullYear()+'-Q'+(Math.floor(d.getMonth()/3)+1)}
function viewPerf(id){
 const H=secHead('Performance Management','إدارة الأداء','تقييم سريع لكل زميل بالبنود، ومتوسط الفريق يظهر في حالة الوحدة.');
 if(id)return H+viewPerfEval(decodeURIComponent(id));
 const team=teamStats(),names=staffNames();
 let h=H+'<div class="card"><div class="h2">فريق الوحدة <span class="e">TEAM PERFORMANCE</span></div>';
 if(!team.list.length)h+='<div class="empty">لا توجد تقييمات.</div>';
 else{
  h+='<div style="display:flex;gap:12px;align-items:center"><div class="ring" style="--p:'+team.avg+'%"><i>'+team.avg+'</i></div>'
  +'<div style="flex:1"><div style="font-weight:800">متوسط الفريق '+team.avg+'%</div><div class="mut">'+team.list.length+' زميل مقيّم · '+team.low.length+' يحتاج خطة تحسين</div></div></div>';
  h+='<div style="margin-top:10px">'+team.list.map(p=>{const b=band(p.sc);
   return '<div class="item" onclick="go(\'perf/'+encodeURIComponent(p.name)+'\')" style="cursor:pointer"><div class="tx"><b>'+esc(p.name)+'</b>'
   +'<div class="meta"><span class="badge '+b.c+'">'+p.sc+'% · '+b.ar+'</span><span>'+fshort(p.date)+'</span></div></div>'
   +'<button class="btn ico gh" title="مسح" onclick="event.stopPropagation();delPerfName(\''+esc(p.name).replace(/'/g,'')+'\')">✕</button></div>'}).join('')+'</div>'}
 h+='</div><button class="btn" onclick="pickStaff()">+ تقييم جديد</button>';
 const low=team.low;
 if(low.length)h+='<div class="card" style="border-inline-start:5px solid var(--bad)"><div class="h2">يحتاج خطة تحسين</div>'
  +low.map(p=>'<div class="item"><div class="tx">'+esc(p.name)+'<div class="meta">'+p.sc+'% — أقل من 60%</div></div><span class="badge bad">متابعة</span></div>').join('')
  +'</div>';
 return h}
function pickStaff(){
 const names=staffNames();
 openSheet('اختيار الزميل','<div class="chips">'+names.map(n=>'<button class="chip" onclick="closeSheet();go(\'perf/'+encodeURIComponent(n)+'\')">'+esc(n)+'</button>').join('')
 +'</div><label class="f">أو اكتب اسم جديد</label><div class="row"><input id="news" placeholder="اسم الزميل"><button class="btn ico" style="width:auto" onclick="addStaffName()">إضافة</button></div>'
 )}
function addStaffName(){const v=(document.getElementById('news').value||'').trim();if(!v)return;
 if(!S.extraStaff.includes(v))S.extraStaff.push(v);save();closeSheet();go('perf/'+encodeURIComponent(v))}
function viewPerfEval(name){
 if(!F.ev||F.ev.name!==name)F.ev={name:name,period:quarter(),s:{},note:''};
 const E=F.ev;
 const hist=S.perf.filter(p=>p.name===name).sort((a,b)=>(b.date||'')>(a.date||'')?1:-1);
 const sc=perfScore({s:E.s});
 let h='<div class="card"><div class="h2">'+esc(name)+' <span class="e">EVALUATION</span></div>'
 +'<div class="row"><div><label class="f">الفترة</label><input value="'+esc(E.period)+'" oninput="F.ev.period=this.value"></div>'
 +'<div><label class="f">النتيجة الحالية</label><div style="font-size:24px;font-weight:800;color:var(--pri)" id="evsc">'+sc+'%</div></div></div></div>';
 h+='<div class="card"><div class="h2">المعايير <span class="e">CRITERIA</span></div>';
 DIMS.forEach(d=>{const cur=+E.s[d.k]||0;
  h+='<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13.5px">'+d.ar+'</span>'
  +'<div class="dots">'+[1,2,3,4,5].map(n=>'<button class="'+(cur===n?'on':'')+'" onclick="evSet(\''+d.k+'\','+n+')">'+n+'</button>').join('')+'</div></div></div>'});
 h+='</div><div class="card"><label class="f">ملاحظة (اختياري)</label><textarea oninput="F.ev.note=this.value">'+esc(E.note)+'</textarea>'
 +'<button class="btn" style="margin-top:12px" onclick="saveEval()">حفظ التقييم</button></div>';
 if(hist.length)h+='<div class="card"><div class="h2">سجل التقييمات</div>'+hist.map(p=>{const b=band(perfScore(p));
  return '<div class="item"><div class="tx"><b>'+esc(p.period||'')+'</b><div class="meta">'+fdate(p.date)+(p.note?' · '+esc(p.note):'')+'</div></div>'
  +'<span class="badge '+b.c+'">'+perfScore(p)+'%</span>'
  +'<button class="btn ico gh" title="مسح" onclick="delPerfId(\''+p.id+'\')">✕</button></div>'}).join('')+'</div>';
 h+='<button class="btn gh sm" onclick="go(\'perf\')">رجوع للفريق</button>';
 return h}
function evSet(k,n){F.ev.s[k]=n;render()}
function delPerfName(name){confirmBox('مسح تقييمات '+name+'؟ هيخرج من فريق الوحدة ومن التقارير.',()=>{S.perf=S.perf.filter(p=>p.name!==name);S.extraStaff=(S.extraStaff||[]).filter(n=>n!==name);save();go('perf');render()})}
function delPerfId(id){confirmBox('مسح التقييم ده من السجل؟',()=>{S.perf=S.perf.filter(p=>p.id!==id);save();render()})}
function saveEval(){const E=F.ev;const missing=DIMS.filter(d=>!E.s[d.k]);
 if(missing.length){toast('يجب تقييم المعايير الخمسة');return}
 S.perf.push({id:uid('pf'),name:E.name,period:E.period||quarter(),s:Object.assign({},E.s),note:E.note||'',date:ymd()});
 save();F.ev=null;toast('تم حفظ تقييم '+E.name);go('perf')}

/* ================= 4) INCIDENTS ================= */
function incNo(){const y=new Date().getFullYear();S.seq=(S.seq||1);return y+'-'+String(S.seq).padStart(2,'0')}
function nowHM(){const d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function incTitle(i){const t=(i.type||i.desc||'حادثة').trim();return t.length>64?t.slice(0,64)+'…':t}
function viewInc(id){
 const H=secHead('Incident Reporting & Investigation','الإبلاغ عن الحوادث والتحقيق','سجّل الحدث والتاريخ والوقت.');
 if(id==='new')return H+viewIncNew();
 if(id)return H+viewIncDetail(id);
 const list=S.incidents.slice().sort((a,b)=>(b.date||'')>(a.date||'')?1:-1);
 const open=list.filter(i=>i.status!=='closed');
 let h=H+'<div class="tiles"><div class="tile '+(open.length?'warn':'ok')+'"><div class="n">'+open.length+'</div><div class="l">مفتوحة</div></div>'
 +'<div class="tile"><div class="n">'+list.filter(i=>i.status==='closed').length+'</div><div class="l">مغلقة</div></div>'
 +'<div class="tile"><div class="n">'+list.length+'</div><div class="l">إجمالي البلاغات</div></div></div>';
 h+='<button class="btn" style="margin-bottom:12px" onclick="go(\'inc/new\')">+ بلاغ حادثة جديد</button>';
 if(!list.length)return h+'<div class="card"><div class="empty">لا توجد بلاغات.</div></div>';
 h+='<div class="card"><div class="h2">البلاغات <span class="e">INCIDENT LOG</span></div>'+list.map(i=>{
  const sv=SEVS.find(s=>s.k===i.sev)||null;const st=ISTATUS.find(s=>s.k===i.status)||ISTATUS[0];
  const dd=ago(i.date)||0;const late=i.status!=='closed'&&dd>14;
  return '<div class="item sev '+(sv?sv.k:'')+'" style="cursor:pointer;padding-inline-start:10px" onclick="go(\'inc/'+i.id+'\')"><div class="tx">'
  +'<b>'+esc(incTitle(i))+'</b> <span class="mut" dir="ltr">#'+esc(i.no||'')+'</span>'
  +'<div class="meta"><span class="badge '+(i.status==='closed'?'ok':late?'bad':'warn')+'">'+st.ar+'</span>'
  +(sv?'<span class="badge">'+sv.ar+'</span>':'')+'<span>'+fshort(i.date)+(i.time?' · '+i.time:'')+' · '+dd+' يوم</span></div>'
  +(i.type&&i.desc?'<div class="mut" style="margin-top:4px">'+esc(i.desc)+'</div>':'')+'</div>'
  +'<button class="btn ico gh" title="مسح" onclick="event.stopPropagation();delInc(\''+i.id+'\')">✕</button></div>'}).join('')+'</div>';
 return h}
function viewIncNew(){
 F.inc=F.inc||{date:ymd(),time:nowHM(),desc:'',type:''};
 const I=F.inc;const T=incTypes();
 let h='<div class="card"><div class="h2">بلاغ حادثة جديد <span class="e">NEW INCIDENT</span></div>'
 +'<div class="chipsrow"><button class="chip sm add" onclick="addIncType()" title="إضافة نوع">+</button>'
 +T.map((t,k)=>'<button class="chip sm'+(I.type===t?' on':'')+'" onclick="pickIncType('+k+')">'+esc(t)+'</button>').join('')+'</div>'
 +'<label class="f">الحدث</label><textarea oninput="F.inc.desc=this.value" placeholder="وصف مختصر بدون أسماء أو أرقام">'+esc(I.desc||'')+'</textarea>'
 +'<div class="row"><div><label class="f">التاريخ</label><input type="date" value="'+esc(I.date||'')+'" onchange="F.inc.date=this.value"></div>'
 +'<div><label class="f">الوقت</label><input type="time" value="'+esc(I.time||'')+'" onchange="F.inc.time=this.value"></div></div>'
 +'<button class="btn" style="margin-top:14px" onclick="saveInc()">حفظ</button></div>';
 return h}
function saveInc(){const I=F.inc||{};const txt=(I.desc||'').trim();
 if(!txt){toast('اكتب الحدث');return}
 const inc={id:uid('in'),no:incNo(),date:I.date||ymd(),time:I.time||'',type:I.type||'',sev:'',desc:txt,imm:'',
  owner:'م. محمد طه',status:'open',cause:'',actions:[],closedAt:''};
 S.seq=(S.seq||1)+1;S.incidents.push(inc);save();F.inc=null;
 toast('تم حفظ البلاغ #'+inc.no);go('inc')}
function viewIncDetail(id){
 const i=S.incidents.find(x=>x.id===id);if(!i)return '<div class="card"><div class="empty">الحادثة غير موجودة</div></div>';
 F.incE={id:id,desc:i.desc||'',imm:i.imm||'',date:i.date||ymd(),time:i.time||''};
 const E=F.incE;
 return '<div class="card"><div class="h2">'+esc(i.type||'حادثة')+' <span class="mut" dir="ltr">#'+esc(i.no||'')+'</span></div>'
 +'<label class="f">الحدث</label><textarea oninput="F.incE.desc=this.value">'+esc(E.desc)+'</textarea>'
 +'<label class="f">الإجراء</label><textarea oninput="F.incE.imm=this.value" placeholder="اللي اتعمل">'+esc(E.imm)+'</textarea>'
 +'<div class="row"><div><label class="f">التاريخ</label><input type="date" value="'+esc(E.date)+'" onchange="F.incE.date=this.value"></div>'
 +'<div><label class="f">الوقت</label><input type="time" value="'+esc(E.time)+'" onchange="F.incE.time=this.value"></div></div>'
 +'<button class="btn" style="margin-top:14px" onclick="saveIncEdit(\''+id+'\')">حفظ</button>'
 +'<button class="btn gh sm" style="margin-top:10px" onclick="delInc(\''+id+'\')">مسح</button></div>'}
function saveIncEdit(id){const i=S.incidents.find(x=>x.id===id);const E=F.incE;if(!i||!E||E.id!==id)return;
 const t=(E.desc||'').trim();if(!t){toast('اكتب الحدث');return}
 i.desc=t;i.imm=(E.imm||'').trim();i.date=E.date||i.date;i.time=E.time||'';save();F.incE=null;toast('تم حفظ التعديل');go('inc')}
function delInc(id){confirmBox('مسح البلاغ؟ سيُحذف من السجل والمتابعة والتقارير.',()=>{S.incidents=S.incidents.filter(i=>i.id!==id);S.actions=S.actions.filter(a=>!(a.src==='inc'&&a.ref===id));save();go('inc');render()})}
function delAction(id){confirmBox('مسح الإجراء؟ هيتشال من المتابعة.',()=>{S.actions=S.actions.filter(a=>a.id!==id);save();render()})}
function doneAction(id){const a=S.actions.find(x=>x.id===id);if(!a)return;
 if(a.status==='done'){a.status='open';a.doneAt=''}else{a.status='done';a.doneAt=ymd()}
 save();render();toast(a.status==='done'?'تم إنجاز الإجراء':'تم إرجاع الإجراء للمفتوح')}

/* ================= 5) FOLLOW-UP ================= */
function followRow(o){
 const srcBadge={act:'<span class="badge pri">إجراء</span>',inc:'<span class="badge bad">حادثة</span>',audit:'<span class="badge pri">مراجعة</span>',kpi:'<span class="badge warn">مؤشر</span>',perf:'<span class="badge warn">أداء</span>'}[o.kind]||'';
 const dueTxt=o.days==null?'بدون تاريخ':o.days<0?'متأخر '+Math.abs(o.days)+' يوم':o.days===0?'مستحق اليوم':'يتبقى '+o.days+' يوم';
 const dueC=o.days==null?'mut':o.days<0?'bad':o.days<=7?'warn':'ok';
 let btn='';
 if(o.kind==='act')btn='<button class="btn ico gh" onclick="doneAction(\''+o.id+'\')">تم</button>'
  +'<button class="btn ico gh" title="مسح" onclick="delAction(\''+o.id+'\')">✕</button>';
 else if(o.kind==='inc')btn='<button class="btn ico gh" onclick="go(\'inc/'+o.id+'\')">افتح</button>';
 else if(o.kind==='audit')btn='<button class="btn ico gh" onclick="go(\'audit/new\')">ابدأ</button>';
 else if(o.kind==='kpi')btn='<button class="btn ico gh" onclick="go(\'kpi\')">افتح</button>';
 else if(o.kind==='perf')btn='<button class="btn ico gh" onclick="go(\'perf\')">افتح</button>';
 return '<div class="item"><div class="tx"><b style="font-size:13.5px">'+esc(o.title)+'</b>'
 +'<div class="meta">'+srcBadge+(o.cad==='monthly'?'<span class="badge cad">شهري</span>':'')+(o.owner?'<span>👤 '+esc(o.owner)+'</span>':'')+'<span style="color:var(--'+dueC+')">'+dueTxt+'</span>'
 +(o.due?'<span>'+fshort(o.due)+'</span>':'')+'</div>'
 +(o.sub?'<div class="mut" style="margin-top:2px">'+esc(o.sub)+'</div>':'')+'</div>'+btn+'</div>'}
function viewFollow(){
 const b=buckets();
 const total=b.late.length+b.week.length+b.later.length+b.none.length;
 let h=secHead('Follow-Up','نقطة المتابعة','كل حاجة لسه مفتوحة في النظام في قائمة واحدة: حوادث، إجراءات، مراجعات مستحقة، ومؤشرات تحت المستهدف.')+'<div class="tiles"><div class="tile '+(b.late.length?'bad':'ok')+'"><div class="n">'+b.late.length+'</div><div class="l">متأخر عن موعده</div><div class="a">راجعه فوراً</div></div>'
 +'<div class="tile '+(b.week.length?'warn':'ok')+'"><div class="n">'+b.week.length+'</div><div class="l">مستحق هذا الأسبوع</div><div class="a">قرّب ميعاده</div></div>'
 +'<div class="tile"><div class="n">'+total+'</div><div class="l">إجمالي المفتوح</div><div class="a">كل اللي لسه مفتوح</div></div></div>';
 const grp=(t,arr,c)=>arr.length?'<div class="card"><div class="h2" style="color:var(--'+c+')">'+t+' <span class="badge '+c+'">'+arr.length+'</span></div>'+arr.map(followRow).join('')+'</div>':'';
 h+=grp('متأخر',b.late,'bad')+grp('هذا الأسبوع',b.week,'warn')+grp('لاحقاً',b.later,'pri')+grp('بدون تاريخ',b.none,'mut');
 if(!total)h+='<div class="card"><div class="empty">لا توجد بنود مفتوحة ✓</div></div>';
 h+='<button class="btn gh sm" style="margin-top:6px" onclick="printReport()">تقرير المتابعة (طباعة / PDF)</button>';
 return h}
function reportHTML(){
 const b=buckets(),la=lastAudit(),lk=lastKpi(),team=teamStats(),openI=openIncidents();
 const C={pri:"#0f5a5f",ok:"#16a34a",warn:"#b45309",bad:"#dc2626",blue:"#0369a1",vio:"#6d28d9",mut:"#5f7780",bd:"#d5e3e4"};
 const chip=(t,c)=>'<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:9px;font-weight:800;color:#fff;background:'+c+';white-space:nowrap">'+t+'</span>';
 const TR=cells=>'<tr>'+cells.map((c,i)=>'<td style="padding:4px 3px;font-size:10px;text-align:right;border-bottom:1px solid '+C.bd+';'+(i===0?'font-weight:700':'')+'">'+c+'</td>').join('')+'</tr>';
 const T=(cols,rows,mw)=>'<div class="rscroll"><table style="width:100%;border-collapse:collapse'+(mw?';min-width:'+mw+'px':'')+'"><thead><tr>'+cols.map(c=>'<th style="background:'+C.pri+';color:#fff;padding:5px 3px;font-size:9.5px;font-weight:700;text-align:right">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
 const box=(n,l,c)=>'<div style="flex:1;min-width:0;background:#fff;border:1px solid '+C.bd+';border-top:3px solid '+c+';border-radius:10px;padding:6px 5px;text-align:center"><div style="font-size:16px;font-weight:800;color:'+c+';line-height:1.15">'+n+'</div><div style="font-size:9px;color:'+C.mut+';margin-top:2px;line-height:1.25">'+l+'</div></div>';
 const sec=(n,ar,en,c,body,empty)=>'<div class="rsec" style="margin-top:9px">'
  +'<div style="display:flex;align-items:center;gap:7px;border-bottom:2px solid '+c+';padding-bottom:4px;margin-bottom:6px">'
  +'<span style="width:18px;height:18px;border-radius:6px;background:'+c+';color:#fff;text-align:center;font-size:10.5px;font-weight:800;line-height:18px;display:inline-block">'+n+'</span>'
  +'<span style="font-weight:800;font-size:12px;color:'+c+'">'+ar+'</span>'
  +'<span style="font-size:8.5px;color:'+C.mut+';letter-spacing:.5px;direction:ltr">'+en+'</span></div>'
  +(body||'<div style="font-size:10px;color:'+C.mut+';padding:3px 2px">'+empty+'</div>')+'</div>';
 let h='';
 h+='<div style="background:linear-gradient(135deg,#0a434a,#14707a);color:#fff;border-radius:12px;padding:11px 13px;display:flex;align-items:center;gap:10px">'
  +'<img src="logo.png" alt="" style="width:36px;height:36px;background:#fff;border-radius:9px;padding:3px">'
  +'<div style="flex:1"><div style="font-size:14.5px;font-weight:800">مستشفى العربي — وحدة المناظير</div>'
  +'<div style="font-size:10px;opacity:.92;margin-top:2px">تقرير إدارة الوحدة · '+fdate(ymd())+'</div></div>'
  +'<div style="font-size:8px;opacity:.85;text-align:left;direction:ltr;line-height:1.4">UNIT MANAGEMENT<br>MANAGEMENT REPORT</div></div>';
 h+='<div class="rsum" style="display:flex;gap:6px;margin-top:9px">'
  +box(la?score(la)+'%':'—','آخر مراجعة',C.pri)
  +box(lk?num(totalCases(lk)):'—','حالات '+(lk?fm(lk.m):'آخر شهر'),C.blue)
  +box(String(openI.length),'حوادث مفتوحة',C.bad)
  +box(team.avg?team.avg+'%':'—','تقييم الفريق',C.vio)+'</div>';

 // 1) KPI
 let rowsS='',rowsF='';
 kpiMonths().slice().reverse().slice(0,12).forEach(m=>{
  const v=S.kpis[m],rows=kpiRows(v),tot=totalCases(v),comp=+v.compl||0,rate=tot?(comp*100/tot):0;
  const okAll=rows.every(r=>r.ok);
  rowsS+=TR([fm(m),'<b>'+num(tot)+'</b>',num(comp),rate.toFixed(1)+'%',chip(okAll?'✓':'✗',okAll?C.ok:C.bad)]);
  rowsF+=TR([fm(m),num(v.meda||0),num(v.colon||0),num(v.both||0),num(v.ercp||0),'<b>'+num(tot)+'</b>',num(comp),rate.toFixed(1)+'%',chip(okAll?'✓':'✗',okAll?C.ok:C.bad)]);
 });
 let kp='';
 if(rowsF){
  const t=S.targets;
  kp='<div class="noprint">'+T(['الشهر','الإجمالي','مضاعفات','المعدل','الحالة'],rowsS,320)+'</div>'
   +'<div class="printonly">'+T(['الشهر','معدة','قولون','معدة وقولون','ERCP','الإجمالي','مضاعفات','المعدل','الحالة'],rowsF)+'</div>'
   +extraTable(TR,T);
 }
 h+=sec('1','مؤشرات الأداء','KEY PERFORMANCE INDICATORS',C.blue,kp,'لا توجد أرقام شهرية مسجلة بعد.');

 // 2) audits
 let au='';
 S.audits.slice().sort((x,y)=>y.date<x.date?-1:1).slice(0,12).forEach(a=>{
  const sc=score(a),bad=badItems(a).length;
  au+=TR([fdate(a.date),esc(a.auditor||'—'),chip(sc+'%',sc>=80?C.ok:sc>=60?C.warn:C.bad),bad?bad+' ملاحظة':'بدون ملاحظات']);
 });
 h+=sec('2','مراجعات نظم الإدارة','AUDITING MANAGEMENT SYSTEMS',C.pri,au?T(['التاريخ','المُدقق','النتيجة','الملاحظات'],au,360):'','لا توجد جولات مراجعة مسجلة بعد.');

 // 3) performance
 let pf='';
 team.list.slice(0,20).forEach(p=>{pf+=TR([esc(p.name),chip(p.sc+'%',p.sc>=80?C.ok:p.sc>=60?C.warn:C.bad),fdate(p.date)])});
 h+=sec('3','إدارة الأداء','PERFORMANCE MANAGEMENT',C.vio,pf?T(['الزميل','آخر تقييم','التاريخ'],pf,320):'','لم تُسجل تقييمات للفريق بعد.');

 // 4) incidents
 let icS='',icF='';
 S.incidents.slice().sort((x,y)=>y.date<x.date?-1:1).slice(0,20).forEach(i=>{
  const sv=(SEVS.find(s=>s.k===i.sev)||{}).ar||'';
  const col=i.status==='closed'?C.ok:i.status==='investigating'?C.warn:C.bad;
  const st=chip(i.status==='closed'?'مغلق':'مفتوح',col);
  icS+=TR(['#'+esc(i.no||''),fshort(i.date),esc(i.type||(i.desc||'').slice(0,40)),st]);
  icF+=TR(['#'+esc(i.no||''),fshort(i.date),esc(i.type||(i.desc||'').slice(0,40)),sv,st,i.status==='closed'?'—':ago(i.date)+' يوم']);
 });
 let ic='';
 if(icF)ic='<div class="noprint">'+T(['الرقم','التاريخ','النوع','الحالة'],icS,320)+'</div>'
  +'<div class="printonly">'+T(['الرقم','التاريخ','النوع','الخطورة','الحالة','مفتوحة'],icF)+'</div>';
 h+=sec('4','الإبلاغ عن الحوادث والتحقيق','INCIDENT REPORTING & INVESTIGATION',C.bad,ic,'لا توجد حوادث مسجلة.');

 // 5) follow-up
 let fu='';
 const grp=(t,arr,c)=>arr.length?('<div style="margin:5px 0 3px"><span style="font-size:10px;font-weight:800;color:'+c+'">'+t+' ('+arr.length+')</span></div>'
   +T(['البند','المصدر','المسؤول','الاستحقاق'],arr.map(o=>TR([esc(o.title),esc(o.sub||'')+(o.cad==='monthly'?' · شهري':''),esc(o.owner||'—'),o.due?fshort(o.due):'—'])).join(''),340)):'';
 fu=grp('متأخر',b.late,C.bad)+grp('هذا الأسبوع',b.week,C.warn)+grp('لاحقاً',b.later,C.blue);
 h+=sec('5','نقطة المتابعة','FOLLOW-UP',C.warn,fu,'لا توجد بنود مفتوحة — كل شيء مغلق.');

 h+='<div style="margin-top:7px;border-top:1px solid '+C.bd+';padding-top:4px;display:flex;justify-content:space-between;font-size:8px;line-height:1.3;color:'+C.mut+'">'
  +'<span dir="ltr" style="text-align:left">Mr. Mohamed Taha<br>H.N - Endoscopy</span>'
  +'<span>'+fdate(ymd())+'</span></div>';
 return h;
}
/* ---------- shared building blocks for the three reports ---------- */
const RC={pri:"#0f5a5f",ok:"#16a34a",warn:"#b45309",bad:"#dc2626",blue:"#0369a1",vio:"#6d28d9",mut:"#5f7780",bd:"#d5e3e4"};
const RBAND={ok:RC.ok,pri:RC.blue,warn:RC.warn,bad:RC.bad};
function rChip(t,c){return '<span style="display:inline-block;padding:1px 7px;border-radius:8px;font-size:9px;font-weight:800;color:#fff;background:'+c+';white-space:nowrap">'+t+'</span>'}
function rTR(cells){return '<tr>'+cells.map((c,i)=>'<td style="padding:4px 3px;font-size:10px;text-align:right;border-bottom:1px solid '+RC.bd+';'+(i===0?'font-weight:700':'')+'">'+c+'</td>').join('')+'</tr>'}
function rT(cols,rows,mw){return '<div class="rscroll"><table style="width:100%;border-collapse:collapse'+(mw?';min-width:'+mw+'px':'')+'"><thead><tr>'+cols.map(c=>'<th style="background:'+RC.pri+';color:#fff;padding:5px 3px;font-size:9.5px;font-weight:700;text-align:right">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'}
function rBox(n,l,c){return '<div style="flex:1;min-width:0;background:#fff;border:1px solid '+RC.bd+';border-top:3px solid '+c+';border-radius:10px;padding:6px 5px;text-align:center"><div style="font-size:16px;font-weight:800;color:'+c+';line-height:1.15">'+n+'</div><div style="font-size:9px;color:'+RC.mut+';margin-top:2px;line-height:1.25">'+l+'</div></div>'}
function rSec(n,ar,en,c,body,empty){return '<div class="rsec" style="margin-top:9px">'
 +'<div style="display:flex;align-items:center;gap:7px;border-bottom:2px solid '+c+';padding-bottom:4px;margin-bottom:6px">'
 +'<span style="width:18px;height:18px;border-radius:6px;background:'+c+';color:#fff;text-align:center;font-size:10.5px;font-weight:800;line-height:18px;display:inline-block">'+n+'</span>'
 +'<span style="font-weight:800;font-size:12px;color:'+c+'">'+ar+'</span>'
 +'<span style="font-size:8.5px;color:'+RC.mut+';letter-spacing:.5px;direction:ltr">'+en+'</span></div>'
 +(body||'<div style="font-size:10px;color:'+RC.mut+';padding:3px 2px">'+empty+'</div>')+'</div>'}
function rHead(title,sub,en){return '<div style="background:linear-gradient(135deg,#0a434a,#14707a);color:#fff;border-radius:12px;padding:11px 13px;display:flex;align-items:center;gap:10px">'
 +'<img src="logo.png" alt="" style="width:36px;height:36px;background:#fff;border-radius:9px;padding:3px">'
 +'<div style="flex:1"><div style="font-size:14.5px;font-weight:800">'+title+'</div>'
 +'<div style="font-size:10px;opacity:.92;margin-top:2px">'+sub+'</div></div>'
 +'<div style="font-size:8px;opacity:.85;text-align:left;direction:ltr;line-height:1.4">UNIT MANAGEMENT<br>'+(en||'MANAGEMENT REPORT')+'</div></div>'}
function rFoot(){return '<div style="margin-top:7px;border-top:1px solid '+RC.bd+';padding-top:4px;display:flex;justify-content:space-between;font-size:8px;line-height:1.3;color:'+RC.mut+'">'
 +'<span dir="ltr" style="text-align:left">Mr. Mohamed Taha<br>H.N - Endoscopy</span><span>'+fdate(ymd())+'</span></div>'}

/* ---------- staff report ---------- */
function staffHTML(){
 const team=teamStats(),by={};
 S.perf.forEach(p=>{(by[p.name]=by[p.name]||[]).push(p)});
 const names=Object.keys(by).sort((a,b)=>perfScore(by[b][0])-perfScore(by[a][0]));
 const c={ex:0,gd:0,mid:0,low:0};
 team.list.forEach(p=>{if(p.sc>=85)c.ex++;else if(p.sc>=70)c.gd++;else if(p.sc>=60)c.mid++;else c.low++});
 let h=rHead('تقرير الزملاء — تقييم الأداء','مستشفى العربي · وحدة المناظير · '+fdate(ymd()),'STAFF PERFORMANCE REPORT');
 h+='<div class="rsum" style="display:flex;gap:6px;margin-top:9px">'
  +rBox(team.avg?team.avg+'%':'—','متوسط الفريق',RC.vio)
  +rBox(String(team.list.length),'زميل مقيّم',RC.pri)
  +rBox(String(c.ex),'ممتاز (85%+)',RC.ok)
  +rBox(String(c.low),'يحتاج خطة تحسين',RC.bad)+'</div>';
 let sum='';
 team.list.forEach(p=>{const b=band(p.sc),col=RBAND[b.c]||RC.pri;
  sum+=rTR([esc(p.name),rChip(p.sc+'%',col),b.ar,fshort(p.date)])});
 h+=rSec('1','ملخص الفريق','TEAM SUMMARY',RC.vio,team.list.length?rT(['الزميل','آخر تقييم','الفئة','التاريخ'],sum,320):'','لا توجد تقييمات مسجلة للفريق بعد.');

 let det='';
 names.forEach(n=>{
  const hist=by[n].slice().sort((a,b)=>(b.date||'')>(a.date||'')?1:-1);
  const last=hist[0],sc=perfScore(last),b=band(sc),col=RBAND[b.c]||RC.pri,sv=last.s||{};
  det+='<div style="margin-top:8px;border:1px solid '+RC.bd+';border-inline-start:4px solid '+col+';border-radius:10px;padding:7px 9px">'
   +'<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b style="font-size:11.5px">'+esc(n)+'</b>'+rChip(sc+'%',col)
   +'<span style="font-size:9px;color:'+RC.mut+'">'+b.ar+' · '+fdate(last.date)+(last.period?' · '+esc(last.period):'')+'</span></div>'
   +'<table style="width:100%;border-collapse:collapse;margin-top:4px">'
   +DIMS.map(d=>{const v=+sv[d.k]||0;
     return '<tr><td style="font-size:9.5px;padding:2px 0;color:'+RC.mut+'">'+d.ar+'</td>'
      +'<td style="width:64px;padding:2px 0"><div style="height:6px;background:#e8eff0;border-radius:4px;overflow:hidden"><i style="display:block;height:6px;width:'+(v*20)+'%;background:'+col+'"></i></div></td>'
      +'<td style="width:24px;font-size:9px;font-weight:800;text-align:left">'+v+'/5</td></tr>'}).join('')
   +'</table>'
   +(last.note?'<div style="font-size:9px;color:'+RC.mut+';margin-top:2px">ملاحظة: '+esc(last.note)+'</div>':'')
   +(hist.length>1?'<div style="font-size:9px;color:'+RC.mut+';margin-top:3px">سجل التقييمات: '+hist.map(p=>fshort(p.date)+' — '+perfScore(p)+'%').join(' · ')+'</div>':'')
   +'</div>';
 });
 h+=rSec('2','تقييم كل زميل على حدة','PER-COLLEAGUE EVALUATION',RC.pri,det,'لا توجد تقييمات مسجلة.');

 const dist=[['ممتاز','85% وأكثر',c.ex,RC.ok],['جيد','70% – 84%',c.gd,RC.blue],['يحتاج متابعة','60% – 69%',c.mid,RC.warn],['خطة تحسين','أقل من 60%',c.low,RC.bad]];
 const tot=team.list.length||1;
 h+=rSec('3','توزيع الفئات','RATING DISTRIBUTION',RC.warn,
  rT(['الفئة','المدى','العدد','النسبة'],dist.map(d=>rTR([d[0],d[1],rChip(String(d[2]),d[3]),Math.round(d[2]*100/tot)+'%'])).join(''),300),'');
 h+=rFoot();
 return h;
}
function viewStaff(){
 return '<div class="card" style="padding:11px 11px 14px;background:#fff">'+staffHTML()+'</div>'
 +'<button class="btn" onclick="printStaff()">طباعة / حفظ PDF</button>'}
function printStaff(){printDoc(staffHTML())}

/* ---------- external (names-free) report ---------- */
function pubHTML(){
 const la=lastAudit(),lk=lastKpi(),team=teamStats(),b=buckets();
 const openI=openIncidents();
 const c={ex:0,gd:0,mid:0,low:0};
 team.list.forEach(p=>{if(p.sc>=85)c.ex++;else if(p.sc>=70)c.gd++;else if(p.sc>=60)c.mid++;else c.low++});
 let h=rHead('تقرير إدارة الوحدة','مستشفى العربي — وحدة المناظير · نسخة خارجية','UNIT MANAGEMENT · SUMMARY REPORT');
 h+='<div class="rsum" style="display:flex;gap:6px;margin-top:8px">'
  +rBox(la?score(la)+'%':'—','آخر مراجعة',RC.pri)
  +rBox(lk?num(totalCases(lk)):'—','حالات '+(lk?fm(lk.m):'آخر شهر'),RC.blue)
  +rBox(String(openI.length),'حوادث مفتوحة',RC.bad)
  +rBox(team.avg?team.avg+'%':'—','متوسط تقييم الفريق',RC.vio)+'</div>';

 let rowsS='',rowsF='';
 kpiMonths().slice().reverse().slice(0,12).forEach(m=>{
  const v=S.kpis[m],r=kpiRows(v),t=totalCases(v),cp=+v.compl||0,rate=t?(cp*100/t):0,okAll=r.every(x=>x.ok);
  rowsS+=rTR([fm(m),'<b>'+num(t)+'</b>',num(cp),rate.toFixed(1)+'%',rChip(okAll?'✓':'✗',okAll?RC.ok:RC.bad)]);
  rowsF+=rTR([fm(m),num(v.meda||0),num(v.colon||0),num(v.both||0),num(v.ercp||0),'<b>'+num(t)+'</b>',num(cp),rate.toFixed(1)+'%',rChip(okAll?'✓':'✗',okAll?RC.ok:RC.bad)]);
 });
 h+=rSec('1','مؤشرات الأداء','KEY PERFORMANCE INDICATORS',RC.blue,
  rowsF?'<div class="noprint">'+rT(['الشهر','الإجمالي','مضاعفات','المعدل','الحالة'],rowsS,320)+'</div>'
   +'<div class="printonly">'+rT(['الشهر','معدة','قولون','معدة وقولون','ERCP','الإجمالي','مضاعفات','المعدل','الحالة'],rowsF)+'</div>'+extraTable(rTR,rT):'','لا توجد أرقام شهرية مسجلة.');

 let au='';
 S.audits.slice().sort((x,y)=>y.date<x.date?-1:1).slice(0,12).forEach(a=>{const s=score(a),bd=badItems(a).length;
  au+=rTR([fdate(a.date),rChip(s+'%',s>=80?RC.ok:s>=60?RC.warn:RC.bad),bd?bd+' ملاحظة':'بدون ملاحظات'])});
 h+=rSec('2','مراجعات نظم الإدارة','AUDITING MANAGEMENT SYSTEMS',RC.pri,
  au?rT(['تاريخ الجولة','النتيجة','الملاحظات'],au,260):'','لا توجد جولات مراجعة مسجلة بعد.');

 const tot=team.list.length||1;
 const dist=[['ممتاز','85% وأكثر',c.ex,RC.ok],['جيد','70% – 84%',c.gd,RC.blue],['يحتاج متابعة','60% – 69%',c.mid,RC.warn],['خطة تحسين','أقل من 60%',c.low,RC.bad]];
 let pf='<div style="font-size:10px;color:'+RC.mut+';margin-bottom:5px">متوسط تقييم الفريق: <b style="color:'+RC.vio+'">'+(team.avg||'—')+'%</b> · عدد الزملاء المقيّمين: '+team.list.length+'</div>'
  +rT(['الفئة','المدى','العدد','النسبة'],dist.map(d=>rTR([d[0],d[1],rChip(String(d[2]),d[3]),Math.round(d[2]*100/tot)+'%'])).join(''),280);
 h+=rSec('3','إدارة الأداء — أرقام مجمّعة','PERFORMANCE MANAGEMENT',RC.vio,team.list.length?pf:'','لا توجد تقييمات مسجلة.');

 const byType={},bySev={};
 S.incidents.forEach(i=>{byType[i.type||'غير محدد']=(byType[i.type||'غير محدد']||0)+1;
  const sn=(SEVS.find(s=>s.k===i.sev)||{}).ar||'غير محددة';bySev[sn]=(bySev[sn]||0)+1});
 const closed=S.incidents.filter(i=>i.status==='closed').length;
 let ic='<div style="display:flex;gap:6px;margin-bottom:6px">'
  +'<div style="flex:1;text-align:center;background:#fff;border:1px solid '+RC.bd+';border-radius:9px;padding:5px"><div style="font-size:14px;font-weight:800;color:'+RC.bad+'">'+S.incidents.length+'</div><div style="font-size:9px;color:'+RC.mut+'">إجمالي الحوادث</div></div>'
  +'<div style="flex:1;text-align:center;background:#fff;border:1px solid '+RC.bd+';border-radius:9px;padding:5px"><div style="font-size:14px;font-weight:800;color:'+RC.warn+'">'+openI.length+'</div><div style="font-size:9px;color:'+RC.mut+'">مفتوحة</div></div>'
  +'<div style="flex:1;text-align:center;background:#fff;border:1px solid '+RC.bd+';border-radius:9px;padding:5px"><div style="font-size:14px;font-weight:800;color:'+RC.ok+'">'+closed+'</div><div style="font-size:9px;color:'+RC.mut+'">مغلقة</div></div></div>';
 if(S.incidents.length){
  ic+=rT(['حسب النوع','العدد'],Object.keys(byType).map(k=>rTR([esc(k),num(byType[k])])).join(''),240);
  ic+=rT(['حسب الخطورة','العدد'],Object.keys(bySev).map(k=>rTR([esc(k),num(bySev[k])])).join(''),240);
 }
 h+=rSec('4','الإبلاغ عن الحوادث والتحقيق — أعداد مجمّعة','INCIDENT REPORTING & INVESTIGATION',RC.bad,S.incidents.length?ic:'','لا توجد حوادث مسجلة.');

 const openAll=b.late.length+b.week.length+b.later.length+b.none.length;
 const fuRows=[['متأخر',b.late.length,RC.bad],['هذا الأسبوع',b.week.length,RC.warn],['لاحقاً',b.later.length,RC.blue],['الإجمالي المفتوح',openAll,RC.pri]]
  .map(r=>rTR([r[0],rChip(String(r[1]),r[2])])).join('');
 h+=rSec('5','نقطة المتابعة — أعداد','FOLLOW-UP',RC.warn,rT(['الحالة','عدد البنود'],fuRows,260),'');
 h+=rFoot();
 return h;
}
function viewPub(){
 return '<div class="card" style="padding:11px 11px 14px;background:#fff">'+pubHTML()+'</div>'
 +'<button class="btn" onclick="printPub()">طباعة / حفظ PDF</button>'}
function printPub(){printDoc(pubHTML())}

function printDoc(html){
 let pv=document.getElementById('pv');
 if(!pv){pv=document.createElement('div');pv.id='pv';pv.className='printonly';document.body.appendChild(pv)}
 pv.innerHTML=html;
 document.body.classList.add('printing');
 setTimeout(()=>{try{window.print()}catch(e){};setTimeout(()=>document.body.classList.remove('printing'),800)},80)}

function viewReport(){
 return '<div class="card" style="padding:11px 11px 14px;background:#fff">'+reportHTML()+'</div>'
 +'<button class="btn" onclick="printReport()">طباعة / حفظ PDF</button>'}
function printReport(){printDoc(reportHTML())}

/* ================= settings / data ================= */

/* ================= Excel export ================= */
const XCRC=(function(){const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0}return t})();
function xcrc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=XCRC[(c^u8[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function xzip(files){
 const enc=new TextEncoder();const chunks=[];const central=[];let off=0;
 files.forEach(f=>{
  const name=enc.encode(f.name),data=(f.data instanceof Uint8Array)?f.data:enc.encode(f.data),crc=xcrc32(data),n=data.length;
  const lh=new Uint8Array(30+name.length),dv=new DataView(lh.buffer);
  dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);dv.setUint16(8,0,true);
  dv.setUint32(14,crc,true);dv.setUint32(18,n,true);dv.setUint32(22,n,true);dv.setUint16(26,name.length,true);
  lh.set(name,30);chunks.push(lh,data);
  const ch=new Uint8Array(46+name.length),cv=new DataView(ch.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);
  cv.setUint32(16,crc,true);cv.setUint32(20,n,true);cv.setUint32(24,n,true);cv.setUint16(28,name.length,true);cv.setUint32(42,off,true);
  ch.set(name,46);central.push(ch);off+=lh.length+n});
 const cdSize=central.reduce((a,c)=>a+c.length,0);
 const eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
 ev.setUint32(12,cdSize,true);ev.setUint32(16,off,true);
 return new Blob([...chunks,...central,eocd],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function xe(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function xcol(n){let s='';while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
function xcell(ref,v,st){
 if(v==null||v==='')return '<c r="'+ref+'" s="'+(st||0)+'"/>';
 if(typeof v==='number'&&isFinite(v))return '<c r="'+ref+'" s="'+(st||0)+'"><v>'+v+'</v></c>';
 return '<c r="'+ref+'" s="'+(st||0)+'" t="inlineStr"><is><t xml:space="preserve">'+xe(v)+'</t></is></c>'}
function xsheet(rows,widths){
 const body=rows.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((c,ci)=>{const o=(c&&typeof c==='object'&&!Array.isArray(c))?c:{v:c};return xcell(xcol(ci+1)+(ri+1),o.v,o.s)}).join('')+'</row>').join('');
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" tabSelected="0" workbookViewId="0"/></sheetViews>'
 +(widths?'<cols>'+widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>':'')
 +'<sheetData>'+body+'</sheetData></worksheet>'}
function xstyles(){
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
 +'<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF0F5A5F"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0F5A5F"/><name val="Calibri"/></font></fonts>'
 +'<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F5A5F"/><bgColor indexed="64"/></patternFill></fill></fills>'
 +'<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
 +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
 +'<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
 +'<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
 +'<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf>'
 +'<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>'
 +'<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
function xlsxSheets(){
 const H=(arr)=>arr.map(v=>({v:v,s:1}));
 const T=(t)=>({v:t,s:2});
 const B=(t)=>({v:t,s:3});
 // 1) cover
 const s1=[[T('مستشفى العربي — وحدة المناظير')],[T('نظام إدارة الوحدة')],[B('نسخة إكسيل · '+fdate(ymd()))],[B('Mr. Mohamed Taha · H.N - Endoscopy')],[],[B('الصفحات')],
  ['أرقام الشهر'],['المراجعات'],['الحوادث'],['الأداء'],['المتابعة'],['التقرير']];
 // 2) monthly figures
 const procs=procList();
 const s2=[H(['الشهر'].concat(procs.map(p=>p.ar)).concat(['الإجمالي','المضاعفات','الهدف','الحالة']))];
 kpiMonths().forEach(m=>{const v=S.kpis[m]||{};const tot=totalCases(v);const comp=+v.compl||0;
  const row=[fm(m)].concat(procs.map(p=>+v[p.k]||0)).concat([tot,comp,S.targets.cases,(tot>=S.targets.cases?'مطابق':'تحت المستهدف')]);
  s2.push(row)});
 if(!kpiMonths().length)s2.push(['لا توجد أرقام مسجلة']);
 // 3) audits
 const s3=[H(['التاريخ','المراجع','النتيجة %','عدد الملاحظات','القسم','البند','العلامة'])];
 if(!S.audits.length)s3.push(['لا توجد جولات']);
 S.audits.slice().sort((a,b)=>(a.date||'')<(b.date||'')?1:-1).forEach(a=>{
  const sc=score(a),bad=badItems(a).length;
  DOMAINS.forEach((d,di)=>{ITEMS.filter(i=>i.di===di).forEach(i=>{
   const r=a.res[i.k]||'';s3.push([a.date,a.auditor||'',sc,bad,d.ar,i.t,r==='ok'?'✓':r==='bad'?'✕':''])})})});
 // 4) incidents
 const s4=[H(['الرقم','النوع','التاريخ','الوقت','الحدث','الإجراء','تاريخ المتابعة','الحالة'])];
 if(!S.incidents.length)s4.push(['لا توجد حوادث']);
 S.incidents.slice().sort((a,b)=>(a.date||'')<(b.date||'')?1:-1).forEach(i=>{
  const acts=S.actions.filter(x=>x.ref===i.id&&x.status!=='done').sort((a,b)=>(a.due||'')<(b.due||'')?-1:1);
  s4.push(['#'+(i.no||''),i.type||'',i.date||'',i.time||'',i.desc||'',i.imm||'',acts[0]?acts[0].due:'',i.status==='closed'?'مغلقة':'مفتوحة'])});
 // 5) performance
 const s5=[H(['الزميل','الفترة','التاريخ','الدرجة %','الفئة'])];
 if(!S.perf.length)s5.push(['لا توجد تقييمات']);
 S.perf.slice().sort((a,b)=>(a.date||'')<(b.date||'')?1:-1).forEach(p=>{const sc=perfScore(p);s5.push([p.name||'',p.period||'',p.date||'',sc,band(sc).ar])});
 // 6) follow-up
 const s6=[H(['البند','المصدر','المسؤول','الاستحقاق','الحالة'])];
 const fit=followItems();
 if(!fit.length)s6.push(['لا توجد بنود']);
 fit.forEach(o=>s6.push([o.title,o.sub||'',o.owner||'',o.due?fshort(o.due):'',o.days==null?'بدون تاريخ':(o.days<0?'متأخر '+Math.abs(o.days)+' يوم':'متبقي '+o.days+' يوم')]));
 // 7) report
 const lk=lastKpi(),la=lastAudit(),team=teamStats(),bk=buckets(),incs=openIncidents();
 const openAll=bk.late.length+bk.week.length+bk.later.length+bk.none.length;
 const s7=[[T('تقرير وحدة المناظير')],[B('تاريخ التقرير: '+fdate(ymd()))],[],
  H(['البند','القيمة']),
  ['إجمالي حالات آخر شهر',lk?num(totalCases(lk)):'—'],
  ['معدل المضاعفات',lk?(totalCases(lk)?((+lk.compl||0)*100/totalCases(lk)).toFixed(1)+'%':'0%'):'—'],
  ['آخر جولة مراجعة',la?score(la)+'%':'—'],
  ['متوسط تقييم الفريق',team.list.length?team.avg+'%':'—'],
  ['حوادث مفتوحة',incs.length],
  ['متابعة مفتوحة',openAll],
  ['متابعة متأخرة',bk.late.length],[]];
 s7.push(H(['الشهر','الإجمالي','المضاعفات','المعدل %','الحالة']));
 kpiMonths().slice().reverse().slice(0,12).forEach(m=>{const v=S.kpis[m]||{};const t=totalCases(v),c=+v.compl||0;
  s7.push([fm(m),t,c,t?(c*100/t).toFixed(1):'0',t>=S.targets.cases?'مطابق':'تحت المستهدف'])});
 s7.push([],H(['النوع','التاريخ','الحالة','الحدث']));
 S.incidents.slice().sort((a,b)=>(a.date||'')<(b.date||'')?1:-1).slice(0,20).forEach(i=>s7.push([i.type||'',i.date||'',i.status==='closed'?'مغلقة':'مفتوحة',i.desc||'']));
 s7.push([],[B('Mr. Mohamed Taha · H.N - Endoscopy')]);
 const W2=[14].concat(procs.map(()=>13)).concat([11,12,10,14]);
 return [
  {name:'دخول',xml:xsheet(s1,[40])},
  {name:'أرقام الشهر',xml:xsheet(s2,W2)},
  {name:'المراجعات',xml:xsheet(s3,[12,16,10,14,18,46,9])},
  {name:'الحوادث',xml:xsheet(s4,[9,20,12,9,40,30,14,10])},
  {name:'الأداء',xml:xsheet(s5,[18,12,12,10,14])},
  {name:'المتابعة',xml:xsheet(s6,[40,16,16,12,16])},
  {name:'التقرير',xml:xsheet(s7,[22,14,14,12,16])}];
}
function xlsxBlob(){
 const sh=xlsxSheets();
 const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
  +sh.map((x,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>';
 const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
 const wb='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
  +sh.map((x,i)=>'<sheet name="'+xe(x.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>';
 const wbr='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  +sh.map((x,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')
  +'<Relationship Id="rId'+(sh.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
 const files=[{name:'[Content_Types].xml',data:ct},{name:'_rels/.rels',data:rels},{name:'xl/workbook.xml',data:wb},{name:'xl/_rels/workbook.xml.rels',data:wbr},{name:'xl/styles.xml',data:xstyles()}];
 sh.forEach((x,i)=>files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:x.xml}));
 return xzip(files)}
function exportXlsx(){try{
 const blob=xlsxBlob();const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='unit-management-'+ymd()+'.xlsx';
 document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
 toast('تم تصدير ملف الإكسيل')}catch(e){toast('تعذر التصدير: '+e.message)}}

function openSettings(){
 openSheet('الإعدادات والنسخ الاحتياطي',
 '<div class="card" style="box-shadow:none;background:var(--bg);margin:0 0 10px"><div class="h2">البيانات</div>'
 +'<button class="btn sm" onclick="exportData()">⬇ تنزيل نسخة احتياطية</button>'
 +'<button class="btn gh sm" onclick="exportXlsx()">⬇ تصدير إكسيل</button>'
 +'<label class="f">استرجاع نسخة</label><input type="file" accept=".json,application/json" onchange="importData(this)">'
 +'<label class="f">مدة متابعة الحادثة (أيام)</label><input type="number" inputmode="numeric" value="'+incDays()+'" onchange="setIncDays(this.value)">'
 +'<div style="height:8px"></div><button class="btn gh sm" onclick="seedDemoAsk()">تحميل بيانات تجريبية (للمعاينة)</button>'
 +'<button class="btn gh sm" style="color:var(--bad);border-color:var(--bad)" onclick="resetAsk()">مسح كل البيانات</button>'
 +'<div class="mut" style="margin-top:10px">إصدار 1.0</div>')}
function exportData(){const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='unit-management-'+ymd()+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast('تم تنزيل النسخة الاحتياطية')}
function importData(inp){const f=inp.files&&inp.files[0];if(!f)return;
 const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);
  if(!o||typeof o!=='object'||!('v' in o))throw 0;
  S=Object.assign(JSON.parse(JSON.stringify(DEF)),o);save();closeSheet();render();toast('تم استرجاع النسخة الاحتياطية')}
  catch(e){toast('الملف غير صالح')}};r.readAsText(f)}
function resetAsk(){confirmBox('مسح جميع بيانات النظام من هذا الجهاز؟ (لن تتأثر النسخة الاحتياطية المحمّلة)',()=>{
 S=JSON.parse(JSON.stringify(DEF));save();render();toast('تم مسح البيانات')})}
function seedDemoAsk(){confirmBox('تحميل بيانات تجريبية للمعاينة؟ سيتم استبدال البيانات الحالية. يُنصح بتنزيل نسخة احتياطية أولاً.',()=>{
 S=seedDemo();save();render();toast('تم تحميل البيانات التجريبية')})}
function seedDemo(){
 const t=new Date(),D=n=>{const d=new Date(t);d.setDate(d.getDate()-n);return ymd(d)};
 const M=n=>{const d=new Date(t.getFullYear(),t.getMonth()-n,1);return mk(d)};
 const S2=JSON.parse(JSON.stringify(DEF));
 const mkA=(days,sets)=>{const res={};ITEMS.forEach(i=>res[i.k]='ok');
  Object.keys(sets).forEach(k=>res[k]=sets[k]);
  return {id:uid('au'),date:D(days),auditor:'م. محمد طه',res:res,note:''}};
 S2.audits.push(mkA(58,{doc2:'bad',inf1:'bad',eqp3:'bad'}));
 S2.audits.push(mkA(31,{inf1:'bad',mgt3:'bad'}));
 S2.audits.push(mkA(9,{pat2:'bad'}));
 S2.incidents.push({id:uid('in'),no:'2026-01',date:D(26),type:'عطل جهاز',sev:'high',desc:'جهاز التنظير توقف أثناء حالة، تم تحويل الحالة لجهاز آخر',imm:'تم إبلاغ الهندسة الطبية وتحويل الحالة',owner:'م. محمد طه',status:'action',cause:'عدم وجود صيانة دورية موثقة للجهاز',actions:[],closedAt:''});
 S2.incidents.push({id:uid('in'),no:'2026-02',date:D(6),type:'شكوى مريض',sev:'mid',desc:'تأخر موعد الحالة ساعتين عن الموعد المحدد',imm:'تم الاعتذار وإعادة الجدولة',owner:'م. محمد طه',status:'invest',cause:'',actions:[],closedAt:''});
 S2.incidents.push({id:uid('in'),no:'2026-03',date:D(44),type:'إصابة وخز إبرة',sev:'mid',desc:'وخز إبرة أثناء التخلص من المخلفات',imm:'تم اتباع بروتوكول ما بعد التعرض',owner:'م. محمد طه',status:'closed',cause:'عدم استخدام الحاوية الآمنة',actions:[],closedAt:D(20)});
 S2.seq=4;
 S2.kpis[M(2)]={m:M(2),meda:150,colon:78,both:18,ercp:22,compl:3};
 S2.kpis[M(1)]={m:M(1),meda:163,colon:84,both:18,ercp:26,compl:2};
 S2.kpis[M(0)]={m:M(0),meda:158,colon:76,both:18,ercp:24,compl:4};
 const a1=S2.audits[2];
 S2.actions.push({id:uid('ac'),title:'مراقبة العلامات الحيوية أثناء التهدئة',owner:'أ. سارة',due:D(-2),src:'audit',ref:a1.id,status:'open'});
 S2.actions.push({id:uid('ac'),title:'صيانة دورية موثقة لجهاز التنظير',owner:'الهندسة الطبية',due:D(1),src:'inc',ref:S2.incidents[0].id,status:'open'});
 S2.actions.push({id:uid('ac'),title:'تدريب الفريق على الحاوية الآمنة',owner:'م. محمد طه',due:D(12),src:'inc',ref:S2.incidents[2].id,status:'open'});
 S2.perf.push({id:uid('pf'),name:'أ. سارة',period:quarter(),s:{att:4,qual:4,team:5,doc:4,init:3},note:'',date:D(14)});
 S2.perf.push({id:uid('pf'),name:'أ. محمود',period:quarter(),s:{att:3,qual:4,team:4,doc:3,init:3},note:'',date:D(14)});
 S2.perf.push({id:uid('pf'),name:'أ. هدى',period:quarter(),s:{att:5,qual:5,team:5,doc:5,init:4},note:'مبادرة ممتازة في تنظيم السجلات',date:D(13)});
 S2.perf.push({id:uid('pf'),name:'أ. كريم',period:quarter(),s:{att:2,qual:3,team:3,doc:2,init:2},note:'',date:D(13)});
 return S2}

/* ================= cover ================= */
const AR_WD={Sunday:'الأحد',Monday:'الاثنين',Tuesday:'الثلاثاء',Wednesday:'الأربعاء',Thursday:'الخميس',Friday:'الجمعة',Saturday:'السبت'};
function arNum(n){return String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d])}
function cvTick(){
 const now=new Date();
 const wd=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',weekday:'long'}).format(now);
 const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(now);
 const g=k=>{const x=p.find(y=>y.type===k);return x?x.value:''};
 const de=document.getElementById('cvDate');
 if(de)de.textContent=(AR_WD[wd]||'')+' '+arNum(+g('day'))+' '+MONTHS[+g('month')-1]+' '+arNum(g('year'));
 const t=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 const te=document.getElementById('cvTime');if(te)te.textContent=t;
}
function enterApp(){
 const c=document.getElementById('cover');
 if(c){c.classList.add('off');setTimeout(()=>{c.style.display='none'},260)}
 try{if(window._cvT){clearInterval(window._cvT);window._cvT=null}}catch(e){}
}
cvTick();window._cvT=setInterval(cvTick,1000);

/* ================= boot ================= */
function openSheet(t,html){document.getElementById('sheetBody').innerHTML='<div class="sht"><span>'+esc(t)+'</span><button class="x" onclick="closeSheet()">✕</button></div>'+html;document.getElementById('sheet').classList.add('on')}
function closeSheet(){document.getElementById('sheet').classList.remove('on')}
function confirmBox(msg,cb){window._cb=cb;openSheet('تأكيد','<p class="sub" style="font-size:14px">'+esc(msg)+'</p><div class="row"><button class="btn bad" onclick="doConfirm()">تأكيد</button><button class="btn gh" onclick="closeSheet()">إلغاء</button></div>')}
function doConfirm(){const f=window._cb;closeSheet();if(f)f()}
(function(){
 if(location.search.indexOf('demo')>=0&&!S.audits.length&&!Object.keys(S.kpis).length)S=seedDemo();
 window.addEventListener('hashchange',()=>{document.getElementById('flt').classList.remove('on');closeSheet();render()});
 if(!location.hash)location.hash='#/home';
 render();
 if(cur().v==='audit'&&cur().id==='new')auditBar();
 try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')}catch(e){}
})();
