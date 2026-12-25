// 三个预算：整个项目、所有子任务、单个模型。只算账，不改状态；价格只看 Pi 的，没有价格的写未知，不当作零。
const cap=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;
export const money=n=>n<0.01?'$'+n.toFixed(5):'$'+n.toFixed(3);
export const usd=n=>Math.abs(n*100-Math.round(n*100))<1e-9?'$'+n.toFixed(2):'$'+n; // 用户自己填的数，照原样写
const sum=l=>({used:l.reduce((n,x)=>n+(x.cost??0),0),free:l.some(x=>x.unpriced)});
export const say=({used,free})=>used||!free?money(used)+(free?' plus unknown prices':''):'price unknown';
export const short=({used,free})=>used?money(used)+(free?' + unpriced':''):free?'unpriced':'$0.00';
export const idOf=t=>t.provider+'/'+t.model;
const leads=leaders=>Object.values(leaders??{}).filter(x=>x.cost||x.unpriced);
export const leadCost=d=>({...sum(leads(d.leaders)),sessions:leads(d.leaders).length});
export const spentOn=(tasks,id)=>sum(tasks.filter(t=>idOf(t)===id));
// models：名单 {编号:{budgetUSD}}。没设上限的模型不列
export const budgets=({totalUSD,budgetUSD}={},models,{tasks,leaders})=>[
  {key:'total',name:'the whole project',limit:cap(totalUSD),...sum([...leads(leaders),...tasks])},
  {key:'tasks',name:'all subtasks',limit:cap(budgetUSD),...sum(tasks)},
  ...Object.entries(models??{}).filter(([,x])=>cap(x?.budgetUSD)).map(([id,x])=>({key:'model:'+id,id,name:id,limit:cap(x.budgetUSD),...spentOn(tasks,id)})),
];
export const level=b=>!b.limit?0:b.used>=b.limit?2:b.used>=b.limit*0.8?1:0; // 0 没事，1 到八成，2 用完
export const hits=(list,t)=>list.filter(b=>level(b)===2&&(!b.id||b.id===idOf(t))); // 拦住这个任务的有哪几个
