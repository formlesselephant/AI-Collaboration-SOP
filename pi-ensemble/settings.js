// 浮窗的设置页：开关、并行数、模型、预算，次要的放在 More settings。每页给出能选的行，怎么画、怎么选在 panel.js。
// 一行：{key,label,value,extra,more,color}；能改的有 field:{value,save(字,选项)}，能按的有 go(窗口)。没有这两样的只是说明。
import {level,short,usd} from './budget.js';
const whole=v=>{const n=Number(v.trim());if(!/^\d+$/.test(v.trim())||!Number.isSafeInteger(n)||n<1)throw Error('Enter a whole number above 0');return n;};
export const amount=v=>{const s=v.trim().replace(/^\$\s*/,'');if(!s)return undefined;if(!/^(\d+(\.\d*)?|\.\d+)$/.test(s)||!(Number(s)>0)||!Number.isFinite(Number(s)))throw Error('Enter an amount above 0, or leave it empty for no limit');return Number(s);};
const minutes=v=>{const s=v.trim();if(!s)return undefined;if(!/^\d+(\.\d+)?$/.test(s)||!(Number(s)>0)||Number(s)>1e4)throw Error('Enter minutes above 0, or leave it empty');return Number(s);}; // 再大计时器会溢出，变成马上到时
export const budgetRow=(b,key,label,save,more)=>({key,label,value:b.limit?usd(b.limit):'no limit',extra:short(b),color:['muted','warning','error'][level(b)],more:`${more} Empty means no limit.`,field:{value:b.limit?String(b.limit):'',save:v=>save(amount(v))}});
const AT='You are told at 80%. At the limit, starting more asks you first; nothing running is stopped.';
export function settings(api,d){
  const[total,tasks]=d.budgets,running=d.tasks.filter(t=>t.status==='running').length;
  return{title:'Settings',right:d.on?'on':'off',rows:[
    {key:'ensemble',label:'Ensemble',value:!d.on?'off':d.boss?'on, led by another session':'on',color:d.on&&!d.boss?'success':'muted',
      more:!d.on?'Off in this project: no subtasks are opened. Press Enter to turn it on.':d.boss?`Process ${d.boss} is in charge of subtasks; here you can only view tasks. Press Enter to take over.`:'The leader may open subtasks in this project.',
      go:w=>{
        if(!d.on)return d.parallel>=1?w.run(()=>api.on()):w.edit('parallel',{on:true});
        if(d.boss)return w.ask({text:`Take over subtasks in this session? First make sure process ${d.boss} is closed, or the two will overwrite each other.`,yes:'take over',run:()=>api.take()});
        w.ask({text:`Turn off Ensemble in this project? ${running?`${running} running subtask${running>1?'s':''} will be stopped, with progress kept.`:'No subtask is running.'}`,yes:'turn off',run:()=>api.off()});
      }},
    {key:'parallel',label:'Run at once',value:d.parallel>=1?String(d.parallel):'not set',more:'How many subtasks may run at the same time. It applies right away; running ones are not stopped.',field:{value:d.parallel>=1?String(d.parallel):'',save:(v,x)=>x?.on?api.on(whole(v)):api.set({parallel:whole(v)})}},
    {key:'models',label:'Models',value:d.listed?`${d.listed} chosen`:'same as this session',more:'Which models and thinking levels subtasks may use, what each is good for, and a budget for each.',go:w=>w.push({p:'models'})},
    {},
    {label:'Budget',value:'limit',extra:'used',head:true},
    budgetRow(total,'total','Whole project',v=>api.set({totalUSD:v}),`The leader and all subtasks, over all sessions. ${AT}`),
    budgetRow(tasks,'tasks','All subtasks',v=>api.set({budgetUSD:v}),`Without the leader. ${AT}`),
    ...d.uncounted.length?[{text:`Not counted, Pi has no price: ${d.uncounted.join(', ')}`}]:[],
    {},
    {key:'more',label:'More settings',value:'',more:'Time limit, reminders, and what you allowed for good.',go:w=>w.push({p:'more'})},
  ]};
}
export function more(api,d){
  const s=d.settings,n=d.allow.length;
  return{title:'More settings',rows:[
    {key:'time',label:'Time limit per subtask',value:s.timeoutMinutes>0?`${s.timeoutMinutes} min`:'none',more:'A subtask that runs longer is stopped, with its progress kept. It applies to subtasks started from now on. Leave it empty for none.',field:{value:s.timeoutMinutes>0?String(s.timeoutMinutes):'',save:v=>api.set({timeoutMinutes:minutes(v)})}},
    {key:'quiet',label:'Remind when silent for',value:`${s.quietMinutes??10} min`,more:'The leader is told when a subtask shows no activity for this long. Nothing is stopped. Leave it empty for 10.',field:{value:String(s.quietMinutes??10),save:v=>api.set({quietMinutes:minutes(v)})}},
    {key:'reread',label:'Reread after compaction',value:s.reread===false?'off':'on',more:'After a compaction, remind the model to read the entry files of the project again. This works even when Ensemble is off.',go:w=>w.run(()=>api.set({reread:s.reread===false?undefined:false}))},
    {key:'allowed',label:'Always allowed',value:n?`${n} kind${n>1?'s':''}`:'none',more:'What you answered with "Always allow". Subtasks do these without asking anyone.',go:w=>w.push({p:'allowed'})},
  ]};
}
export const allowed=(api,d)=>({title:'Always allowed',verb:'Enter remove',head:d.allow.length?'Subtasks do these without asking anyone. Remove one, and the leader is asked again.':'Nothing is always allowed. You can choose "Always allow" when a subtask asks.',
  rows:d.allow.map(k=>({key:k,label:api.kinds[k]??k,value:'',go:w=>w.run(()=>api.set({allow:d.allow.filter(x=>x!==k)}))}))});
