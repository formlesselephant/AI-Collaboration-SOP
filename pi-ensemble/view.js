// 给用户看的显示：/ensemble 的内容和页脚。只排版，不改状态，也不进模型上下文。浮窗在 panel.js。
import {visibleWidth as wide,wrapTextWithAnsi as wrap} from '@earendil-works/pi-tui';
const parts=new Intl.Segmenter(undefined,{granularity:'grapheme'});
const flat=s=>String(s??'').replace(/[\x00-\x1f\x7f]+/g,' ').trim();
const fit=(s,n)=>{s=flat(s);if(wide(s)<=n)return s;let out='',w=0;for(const{segment:c}of parts.segment(s)){const k=wide(c);if(w+k>n-1)break;out+=c;w+=k;}return n>0?out+'…':'';};
const pad=(s,n)=>s+' '.repeat(Math.max(0,n-wide(s)));
const span=ms=>{const s=Math.max(0,Math.round(ms/1000));return s<60?`${s}s`:s<3600?`${Math.floor(s/60)}m`:`${Math.floor(s/3600)}h${Math.floor(s%3600/60)}m`;};
const money=n=>n<0.01?'$'+n.toFixed(5):'$'+n.toFixed(3);
const byUser=t=>t.status==='running'&&t.doing==='waiting for the user',asks=t=>t.status==='running'&&(t.request||t.question||byUser(t));
const open=t=>t.alerts.filter(a=>typeof a==='string'||!a.resolved).length;
function sort(tasks){ // 每个任务只算在一组，有告警的归到需要注意
  const bad=t=>['failed','interrupted'].includes(t.status)||open(t)>0,pick=f=>tasks.filter(f),calm=f=>pick(t=>!bad(t)&&f(t)),end=s=>pick(t=>s==='stopped'?t.status==='stopped':t.status==='delivered'&&t.review===s);
  return{attention:pick(bad),waiting:calm(asks),running:calm(t=>t.status==='running'&&!asks(t)),review:calm(t=>t.status==='delivered'&&!t.review),queued:calm(t=>t.status==='queued'),accepted:end('accepted'),rejected:end('rejected'),stopped:end('stopped')};
}
// 命令去掉重复的开头：bash、进项目目录、项目的完整路径
const tidy=(s,root)=>{s=flat(s).replace(/^bash /,'');if(root){s=s.replaceAll(root+'/','');for(const q of ['',"'",'"']){const p=`cd ${q}${root}${q}`;if(s.startsWith(p)&&/^\s*(&&|;|$|\s(?![|&]))/.test(s.slice(p.length)))s=s.slice(p.length).replace(/^\s*(&&|;)?\s*/,'');}}return s;};
const tally=g=>[[g.attention,g.attention.length===1?'needs attention':'need attention'],[g.waiting,'waiting for a decision'],[g.running,'running'],[g.review,'to review'],[g.queued,'queued']].filter(([l])=>l.length).map(([l,s])=>`${l.length} ${s}`);
export const footer=tasks=>{const n=tally(sort(tasks));return n.length?'ensemble • '+n.join(', ').replace(' for a decision',''):undefined;};
const plain=(_c,s)=>s;
const RANK=['attention','waiting','running','review','queued'];
const time=(t,at)=>t.startedAt?span((t.status==='running'?at:Date.parse(t.endedAt??t.halt?.at??t.lastAt??t.startedAt))-Date.parse(t.startedAt)):'';
// 状态列：黄色只给要用户处理的，红色只给失败和告警
function word(t){
  if(t.status==='failed')return['failed','error'];if(byUser(t))return['needs you','warning'];if(t.status==='interrupted')return['interrupted','muted'];
  if(t.request||t.question)return['asks leader','muted'];if(t.status==='running')return['running','accent'];
  return t.status==='delivered'?t.review?[t.review,'dim']:['to review','success']:[t.status,'dim'];
}
const act=(t,d)=>byUser(t)?'see the open dialog':t.request?`${t.request.kinds.join(', ')}: ${flat(t.request.flagged)}`:t.question?`asks: ${flat(t.question.text)}`:t.status==='running'?tidy(t.doing,d.root):t.status==='interrupted'?'can continue':t.status==='queued'?t.waiting??'':t.status==='delivered'?t.review?'':`delivered ${span(d.at-Date.parse(t.endedAt))} ago`:t.status==='stopped'?t.halt?.why??'':'';
// 列表里现在有哪些任务，按要不要处理排序
export const order=d=>{const g=sort(d.tasks);return[...RANK.flatMap(k=>g[k]),...(d.all?[...g.accepted,...g.rejected,...g.stopped]:[])].map(t=>t.id);};
export const headline=d=>{const g=sort(d.tasks),n=RANK.reduce((s,k)=>s+g[k].length,0),done=d.tasks.length-n;return[n&&`${n} active`,done&&`${done} finished`].filter(Boolean).join(' · ')||'no tasks yet';};
// 项目总费用：各任主会话加上全部子任务；上限只管子任务
const sum=l=>({cost:l.reduce((n,x)=>n+(x.cost??0),0),free:l.some(x=>x.unpriced)}),say=({cost,free})=>cost||!free?money(cost)+(free?' plus unknown prices':''):'price unknown';
export const bill=d=>{const lead=Object.values(d.leaders??{}).filter(x=>x.cost||x.unpriced);return[`Project total ${say(sum([...lead,...d.tasks]))}`,`Lead ${say(sum(lead))}${lead.length>1?` over ${lead.length} sessions`:''}`,`subtasks ${say(sum(d.tasks))}${d.limit?`, limit ${money(d.limit)}`:''}`].join(' · ');};
// 一张对齐的表。d={tasks,at,root,parallel,limit,all}；返回每一行和它属于哪个任务
export function board(d,W,paint=plain,pick){
  const g=sort(d.tasks),out=[],add=(text,id)=>out.push({text,id});const costs=()=>wrap(bill(d),W-2).forEach(x=>add('  '+paint('muted',x)));if(!d.tasks.length){add(paint('dim','No tasks yet'));if(d.leaders){add('');costs();}return out;}
  const ids=order(d),done=[...g.accepted,...g.rejected,...g.stopped],names=[...new Set(d.tasks.map(t=>t.model))],slim=W<70,title=slim?Math.max(6,W-(W<44?20:27)):Math.min(34,Math.floor((W-30)*0.42)),left=slim?2:W-title-31;
  const cells=(id,name,state,when,now)=>`${id}${name}${state}${slim&&W<44?'':when}${slim?'':'   '+now}`;
  const row=t=>{
    const on=t.id===pick,past=done.includes(t),[state,c]=word(t),c1=past?'dim':'text',now=act(t,d),ask=t.request||t.question;
    add((on?paint('accent','› '):'  ')+cells(paint(c1,pad(t.id,6)),paint(c1,pad(fit(t.title,title-2),title)),paint(c,pad(state,12)),paint(past?'dim':'muted',time(t,d.at).padStart(6)),paint(ask?'muted':'dim',fit(now+(names.length>1?` · ${t.model}`:''),left))),t.id);
    const under=(s,c)=>wrap(flat(s),Math.max(10,W-8)).forEach(x=>add('        '+paint(c,x),t.id)); // 告警和失败原因不截短
    if(slim&&(ask||byUser(t)))add('        '+paint('muted',fit(now,W-8)),t.id);if(t.error)under(t.error,'error');for(const a of t.alerts)if(typeof a==='string'||!a.resolved)under('alert: '+(a.text??a),'error');
  };
  if(ids.length)add('  '+paint('dim',cells(pad('ID',6),pad('Task',title),pad('Status',12),'Time'.padStart(6),'Now').trimEnd()));
  for(const id of ids){const t=d.tasks.find(x=>x.id===id);if(t===done[0]&&out.length>1)add('');row(t);}
  if(done.length&&!d.all){if(out.length)add('');add('  '+paint('dim',fit(`${done.length} finished: `+['accepted','rejected','stopped'].map(k=>g[k].length&&`${g[k].length} ${k}`).filter(Boolean).join(', '),W-2)));}
  add('');costs();wrap([names.length===1&&names[0],`up to ${d.parallel} at a time`].filter(Boolean).join(' · '),W-2).forEach(x=>add('  '+paint('dim',x)));
  return out;
}
// 原文里的 Markdown 记号换成看得懂的样子，只管标题、列表和加粗
const prose=(s,W,paint)=>String(s??'').replace(/\r/g,'').split('\n').flatMap(x=>{
  x=x.replace(/[\x00-\x08\x0b-\x1f\x7f]/g,' ').replaceAll('\t','  ');const h=x.match(/^#{1,6}\s+(.*)/),b=x.match(/^(\s*)(?:[-*+]|(\d+[.)]))\s+(.*)/);
  const bare=v=>v.replace(/\*\*(.+?)\*\*/g,'$1');if(h)return wrap(bare(h[1]),W).map(v=>paint('bold',v));
  if(!b)return wrap(bare(x),W).map(v=>paint('muted',v));const head=b[1].slice(0,8)+(b[2]??'•')+' ',n=wide(head);return wrap(bare(b[3]),Math.max(8,W-n)).map((v,i)=>paint('muted',(i?' '.repeat(n):head)+v));
});
export const state=(t,at)=>[t.status==='delivered'?t.review??'to review':t.status==='interrupted'?'interrupted, can continue':byUser(t)?'needs you':asks(t)?'asks leader':t.status,time(t,at)].filter(Boolean).join(' · ');
export function one(d,W,paint=plain){
  const t=d.tasks[0],out=[],add=(k,v,c='muted')=>{if(!v)return;const text=String(v).split('\n').flatMap(x=>wrap(x.replace(/[\x00-\x08\x0b-\x1f\x7f]/g,' ').replaceAll('\t','  '),W-12));text.forEach((x,i)=>out.push(paint('dim',pad(i?'':k,12))+paint(c,x)));};
  const block=(k,v)=>{if(!v)return;out.push('',paint('accent',k),...prose(v,W,paint));};
  add('Note',t.note);
  if(t.status==='running'&&!asks(t)){add('Now',tidy(t.doing,d.root),'text');const s=d.at-Date.parse(t.lastAt);add('Active',s<5000?'just now':`${span(s)} ago`);}
  if(byUser(t))add('Now','waiting for you, see the open dialog','warning');if(t.status==='queued')add('Waiting',t.waiting);
  for(const a of t.alerts)if(typeof a==='string'||!a.resolved)add('Alert',a.text??a,'error');add('Error',t.error,'error');
  if(t.request)add('To decide',`${t.request.kinds.join(', ')}: ${t.request.flagged}${t.request.what===t.request.flagged?'':`\nFull command:\n${t.request.what}`}`,'text');if(t.question)add('Question',t.question.text,'text');
  if(t.halt)add(t.status==='interrupted'?'Interrupted':'Stopped',`by ${{leader:'the leader session',user:'you',program:'Ensemble'}[t.halt.by]}${t.halt.why?`: ${t.halt.why}`:', no reason given'}`);
  add('Model',`${t.model}${t.level?` • ${t.level}`:''} • ${t.unpriced?t.cost?`${money(t.cost)} plus an unknown price`:'price unknown':money(t.cost)}`);
  add('Changes',(t.writes??[]).join(', '));add('After',(t.after??[]).join(', '));for(const x of t.decided??[])add('Decided',x);add('Result',t.result&&tidy(t.result,d.root));block('Task',t.task);
  return out;
}
// 没有终端界面时的纯文字版
export const lines=(d,width)=>{const W=Math.max(30,width);if(!d.id)return[...wrap(`Ensemble · ${headline(d)}`,W),'',...board(d,W).map(x=>x.text.trimEnd())];const t=d.tasks[0],more=t.task.length-1500;return[...wrap(`${t.id} · ${flat(t.title)} · ${state(t,d.at)}`,W),'',...one({...d,tasks:[{...t,task:more>0?`${t.task.slice(0,1500)}… (${more} more characters)`:t.task}]},W)];};
export {fit,pad,wide,flat};
