// 浮窗的模型两页：勾选子任务可以用的模型和思考等级，写它适合什么、给它多少预算。能选的都来自 Pi，用户不用手写；改一下就存一下。
import {fuzzyFilter} from '@earendil-works/pi-tui';
import {flat} from './view.js';import {budgetRow} from './settings.js';import {level,short,spentOn,usd} from './budget.js';
// api.models：rows() 是 [{id,able,about,priced}]，able 是这个模型支持的等级，现在用不了的为空；get(id) 读名单里这一项，set(id,项|null) 写回或移出
// mem.kept：等级全去掉就是移出名单；已写的说明和预算在浮窗关掉前还留着，勾回来不用重写
const tools=(api,mem)=>{
  const get=id=>api.models.get(id),entry=r=>get(r.id)??mem.kept.get(r.id);
  const ticked=r=>{const x=get(r.id);return!x?[]:x.levels===undefined?r.able:r.able.filter(l=>x.levels.includes(l));};
  const sum=r=>{const x=get(r.id);return!x?'not used':!r.able.length?'listed, not available now':x.levels===undefined?'any level':ticked(r).join(', ')||'no usable level';};
  const put=(r,x)=>{mem.kept.set(r.id,x);if(get(r.id))api.models.set(r.id,x);};
  const tick=(r,l)=>{const x={...entry(r)},on=ticked(r),now=r.able.filter(y=>y===l?!on.includes(y):on.includes(y));mem.kept.set(r.id,x);api.models.set(r.id,now.length?{...x,levels:now}:null);};
  return{get,entry,ticked,sum,put,tick};
};
const rowsOf=(api,mem)=>mem.rows??=api.models.rows(); // 打开后顺序不再变
export function models(api,d,_cur,mem){
  const{get,sum}=tools(api,mem),rows=rowsOf(api,mem),q=mem.search.getValue().trim();
  const cost=r=>{const limit=Number(get(r.id)?.budgetUSD);return limit>0?` · ${short(spentOn(d.tasks,r.id))} of ${usd(limit)}`:'';};
  return{title:'Models subtasks may use',verb:'Enter open · type to search',right:`${rows.filter(r=>get(r.id)).length} chosen`,search:mem.search,none:rows.length?'No model matches':'Pi has no model subtasks can use',
    head:'Using a model means task content may be sent to its provider. Changes are saved right away. If no model is chosen, subtasks use the model and thinking level of this session.',
    rows:(q?fuzzyFilter(rows,q,r=>r.id):rows).map(r=>({key:r.id,label:r.id,value:sum(r)+cost(r),more:r.about,go:w=>w.push({p:'model',id:r.id})}))};
}
export function model(api,d,cur,mem){
  const{get,entry,ticked,sum,put,tick}=tools(api,mem),r=rowsOf(api,mem).find(x=>x.id===cur.id);if(!r)return null;
  const box=(on,s)=>`[${on?'x':' '}] ${s}`,x=entry(r)??{},limit=Number(x.budgetUSD),b={...spentOn(d.tasks,r.id),limit:limit>0?limit:0},with_=(f,v)=>{const y={...entry(r)};if(v===undefined||v==='')delete y[f];else y[f]=v;put(r,y);};
  const out={title:r.id,right:sum(r),verb:'Space tick · Enter edit',head:[r.about,r.able.length&&!ticked(r).length&&'Not used: tick a level to let subtasks use this model and to keep what you write below.'].filter(Boolean).join(' ')};
  if(!r.able.length)return{...out,rows:[{key:'keep',label:box(get(r.id),'keep in the list'),value:'',go:w=>w.run(()=>{const y=get(r.id);if(y)mem.kept.set(r.id,y);api.models.set(r.id,y?null:mem.kept.get(r.id));})}]};
  const text=(f,label)=>({key:f,label,value:flat(x[f])||'optional, in your own words',more:flat(x[f]),field:{value:flat(x[f]),save:v=>with_(f,v.trim())}});
  return{...out,rows:[...r.able.map(l=>({key:'level:'+l,label:box(ticked(r).includes(l),l==='off'?'off (no thinking)':l),value:'',go:w=>w.run(()=>tick(r,l))})),
    text('good','Good for'),text('avoid','Not for'),...x.note?[text('note','Note')]:[],
    budgetRow(b,'budget','Budget',v=>with_('budgetUSD',v),r.priced?'What subtasks may spend on this model in this project. At the limit, starting more with it asks you first.':'Pi has no price for this model, so its cost cannot be counted and a budget has no effect.')]};
}
