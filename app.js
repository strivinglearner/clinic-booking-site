const S=[["كشف وفحص",200],["تنظيف وتلميع",350],["حشو تجميلي",500],["علاج العصب",1200],["تبييض الأسنان",1500],["استشارة تقويم",300]];
const $=id=>document.getElementById(id),K="clinic-bookings-v1";
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return[]}};
const save=a=>localStorage.setItem(K,JSON.stringify(a));
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const fmt=(day,o)=>new Date(day+"T12:00:00").toLocaleDateString("ar-EG",o);
$("svc").innerHTML=S.map((s,i)=>`<option value="${i}">${s[0]} - من ${s[1]} ج.م</option>`).join("");
const today=new Date();$("day").min=iso(today);
let sel=null,touched=false;
function chips(){
  let h="";const d=new Date(today);
  for(let i=0;i<10;i++){const k=iso(d),fri=d.getDay()===5;
    h+=`<button type="button" class="dchip" data-d="${k}" ${fri?"disabled":""} role="radio" aria-checked="false"><small>${fmt(k,{weekday:"short"})}</small><b>${fmt(k,{day:"numeric"})}</b><small>${fmt(k,{month:"short"})}</small></button>`;
    d.setDate(d.getDate()+1)}
  $("days").innerHTML=h}
function setDay(k){$("day").value=k;
  document.querySelectorAll(".dchip").forEach(c=>{const on=c.dataset.d===k;c.classList.toggle("sel",on);c.setAttribute("aria-checked",on)});slots()}
function firstOpen(){const d=new Date(today);while(d.getDay()===5)d.setDate(d.getDate()+1);return iso(d)}
function slotBtn(t,dis){return `<button type="button" class="slot" data-t="${t}" aria-pressed="false" ${dis?"disabled":""}>${t}</button>`}
function slots(){
  sel=null;const day=$("day").value,box=$("slots");
  if(!day){box.innerHTML="";return pick()}
  if(new Date(day+"T12:00:00").getDay()===5){box.innerHTML='<p class="mut">العيادة مغلقة يوم الجمعة، اختر يوما آخر.</p>';return pick()}
  const taken=load().filter(b=>b.day===day).map(b=>b.time),now=new Date(),isToday=day===iso(now);
  let am="",pm="",free=0;
  for(let m=9*60;m<21*60;m+=30){
    const t=String(Math.floor(m/60)).padStart(2,"0")+":"+(m%60?"30":"00");
    const dis=taken.includes(t)||(isToday&&m<=now.getHours()*60+now.getMinutes());if(!dis)free++;
    (m<12*60?am+=slotBtn(t,dis):pm+=slotBtn(t,dis))}
  box.innerHTML=free?`<div class="gl">صباحا</div><div class="slots">${am}</div><div class="gl">بعد الظهر ومساء</div><div class="slots">${pm}</div>`:'<p class="mut">لا توجد أوقات متاحة في هذا اليوم، جرّب يوما آخر.</p>';
  pick()}
function pick(){
  const day=$("day").value,s=S[$("svc").value][0];
  $("pick").textContent=day&&sel?`${s} - ${fmt(day,{weekday:"long",day:"numeric",month:"long"})} الساعة ${sel}`:"اختر الخدمة واليوم والوقت.";
  const st=document.querySelectorAll("#steps span");
  st[0].className="done";st[1].className=sel?"done":"on";st[2].className=sel?"on":""}
$("slots").onclick=e=>{const b=e.target.closest(".slot");if(!b||b.disabled)return;
  document.querySelectorAll(".slot").forEach(x=>{x.classList.remove("sel");x.setAttribute("aria-pressed","false")});
  b.classList.add("sel");b.setAttribute("aria-pressed","true");sel=b.dataset.t;$("err").textContent="";pick()};
$("days").onclick=e=>{const c=e.target.closest(".dchip");if(c&&!c.disabled)setDay(c.dataset.d)};
$("day").onchange=()=>setDay($("day").value);
$("svc").onchange=pick;
document.querySelectorAll(".svc").forEach(c=>{const go=()=>{const i=+c.dataset.i;$("svc").value=i;pick();$("book").scrollIntoView({behavior:"smooth"})};
  c.onclick=go;c.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}}});
const norm=s=>s.replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g,"");
const fail=(msg,el)=>{$("err").textContent=msg;[$("nm"),$("ph")].forEach(x=>x.classList.remove("bad"));if(el){el.classList.add("bad");el.focus()}};
$("f").onsubmit=e=>{e.preventDefault();
  if(!$("day").value||new Date($("day").value+"T12:00:00").getDay()===5)return fail("اختر يوما صحيحا غير الجمعة.");
  if(!sel)return fail("اختر وقتا من المواعيد المتاحة.");
  if($("nm").value.trim().length<3)return fail("اكتب الاسم بالكامل.",$("nm"));
  if(!/^01[0-25]\d{8}$/.test(norm($("ph").value)))return fail("رقم الهاتف غير صحيح، مثال: 01012345678",$("ph"));
  const a=load();if(a.some(b=>b.day===$("day").value&&b.time===sel)){fail("هذا الوقت تم حجزه للتو، اختر وقتا آخر.");return slots()}
  const b={ref:"NK"+Math.random().toString(36).slice(2,7).toUpperCase(),svc:S[$("svc").value][0],day:$("day").value,time:sel,name:$("nm").value.trim()};
  a.push(b);save(a);show(b)};
let cur=null;
function show(b){cur=b;
  $("sum").textContent=`${b.name}، ${b.svc} يوم ${fmt(b.day,{weekday:"long",day:"numeric",month:"long"})} الساعة ${b.time}.`;$("ref").textContent=b.ref;
  $("f").hidden=true;$("done").hidden=false;$("done").scrollIntoView({behavior:"smooth",block:"center"})}
$("again").onclick=()=>{$("f").reset();$("err").textContent="";setDay(firstOpen());$("done").hidden=true;$("f").hidden=false;pick()};
$("cancel").onclick=()=>{if(!confirm("هل تريد إلغاء هذا الحجز؟"))return;save(load().filter(b=>b.ref!==cur.ref));$("again").click()};
$("ics").onclick=()=>{const [y,m,d]=cur.day.split("-"),[H,M]=cur.time.split(":");const st=`${y}${m}${d}T${H}${M}00`;
  const en=new Date(+y,m-1,+d,+H,+M+30),p=n=>String(n).padStart(2,"0"),et=`${en.getFullYear()}${p(en.getMonth()+1)}${p(en.getDate())}T${p(en.getHours())}${p(en.getMinutes())}00`;
  const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//clinic//AR","BEGIN:VEVENT","UID:"+cur.ref+"@clinic","DTSTAMP:"+st,"DTSTART:"+st,"DTEND:"+et,"SUMMARY:موعد "+cur.svc+" - عيادة النخبة","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/calendar"}));a.download="appointment-"+cur.ref+".ics";a.click()};
chips();setDay(firstOpen());
