"use strict";

const $ = id => document.getElementById(id);
const hero = $("hero");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
function playEntrance() {
  hero.classList.remove("is-animating");
  if (motion.matches) return;
  // Force style recalculation for an explicitly requested replay.
  void hero.offsetWidth;
  hero.classList.add("is-animating");
}
$("replay").addEventListener("click", playEntrance);
// Start as soon as the vector truck is loaded, so the entire entrance is visible.
const truckImage = hero.querySelector(".truck-art");
const preload = new Image();
let entranceStarted = false;
const startOnce = () => { if (!entranceStarted) { entranceStarted = true; playEntrance(); } };
preload.onload = startOnce;
preload.onerror = () => hero.classList.remove("is-animating");
preload.src = truckImage.getAttribute("src");
if (preload.complete && preload.naturalWidth) startOnce();

const fixture = [
 ["베어링 어셈블리","BRG-001",4,"대기"],["유압 밸브","HYD-024",2,"승인"],["드라이브 벨트","DRV-031",10,"검토"],["모터 하우징","MTR-017",1,"완료"],["공압 실린더","PNE-008",3,"완료"],
 ["O-Ring 세트","ORG-013",8,"대기"],["압력 센서","PRS-012",2,"검토"],["서보 모터","SVM-006",1,"승인"],["가이드 레일","GDR-005",4,"대기"],["리미트 스위치","LMT-009",5,"완료"],
 ["진공 호스","VAC-010",2,"승인"],["필터 카트리지","FLT-013",6,"검토"],["솔레노이드 밸브","SOL-034",2,"대기"],["전원 모듈","PWR-021",1,"완료"],["커넥터 세트","CON-002",10,"완료"]
];
function dateOffset(days) {
  const d = new Date(); d.setDate(d.getDate()-days);
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join(".");
}
let items = fixture.map(([name,code,qty,status],i)=>({id:i+1,name,code,qty,status,person:"담당 "+String.fromCharCode(65+i%5),date:dateOffset(i+1)}));
let page=1, view="request";
const pageSize=5;
const stateCss={"대기":"wait","승인":"approved","검토":"review","완료":"done"};
const titles={request:"부품 요청 목록",history:"요청 내역",delivery:"배송 조회 (승인·완료 예시)",inventory:"부품 관리 (품목 예시)"};
const svg = (name) => {
 const s=document.createElementNS("http://www.w3.org/2000/svg","svg");
 const u=document.createElementNS("http://www.w3.org/2000/svg","use");
 u.setAttribute("href","#i-"+name); s.append(u); return s;
};
const cell = (value) => {const td=document.createElement("td");td.textContent=value;return td;};
function selected() {
  let rows=items.slice();
  const q=$("search").value.trim().toLowerCase(), status=$("status").value, period=Number($("period").value);
  if(view==="delivery") rows=rows.filter(i=>["승인","완료"].includes(i.status));
  if(view==="inventory") rows=rows.filter((x,i,a)=>a.findIndex(y=>y.code===x.code)===i);
  if(q)rows=rows.filter(i=>(i.name+" "+i.code).toLowerCase().includes(q));
  if(status)rows=rows.filter(i=>i.status===status);
  if(period)rows=rows.filter(i=>i.date>=dateOffset(period));
  return rows;
}
function showDetail(item){
  const dl=$("detail-content");dl.replaceChildren();
  for(const [name,value] of [["번호",String(item.id).padStart(3,"0")],["부품명",item.name],["품번",item.code],["요청자",item.person],["요청일",item.date],["수량",item.qty],["상태",item.status]]){
    const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=name;dd.textContent=value;dl.append(dt,dd);
  }
  $("detail-dialog").showModal();
}
function render(){
 const all=selected(), max=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(max,Math.max(1,page));
 const start=(page-1)*pageSize, visible=all.slice(start,start+pageSize);
 const tbody=$("rows");tbody.replaceChildren();
 visible.forEach(i=>{
   const tr=document.createElement("tr");
   [String(i.id).padStart(3,"0"),i.name,i.code,i.person,i.date,i.qty].forEach(v=>tr.append(cell(v)));
   const td=document.createElement("td"), badge=document.createElement("span"); badge.className="status status-"+stateCss[i.status];badge.textContent=i.status;td.append(badge);tr.append(td);
   const detail=document.createElement("td"),btn=document.createElement("button");btn.className="detail-btn";btn.type="button";btn.setAttribute("aria-label",i.name+" 상세보기");btn.append(svg("arrow"));btn.addEventListener("click",()=>showDetail(i));detail.append(btn);tr.append(detail);tbody.append(tr);
 });
 if(!visible.length){const tr=document.createElement("tr"),td=cell("조건에 맞는 부품 요청이 없습니다.");td.colSpan=8;td.className="empty";tr.append(td);tbody.append(tr);}
 $("count").textContent=all.length ? "총 "+all.length.toLocaleString("ko-KR")+"건 중 "+(start+1)+"–"+(start+visible.length)+"건 표시 중":"총 0건";
 const pager=$("pagination");pager.replaceChildren();
 const button=(label,target,icon,disabled=false)=>{
   const b=document.createElement("button");b.type="button";b.className="page"+(icon?" arrow":"")+(target===page&&!icon?" current":"");b.disabled=disabled;b.setAttribute("aria-label",label);
   if(icon)b.append(svg(icon));else{b.textContent=target;if(target===page)b.setAttribute("aria-current","page");}
   b.addEventListener("click",()=>{page=target;render();});pager.append(b);
 };
 button("이전 페이지",page-1,"left",page===1);
 for(let n=Math.max(1,Math.min(page-2,max-4));n<=Math.min(max,Math.max(5,page+2));n++)button(n+" 페이지",n);
 button("다음 페이지",page+1,"right",page===max);
}
for(const id of ["search","status","period"]){$(id).addEventListener(id==="search"?"input":"change",()=>{page=1;render()});}
document.querySelectorAll("[data-view]").forEach(btn=>btn.addEventListener("click",()=>{
  view=btn.dataset.view;page=1;$("list-title").textContent=titles[view];$("status").value="";$("period").value="";$("search").value="";
  document.querySelectorAll("[data-view]").forEach(b=>{let active=b===btn;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
  render();
}));
$("open-request").addEventListener("click",()=>$("request-dialog").showModal());
document.querySelectorAll(".close-dialog").forEach(btn=>btn.addEventListener("click",()=>btn.closest("dialog").close()));
$("request-form").addEventListener("submit",e=>{
  e.preventDefault();if(!e.currentTarget.reportValidity())return;
  const d=new FormData(e.currentTarget);
  const name=String(d.get("name")).trim(),code=String(d.get("code")).trim(),person=String(d.get("person")).trim(),qty=Number(d.get("qty"));
  if(!name||!code||!person||!Number.isInteger(qty)||qty<1||qty>9999)return;
  items.unshift({id:Math.max(...items.map(x=>x.id))+1,name,code,person,qty,date:dateOffset(0),status:"대기"});
  $("request-dialog").close();e.currentTarget.reset();document.querySelector('[data-view="request"]').click();
});
render();
