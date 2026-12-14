const DB_KEY = "alaska-pyramids-db-v1";
const AUTH_KEY = "alaska-pyramids-auth-v1";
const money = n => Number(n || 0).toLocaleString("ar-EG") + " ج.م";
const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now());

const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");

function showLogin() {
  loginScreen.classList.remove("hidden");
  document.getElementById("loginPassword").value = "";
  document.getElementById("loginPassword").focus();
}

if (localStorage.getItem(AUTH_KEY) === "1") {
  loginScreen.classList.add("hidden");
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const user = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPassword").value;
  if (user === "صلاح علي" && password === "123456") {
    localStorage.setItem(AUTH_KEY, "1");
    loginScreen.classList.add("hidden");
    toast("تم تسجيل الدخول");
  } else {
    document.getElementById("loginError").textContent = "اسم المستخدم أو كلمة المرور غير صحيحة";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem(AUTH_KEY);
  showLogin();
});

const defaults = {
  rooms: [
    {id:1,name:"غرفة قياسية",price:1400,status:"occupied",guest:"أ / محمد إبراهيم",nights:3,paid:3000},
    {id:2,name:"غرفة قياسية",price:1400,status:"available",guest:"",nights:1,paid:0},
    {id:3,name:"غرفة قياسية",price:1400,status:"available",guest:"",nights:1,paid:0},
    {id:4,name:"غرفة قياسية",price:1400,status:"cleaning",guest:"",nights:1,paid:0},
    {id:5,name:"غرفة عائلية",price:2600,status:"available",guest:"",nights:1,paid:0},
    {id:6,name:"غرفة بإطلالة الأهرامات",price:2200,status:"available",guest:"",nights:1,paid:0},
    {id:7,name:"غرفة بإطلالة الأهرامات",price:2200,status:"occupied",guest:"د / سارة منصور",nights:2,paid:4400},
    {id:8,name:"غرفة بإطلالة الأهرامات",price:2200,status:"available",guest:"",nights:1,paid:0},
    {id:9,name:"غرفة بإطلالة الأهرامات",price:2200,status:"available",guest:"",nights:1,paid:0},
    {id:10,name:"غرفة بإطلالة الأهرامات",price:2200,status:"available",guest:"",nights:1,paid:0},
    {id:11,name:"سويت بيراميدز فيو",price:3200,status:"available",guest:"",nights:1,paid:0},
    {id:12,name:"سويت بيراميدز فيو",price:3200,status:"occupied",guest:"أ / طارق عبدالله",nights:4,paid:6000},
    {id:13,name:"سويت بيراميدز فيو",price:3200,status:"available",guest:"",nights:1,paid:0},
    {id:14,name:"سويت بيراميدز فيو",price:3200,status:"available",guest:"",nights:1,paid:0},
    {id:15,name:"سويت بيراميدز فيو",price:3200,status:"available",guest:"",nights:1,paid:0}
  ],
  roof: [{id:uid(),title:"إيراد الروف",amount:2300,date:new Date().toISOString().slice(0,10)}],
  safari: [{id:uid(),title:"رحلة سفاري",amount:3300,date:new Date().toISOString().slice(0,10)}],
  employees: [{id:uid(),name:"الموظف 1",role:"استقبال",salary:6500,paid:0},{id:uid(),name:"الموظف 2",role:"خدمة الغرف",salary:6000,paid:0},{id:uid(),name:"الموظف 3",role:"النظافة",salary:5700,paid:0}]
};

let db;
try { db = JSON.parse(localStorage.getItem(DB_KEY)) || structuredClone(defaults); } catch { db = structuredClone(defaults); }

function save() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  document.getElementById("saveStatus").textContent = "تم الحفظ في " + new Date().toLocaleTimeString("ar-EG");
  document.getElementById("syncText").textContent = "متصل • تم الحفظ";
  render();
}

function statusName(s){ return s==="available"?"متاحة":s==="occupied"?"مشغولة":"تنظيف / صيانة"; }
function roomTotal(r){ return r.price * r.nights; }
function remaining(r){ return Math.max(0,roomTotal(r)-r.paid); }

