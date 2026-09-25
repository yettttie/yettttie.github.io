"use strict";
(() => {
 const $ = (s) => document.querySelector(s);
 const $$ = (s) => [...document.querySelectorAll(s)];
 const reduced = matchMedia("(prefers-reduced-motion: reduce)");
 let paused = false;
 const face = $("#giant-face"), mouth = $("#mouth-toggle");
 function setMouth(open) {
   face.classList.toggle("mouth-open", open);
   mouth.setAttribute("aria-expanded", String(open));
   mouth.setAttribute("aria-label", open ? "예티 입 닫기" : "예티 입 열기");

 }
 document.addEventListener("yeti-mouth-request", e => setMouth(Boolean(e.detail.open)));
 mouth.addEventListener("click", () => setMouth(mouth.getAttribute("aria-expanded") !== "true"));
 document.addEventListener("keydown", e => { if (e.key === "Escape" && mouth.getAttribute("aria-expanded")==="true") { setMouth(false); mouth.focus(); } });
 $(".face-hero").addEventListener("pointermove", e => {
   if (reduced.matches || paused) return;
   const r = face.getBoundingClientRect();
   face.style.setProperty("--eye-x", Math.max(-13,Math.min(13,(e.clientX-r.left-r.width/2)*.035))+"px");
   face.style.setProperty("--eye-y", Math.max(-9,Math.min(9,(e.clientY-r.top-r.height/2)*.03))+"px");
 });
 $(".face-hero").addEventListener("pointerleave", () => {face.style.setProperty("--eye-x","0px");face.style.setProperty("--eye-y","0px");});
 $("#motion-toggle").addEventListener("click", () => {
   paused = !paused; document.documentElement.classList.toggle("motion-paused",paused);
   $("#motion-toggle").setAttribute("aria-pressed",String(paused));
   $("#motion-toggle").setAttribute("aria-label",paused ? "애니메이션 재생" : "애니메이션 일시 정지");
   $("#motion-toggle").textContent=paused ? "▷" : "Ⅱ";
   document.dispatchEvent(new CustomEvent("site-motion-change",{detail:{paused}}));
 });
 const observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {if(entry.isIntersecting){$$(".nav-key").forEach(a=>{const active=a.hash==="#"+entry.target.id;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});}});
 },{rootMargin:"-15% 0px -60% 0px",threshold:0});
 $$("main>section").forEach(s=>observer.observe(s));
 const projectData = {
   bot: {file:"yettttie-bot.ts",category:"CHAT AUTOMATION",title:"예티 봇",description:"메이플스토리 정보와 다양한 놀거리를 알려주는 예티 봇. Mola 프레임워크로 카카오톡과 통신하고, TypeScript와 Rust로 동작합니다.",field:"자동응답 · 채팅",tech:"TypeScript · Rust",href:"/commands/",action:"사용설명서 열기",index:"YB"},
   site: {file:"commands.md",category:"COMMAND GUIDE",title:"사용설명서",description:"예티봇의 공개 명령어와 별칭, 입력 방법을 찾아보세요. 캐릭터 등록부터 계산기와 미니게임까지 안내합니다.",field:"명령어 · 사용 예시",tech:"VitePress · Teek",href:"/commands/commands/",action:"전체 명령어 보기",index:"YT"},
   union: {file:"unionsolver/index.html",category:"MAPLE TOOL",title:"유니온 배치기",description:"공격대원 블록을 유니온 전투지도에 자동으로 배치합니다. 캐릭터를 불러오거나 대원 수를 직접 입력할 수 있어요.",field:"유니온 · 자동 배치",tech:"자동 배치 · 캐릭터 불러오기",detailLabel:"기능",href:"/unionsolver/",action:"유니온 배치기 열기",index:"UN",preview:".union-art"},
   midnight: {file:"midnightchaser/index.html",category:"MAPLE TOOL",title:"미드나잇 체이서",description:"방마다 가구 위치를 기록하며 미드나잇 체이서를 진행하세요. 기록은 자동으로 저장되고, 잘못 고른 가구는 되돌릴 수 있어요.",field:"미드나잇 체이서 · 기록",tech:"가구 기록 · 자동 저장 · 되돌리기",detailLabel:"기능",href:"/midnightchaser/",action:"미드나잇 체이서 열기",index:"MC",preview:".midnight-art"},
   scheduler: {file:"maple-scheduler",category:"MAPLE PLANNER",title:"스케줄러",description:"메이플스토리에서 챙길 할일을 한곳에 모아 확인하세요. 오늘 해야 할 일을 정리하고 완료한 항목을 체크할 수 있어요.",field:"할일 · 일정 관리",tech:"할일 모음 · 체크리스트",detailLabel:"기능",href:"https://yettttie.github.io/todo/#daily",action:"스케줄러 열기",index:"TO",preview:".scheduler-art"},
   guild: {file:"guild-inspecter/index.html",category:"GUILD TOOL",title:"길드 관리",description:"‘너의 길드는’에서 길드원 정보를 한 번에 조회하세요. 길드원 조회 결과를 모아 확인할 수 있어요.",field:"길드 · 길드원 조회",tech:"길드원 전체 조회",detailLabel:"기능",href:"/guild-inspecter/",action:"길드 관리 열기",index:"GD",preview:"guild"}
 };
 const fields=["file","category","title","description","field","tech"];
 // Reuse the tool illustrations without changing the tool cards below.
 const toolArt = new Map(Object.entries(projectData).filter(([,data])=>data.preview).map(([key,data])=>[
   key, data.preview==="guild" ? $("#guild-project-art").content.firstElementChild : $(data.preview)
 ]));
 $$("[data-project]").forEach(button=>button.addEventListener("click",()=>{
   const key=button.dataset.project,data=projectData[key];
   if(!data)return;
   $$("[data-project]").forEach(b=>{b.classList.toggle("selected",b===button);b.setAttribute("aria-pressed",String(b===button));});
   fields.forEach(f=>$("#project-"+f).textContent=data[f]);
   $("#project-detail-label").textContent=data.detailLabel||"기술";
   const link=$("#project-link");link.href=data.href;link.target="_self";
   link.textContent=data.action+" ↗";
   $(".bot-demo").hidden=key!=="bot";
   $(".site-demo").hidden=key!=="site";
   const preview=$(".tool-project-demo");
   preview.hidden=!data.preview;
   if(data.preview){
     preview.href=data.href;
     preview.setAttribute("aria-label",data.action);
     preview.querySelector(".tool-project-file").textContent=data.file;
     preview.querySelector(".tool-project-art").replaceChildren(toolArt.get(key).cloneNode(true));
   }
   $(".art-index").textContent=data.index;
   if(!reduced.matches&&!paused)$("#project-art").animate([{opacity:.4,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],{duration:350,easing:"cubic-bezier(.22,1,.36,1)"});
 }));
 // The status text follows Yettttie-Mola/src/chatbot/services/status.ts.
 // These are fixed demo readings, not telemetry from the running bot.
 const statusExample = [
   "[예티 상태]",
   "⚙️ CPU: 지금은 한가해요 😴 (12.4%)",
   "🌡️ 온도: 적당해요 😊 (42.0°C)",
   "🧠 메모리: 생각이 많아요 💭 (54%)",
   "⏰ 업타임: 적당히 활동 중 🚶 (8시간 24분)"
 ].join("\n");
 // Same URL returned by Yettttie-Mola/src/chatbot/services/help.ts.
 const helpUrl = "https://yettttie.github.io";
 $$("[data-command]").forEach(b=>b.addEventListener("click",()=>{
   const command = b.dataset.command;
   const reply = {
     yeti: statusExample,
     time: "지금은 "+new Intl.DateTimeFormat("ko-KR",{timeZone:"Asia/Seoul",hour:"2-digit",minute:"2-digit"}).format(new Date())+" (한국 시간)이에요.",
     help: helpUrl
   };
   const feed=$("#chat-feed");
   for(const [text,side] of [[b.textContent,"mine"],[reply[command],"theirs"]]){
     const p=document.createElement("p");p.className="chat "+side;
     if(side==="theirs" && command==="help"){
       const link=document.createElement("a");
       link.href=helpUrl;link.textContent=text;link.target="_blank";link.rel="noopener noreferrer";
       p.append(link);
     }else{
       p.textContent=text;
     }
     if(side==="theirs" && command==="yeti"){
       const label=document.createElement("small");
       label.className="chat-response-label";label.textContent="상태 수치는 예시입니다.";
       p.append(label);
     }
     feed.append(p);
   }
   while(feed.children.length>7)feed.firstElementChild.remove();
   feed.scrollTop=feed.scrollHeight;
 }));
 document.addEventListener("visibilitychange",()=>document.documentElement.classList.toggle("page-away",document.hidden));
 setTimeout(()=>$(".intro")?.remove(),2000);
})();
// Pointer light on the two glass surfaces; no continuous animation loop.
document.querySelectorAll('.topbar, .mouth-menu a').forEach(surface => {
  surface.addEventListener('pointermove', event => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-paused')) return;
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty('--glass-x', ((event.clientX-rect.left)/rect.width*100)+'%');
    surface.style.setProperty('--glass-y', ((event.clientY-rect.top)/rect.height*100)+'%');
  });
  surface.addEventListener('pointerleave', () => {
    surface.style.removeProperty('--glass-x');
    surface.style.removeProperty('--glass-y');
  });
});
