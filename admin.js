import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth,onAuthStateChanged,signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore,collection,query,orderBy,onSnapshot,addDoc,doc,updateDoc,serverTimestamp,limit,setDoc,getDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const cfg=window.ATCN_FIREBASE_CONFIG||{};
const errorBox=document.getElementById("admin-error"),content=document.getElementById("admin-content");
const showError=msg=>{errorBox.hidden=false;errorBox.textContent=msg;};
if(!cfg.apiKey||!cfg.projectId||!cfg.appId){showError("Firebase is not configured. The admin console cannot start.");}
else{
 let app,auth,db;
 try{app=initializeApp(cfg);auth=getAuth(app);db=initializeFirestore(app,{experimentalForceLongPolling:true},"default");}
 catch(e){showError("Could not initialise Firebase: "+(e.code||e.message));}
 if(auth){
  onAuthStateChanged(auth,async user=>{
   if(!user){location.href="login.html?next=admin.html";return;}
   try{
    const token=await user.getIdTokenResult(true);
    if(token.claims.admin!==true){showError("ACCESS DENIED — this account does not have the server-issued ATCN administrator claim. Sign in with the authorised administrator account.");await signOut(auth);return;}
    document.getElementById("admin-identity").textContent=(user.displayName||"ATCN Administrator")+" · "+(user.email||"");
    content.hidden=false;
    startLiveData(db,user.uid);
   }catch(e){showError("Administrator verification failed: "+(e.code||e.message));}
  });
  document.getElementById("admin-signout").addEventListener("click",async()=>{await signOut(auth);location.href="login.html";});
 }
}
async function startLiveData(db,adminUid){
 const members=[],requests=[],events=[];
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const date=v=>{const d=v?.toDate?v.toDate():v?new Date(v):null;return d&&!isNaN(d)?d.toLocaleDateString():"—";};
 const updateMetrics=()=>{
  document.getElementById("metric-members").textContent=members.length;
  const cutoff=Date.now()-30*86400000;
  document.getElementById("metric-new").textContent=members.filter(m=>{const d=m.createdAt?.toDate?.()?.getTime();return d&&d>=cutoff;}).length;
  document.getElementById("metric-pending").textContent=requests.filter(r=>r.status==="pending").length;
  document.getElementById("metric-events").textContent=events.filter(e=>e.status==="scheduled").length;
  renderChart(members);
  renderMembers(members);
  renderRequests(requests);
  renderEvents(events);
 };
 onSnapshot(query(collection(db,"members")),snap=>{members.splice(0,members.length,...snap.docs.map(d=>({id:d.id,...d.data()})));updateMetrics();},e=>showError("Member analytics unavailable: "+(e.code||e.message)));
 onSnapshot(query(collection(db,"convoyRequests")),snap=>{requests.splice(0,requests.length,...snap.docs.map(d=>({id:d.id,...d.data()})));updateMetrics();},e=>showError("Convoy requests unavailable: "+(e.code||e.message)));
 onSnapshot(query(collection(db,"convoys")),snap=>{events.splice(0,events.length,...snap.docs.map(d=>({id:d.id,...d.data()})));updateMetrics();},e=>{if(e.code!=="permission-denied")console.warn(e);});
 onSnapshot(collection(db,"hostAgents"),snap=>{
  const status=document.getElementById("host-agent-status");
  const detail=document.getElementById("host-agent-detail");
  const latest=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.lastSeenAt?.toMillis?.()||0)-(a.lastSeenAt?.toMillis?.()||0))[0];
  const seen=latest?.lastSeenAt?.toDate?.();
  const online=!!latest && latest.status==="online" && !!seen && (Date.now()-seen.getTime())<90000;
  status.textContent=online?"HOST AGENT ONLINE":"HOST AGENT OFFLINE";
  status.classList.toggle("success",online);
  status.classList.toggle("warning",!online);
  if(online) detail.textContent="Connected to "+(latest.hostname||"host PC")+" · agent v"+(latest.agentVersion||"unknown")+" · heartbeat "+seen.toLocaleTimeString()+". ATS live player counts still require a separate server-query bridge.";
  else detail.textContent=latest&&seen?"Last heartbeat from "+(latest.hostname||"host PC")+" at "+seen.toLocaleString()+". Agent is stale or offline. Live player counts still require a separate ATS server-query bridge.":"No host-agent heartbeat has been received. Live player counts still require a separate ATS server-query bridge.";
 },e=>{const status=document.getElementById("host-agent-status");status.textContent="HOST STATUS UNAVAILABLE";status.classList.add("warning");document.getElementById("host-agent-detail").textContent="Could not read host-agent status: "+(e.code||e.message);});

 const linksForm=document.getElementById("public-links-form");
 if(linksForm){
  const linksRef=doc(db,"siteSettings","publicLinks");
  try{const existing=await getDoc(linksRef);if(existing.exists()){const saved=existing.data();for(const [key,value] of Object.entries(saved)){const field=linksForm.elements.namedItem(key);if(field&&typeof value==="string")field.value=value;}}}
  catch(e){document.getElementById("public-links-status").textContent="Could not load saved links: "+(e.code||e.message);}
  linksForm.addEventListener("submit",async ev=>{
   ev.preventDefault();const status=document.getElementById("public-links-status"),button=linksForm.querySelector('button[type="submit"]'),fields=["discordInvite","donationUrl","rulesUrl","supportUrl","youtubeUrl","otherUrl"],values={};
   for(const key of fields){const value=String(linksForm.elements.namedItem(key)?.value||"").trim();if(value){try{const u=new URL(value);if(u.protocol!=="https:")throw new Error();}catch{status.textContent="Invalid "+key+" URL. Use a complete HTTPS link.";return;}}values[key]=value;}
   button.disabled=true;status.textContent="Saving community links…";
   try{await setDoc(linksRef,{...values,updatedAt:serverTimestamp(),updatedBy:adminUid});status.textContent="Community links saved to ATCN settings.";}
   catch(e){status.textContent="Could not save links: "+(e.code||e.message);}finally{button.disabled=false;}
  });
 }
 const queueOperation=async(type,inputId,statusId)=>{
  const field=document.getElementById(inputId);
  const status=document.getElementById(statusId);
  const payload=field.value.trim();
  if(!payload){status.textContent="Enter a message or command first.";return;}
  if(type==="serverConsole" && /[\\r\\n]/.test(payload)){status.textContent="Enter one command per request.";return;}
  const button=document.getElementById(({gameChat:"queue-game-chat",serverConsole:"queue-server-command",discordAnnouncement:"queue-discord-message"})[type]);
  button.disabled=true;status.textContent="Submitting to restricted admin queue…";
  try{
   await addDoc(collection(db,"opsCommands"),{type,payload,status:"queued",createdAt:serverTimestamp(),createdBy:adminUid});
   field.value="";
   status.textContent="Saved. NOT EXECUTED — the private host agent is not connected.";
  }catch(e){status.textContent="Could not queue request: "+(e.code||e.message);}
  finally{button.disabled=false;}
 };
 document.getElementById("queue-game-chat").addEventListener("click",()=>queueOperation("gameChat","game-chat-message","game-chat-status"));
 document.getElementById("queue-server-command").addEventListener("click",()=>queueOperation("serverConsole","server-console-command","server-console-status"));
 document.getElementById("queue-discord-message").addEventListener("click",()=>queueOperation("discordAnnouncement","discord-message","discord-status"));
 onSnapshot(query(collection(db,"opsCommands"),orderBy("createdAt","desc"),limit(12)),snap=>{
  const root=document.getElementById("ops-queue-list");root.replaceChildren();
  if(!snap.size){root.innerHTML='<p class="subtle">No operations requests have been queued.</p>';return;}
  snap.docs.forEach(d=>{
   const v=d.data(),item=document.createElement("article");item.className="admin-item";
   const label=({gameChat:"IN-GAME CHAT",serverConsole:"SERVER CONSOLE",discordAnnouncement:"DISCORD ANNOUNCEMENT"})[v.type]||"OPERATION";
   item.innerHTML='<h4>'+safe(label)+' · '+safe(String(v.status||"queued").toUpperCase())+'</h4><p>'+safe(v.payload)+'</p><p class="subtle">'+safe(date(v.createdAt))+'</p>';
   root.append(item);
  });
 },e=>{document.getElementById("ops-queue-list").textContent="Operations queue unavailable: "+(e.code||e.message);});

 const search=document.getElementById("member-search");search.addEventListener("input",()=>renderMembers(members));
 document.getElementById("admin-event-form").addEventListener("submit",async ev=>{
  ev.preventDefault();const form=ev.currentTarget,button=form.querySelector('button[type="submit"]'),status=document.getElementById("event-form-status");
  const data=Object.fromEntries(new FormData(form));data.capacity=Number(data.capacity);data.createdAt=serverTimestamp();data.createdBy=adminUid;
  button.disabled=true;button.textContent="SAVING…";
  try{await addDoc(collection(db,"convoys"),data);form.reset();status.textContent="Convoy schedule saved."; }
  catch(e){status.textContent="Could not save event: "+(e.code||e.message);}
  finally{button.disabled=false;button.textContent="SAVE CONVOY EVENT ↗";}
 });
 function renderMembers(rows){
  const q=search.value.trim().toLowerCase(),filtered=rows.filter(m=>[m.displayName,m.email,m.callsign].some(x=>String(x||"").toLowerCase().includes(q)));
  const body=document.getElementById("member-rows");body.replaceChildren();
  if(!filtered.length){body.innerHTML='<tr><td colspan="5">No member profiles match this search.</td></tr>';return;}
  filtered.sort((a,b)=>String(a.displayName||"").localeCompare(String(b.displayName||""))).forEach(m=>{const tr=document.createElement("tr");tr.innerHTML='<td class="driver-cell">'+safe(m.displayName||"ATCN Driver")+'</td><td>'+safe(m.email||"—")+'</td><td>'+safe(m.callsign||"—")+'</td><td>'+date(m.createdAt)+'</td><td>'+date(m.lastSeenAt)+'</td>';body.append(tr);});
 }
 function renderChart(rows){
  const root=document.getElementById("registration-chart"),now=new Date(),months=[];
  for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({label:d.toLocaleDateString(undefined,{month:"short"}),year:d.getFullYear(),month:d.getMonth(),count:0});}
  rows.forEach(m=>{const d=m.createdAt?.toDate?.();if(!d)return;const item=months.find(x=>x.year===d.getFullYear()&&x.month===d.getMonth());if(item)item.count++;});
  const max=Math.max(1,...months.map(x=>x.count));root.replaceChildren();
  months.forEach(m=>{const col=document.createElement("div");col.className="bar-column";col.innerHTML='<b>'+m.count+'</b><div class="bar-track"><div class="bar-fill" style="height:'+Math.max(2,m.count/max*100)+'%"></div></div><small>'+m.label+'</small>';root.append(col);});
 }
 function renderRequests(rows){
  const root=document.getElementById("admin-request-list");root.replaceChildren();
  if(!rows.length){root.innerHTML='<p class="subtle">No convoy requests received yet.</p>';return;}
  rows.sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0)).forEach(r=>{
   const item=document.createElement("article");item.className="admin-item";
   item.innerHTML='<h4>'+safe(r.eventName)+'</h4><p>'+safe(r.startLocation)+' → '+safe(r.destination)+' · '+safe(r.proposedDate)+' · '+safe(r.startTime)+' UTC</p><p>By '+safe(r.requesterName)+' · '+safe(r.requesterEmail)+' · '+safe(r.expectedDrivers)+' drivers</p><p>'+safe(r.description)+'</p><span class="state-pill">'+safe(String(r.status||"pending").toUpperCase())+'</span>';
   const actions=document.createElement("div");actions.className="request-actions";
   [["APPROVE","approved",""],["PENDING","pending",""],["DECLINE","declined","reject"]].forEach(([label,status,cls])=>{const b=document.createElement("button");b.textContent=label;b.className=cls;b.addEventListener("click",async()=>{b.disabled=true;try{await updateDoc(doc(db,"convoyRequests",r.id),{status,reviewedAt:serverTimestamp()});}catch(e){b.disabled=false;alert("Update failed: "+(e.code||e.message));}});actions.append(b);});
   item.append(actions);root.append(item);
  });
 }
 function renderEvents(rows){
  const root=document.getElementById("admin-event-list");root.replaceChildren();
  if(!rows.length){root.innerHTML='<p class="subtle">No convoy events scheduled.</p>';return;}
  rows.sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))).forEach(e=>{const item=document.createElement("article");item.className="admin-item";item.innerHTML='<h4>'+safe(e.title)+'</h4><p>'+safe(e.startLocation)+' → '+safe(e.destination)+'</p><p>'+safe(e.date)+' · '+safe(e.time)+' UTC · '+safe(e.capacity)+' drivers · '+safe(e.status)+'</p><p>'+safe(e.description||"")+'</p>';root.append(item);});
 }
}