function render(){
  const roomsEl=document.getElementById("roomsGrid");
  const filter=document.querySelector(".filter.active")?.dataset.filter || "all";
  const shown=db.rooms.filter(r=>filter==="all"||r.status===filter);
  roomsEl.innerHTML=shown.map(r=>{
    const total=roomTotal(r), rest=remaining(r);
    return `<article class="room-card ${r.status}">
      <div class="room-head"><div class="room-num"><i>${r.id}</i><div><h3>غرفة رقم ${r.id}</h3><p>${r.name}</p></div></div><span class="badge ${r.status}">${statusName(r.status)}</span></div>
      <div class="room-body"><div><span>الليالي × السعر:</span><strong>${r.nights} × ${money(r.price)}</strong></div><div><span>الإجمالي / المتبقي:</span><strong>${money(total)} / ${money(rest)}</strong></div><div style="grid-column:1/-1"><span>النزيل:</span><strong>${r.guest || "لا يوجد نزيل"}</strong></div></div>
      <div class="room-actions">${r.status==="occupied" ? `<button class="secondary" onclick="editStay(${r.id})">تعديل / دفع</button><button class="invoice" onclick="invoice(${r.id})">فاتورة</button>` : r.status==="available" ? `<button class="secondary" onclick="setCleaning(${r.id})">تنظيف / صيانة</button><button class="invoice" onclick="bookRoom(${r.id})">تسجيل حجز</button>` : `<button class="secondary" onclick="makeAvailable(${r.id})">تحديد متاحة</button><button class="invoice" onclick="bookRoom(${r.id})">تسجيل حجز</button>`}</div>
    </article>`;
  }).join("");
  document.getElementById("countAll").textContent=db.rooms.length;
  document.getElementById("countAvailable").textContent=db.rooms.filter(r=>r.status==="available").length;
  document.getElementById("countOccupied").textContent=db.rooms.filter(r=>r.status==="occupied").length;
  document.getElementById("countCleaning").textContent=db.rooms.filter(r=>r.status==="cleaning").length;
  const occupied=db.rooms.filter(r=>r.status==="occupied").length;
  document.getElementById("occupancy").textContent=`${occupied} / 15 غرفة`;
  document.getElementById("availableCount").textContent=`${db.rooms.filter(r=>r.status==="available").length} غرفة متاحة`;
  const paidRooms=db.rooms.reduce((a,r)=>a+r.paid,0);
  const roof=db.roof.reduce((a,e)=>a+Number(e.amount||0),0);
  const safari=db.safari.reduce((a,e)=>a+Number(e.amount||0),0);
  document.getElementById("totalRevenue").textContent=money(paidRooms+roof+safari);
  document.getElementById("revenueBreakdown").textContent=`${money(roof)} روف • ${money(safari)} سفاري`;
  const due=db.employees.reduce((a,e)=>a+Math.max(0,Number(e.salary||0)-Number(e.paid||0)),0);
  document.getElementById("payrollDue").textContent=money(due);
  document.getElementById("employeeCount").textContent=`${db.employees.length} موظف مسجل`;
  renderList("roofList",db.roof,e=>`${e.title||"إيراد"} • ${e.date||""}`,e=>money(e.amount),"roof");
  renderList("safariList",db.safari,e=>`${e.title||"رحلة"} • ${e.date||""}`,e=>money(e.amount),"safari");
  renderList("employeeList",db.employees,e=>`${e.name||"موظف"} • ${e.role||""}`,e=>`المستحق ${money(Math.max(0,e.salary-e.paid))}`,"employees");
}

function renderList(id,items,label,amount,key){
  const el=document.getElementById(id);
  el.innerHTML=items.length ? items.map(e=>`<div class="entry"><div><strong>${label(e)}</strong><br><span>${amount(e)}</span></div><div class="entry-actions"><button onclick="editEntry('${key}','${e.id}')">تعديل</button></div></div>`).join("") : '<div class="entry"><span>لا توجد سجلات بعد</span></div>';
}

const modal=document.getElementById("modal"), fields=document.getElementById("modalFields");
function openModal(title,html,onSubmit){
  document.getElementById("modalTitle").textContent=title; fields.innerHTML=html; modal.showModal();
  modalForm.onsubmit=e=>{e.preventDefault();onSubmit();modal.close();};
}
function input(name,label,value="",type="text"){return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${value.replace?.(/"/g,"&quot;")??value}" required></div>`;}

window.bookRoom=id=>{
  const r=db.rooms.find(x=>x.id===id);
  openModal(`تسجيل حجز - غرفة ${id}`,`${input("guest","اسم النزيل")}<div class="field"><label>عدد الليالي</label><input name="nights" type="number" min="1" value="1" required></div>${input("paid","المبلغ المدفوع",0,"number")}<div class="field"><label>سعر الليلة</label><input name="price" type="number" min="0" value="${r.price}" required></div>`,()=>{
    const f=new FormData(modalForm); r.guest=f.get("guest");r.nights=Number(f.get("nights"));r.paid=Number(f.get("paid"));r.price=Number(f.get("price"));r.status="occupied";save();toast("تم تسجيل الحجز");
  });
};
window.editStay=id=>{
  const r=db.rooms.find(x=>x.id===id);
  openModal(`تعديل حجز - غرفة ${id}`,`${input("guest","اسم النزيل",r.guest)}<div class="field"><label>عدد الليالي</label><input name="nights" type="number" min="1" value="${r.nights}" required></div>${input("paid","إجمالي المدفوع",r.paid,"number")}<div class="field"><label>سعر الليلة</label><input name="price" type="number" min="0" value="${r.price}" required></div>`,()=>{
    const f=new FormData(modalForm);r.guest=f.get("guest");r.nights=Number(f.get("nights"));r.paid=Number(f.get("paid"));r.price=Number(f.get("price"));save();toast("تم حفظ التعديل");
  });
};
window.makeAvailable=id=>{db.rooms.find(r=>r.id===id).status="available";db.rooms.find(r=>r.id===id).guest="";save();toast("تمت إضافة الغرفة للقائمة المتاحة");};
window.setCleaning=id=>{db.rooms.find(r=>r.id===id).status="cleaning";save();};
window.invoice=id=>{
  const r=db.rooms.find(x=>x.id===id), total=roomTotal(r), rest=remaining(r);
  openModal(`فاتورة غرفة ${id}`,`<div class="entry"><strong>${r.guest||"نزيل"}</strong><span>${r.nights} ليلة × ${money(r.price)}</span></div><div class="entry"><strong>الإجمالي</strong><strong>${money(total)}</strong></div><div class="entry"><strong>المدفوع</strong><strong>${money(r.paid)}</strong></div><div class="entry"><strong>المتبقي</strong><strong>${money(rest)}</strong></div>`,()=>toast("الفاتورة جاهزة للطباعة"));
};

function entryModal(key,title,item={}){
  let html;
  if(key==="employees") html=`${input("name","اسم الموظف",item.name||"")}${input("role","الوظيفة",item.role||"")}${input("salary","الراتب",item.salary||0,"number")}${input("paid","المدفوع",item.paid||0,"number")}`;
  else html=`${input("title","البيان",item.title||"")}${input("amount","المبلغ",item.amount||0,"number")}${input("date","التاريخ",item.date||new Date().toISOString().slice(0,10),"date")}`;
  openModal(title,html,()=>{
    const f=new FormData(modalForm);
    const values=key==="employees"?{name:f.get("name"),role:f.get("role"),salary:Number(f.get("salary")),paid:Number(f.get("paid"))}:{title:f.get("title"),amount:Number(f.get("amount")),date:f.get("date")};
    if(item.id) Object.assign(item,values); else db[key].push({id:uid(),...values});
    save();toast("تم الحفظ");
  });
}
window.editEntry=(key,id)=>{const item=db[key].find(e=>e.id===id);entryModal(key,key==="employees"?"تعديل موظف":"تعديل السجل",item);};
document.getElementById("addRoof").onclick=()=>entryModal("roof","إضافة إيراد روف");
document.getElementById("addSafari").onclick=()=>entryModal("safari","إضافة رحلة سفاري");
document.getElementById("addEmployee").onclick=()=>entryModal("employees","إضافة موظف");

document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".section").forEach(x=>x.classList.remove("active"));t.classList.add("active");document.getElementById(t.dataset.section).classList.add("active");});
document.querySelectorAll(".filter").forEach(f=>f.onclick=()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));f.classList.add("active");render();});
document.getElementById("closeModal").onclick=()=>modal.close();document.getElementById("cancelModal").onclick=()=>modal.close();
document.getElementById("backupBtn").onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`alaska-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);toast("تم إنشاء النسخة الاحتياطية");};
function toast(text){const el=document.getElementById("toast");el.textContent=text;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;document.getElementById("installBtn").hidden=false;});document.getElementById("installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;}};
document.getElementById("syncBtn").onclick=()=>{save();toast("تمت المزامنة المحلية");};
window.addEventListener("online",()=>{document.getElementById("syncText").textContent="متصل • مزامنة جاهزة";});
window.addEventListener("offline",()=>{document.getElementById("syncText").textContent="غير متصل • حفظ محلي";});
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
