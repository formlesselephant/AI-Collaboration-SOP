// /ensemble models：勾选子任务可以用的模型和思考等级，和 /ensemble 同一种浮窗。能选的都来自 Pi，用户不用手写；改一下就存一下。
import {Input,fuzzyFilter,matchesKey,wrapTextWithAnsi} from '@earendil-works/pi-tui';
import {frame,float,room} from './panel.js';import {fit,wide,flat} from './view.js';
const NOTE='Using a model means task content may be sent to its provider. Changes are saved right away. If no model is chosen, subtasks use the model and thinking level of this session.';
// rows：[{id,able,about}]，able 是这个模型支持的等级，现在用不了的为空；get(id) 读名单里这一项，set(id,项|null) 写回或移出
export function picker(ctx,{rows,get,set}){
  let gone=false;
  return ctx.ui.custom((tui,theme,keys,done)=>{
    const kept=new Map(),search=new Input({prompt:'Search: '}); // kept：等级全去掉就是移出名单；已写的说明在关掉前还留着，勾回来不用重写
    let focus=false,open,edit,at=0,from=0,top=0,most=1,oops='';
    const shut=()=>{if(gone)return;gone=true;done();},entry=r=>get(r.id)??kept.get(r.id),text=(r,f)=>flat(entry(r)?.[f]);
    const ticked=r=>{const x=get(r.id);return!x?[]:x.levels===undefined?r.able:r.able.filter(l=>x.levels.includes(l));};
    const sum=r=>{const x=get(r.id);return!x?'not used':!r.able.length?'listed, not available now':x.levels===undefined?'any level':ticked(r).join(', ')||'no usable level';};
    const write=(r,x)=>{try{set(r.id,x);}catch(e){oops=`Not saved: ${e.message}`;}};
    const tick=(r,l)=>{const x={...entry(r)},on=ticked(r),now=r.able.filter(y=>y===l?!on.includes(y):on.includes(y));kept.set(r.id,x);write(r,now.length?{...x,levels:now}:null);};
    const word=(r,f,label)=>{const box=new Input();box.setValue(text(r,f));edit={label,box};box.onEscape=()=>{edit=undefined;};box.onSubmit=v=>{const x={...entry(r)};if(v.trim())x[f]=v.trim();else delete x[f];edit=undefined;kept.set(r.id,x);if(get(r.id))write(r,x);};};
    const items=()=>{ // 这一页能选的行
      if(!open){const q=search.getValue().trim();return(q?fuzzyFilter(rows,q,r=>r.id):rows).map(r=>({label:r.id,value:sum(r),more:r.about,go(){from=at;open=r;at=top=0;}}));}
      const r=open,box=(on,s)=>`[${on?'x':' '}] ${s}`;
      if(!r.able.length)return[{label:box(get(r.id),'keep in the list'),value:'',go(){const x=get(r.id);if(x)kept.set(r.id,x);write(r,x?null:kept.get(r.id));}}];
      return[...r.able.map(l=>({label:box(ticked(r).includes(l),l==='off'?'off (no thinking)':l),value:'',go:()=>tick(r,l)})),...[['good','Good for'],['avoid','Not for'],...entry(r)?.note?[['note','Note']]:[]].map(([f,label])=>({label,value:text(r,f)||'optional, in your own words',more:text(r,f),go:()=>word(r,f,label)}))];
    };
    return{
      // 别的弹窗出现时和 /ensemble 一样自动关；勾过的都已存好
      get focused(){return focus;},set focused(v){focus=v;if(!v)queueMicrotask(()=>{if(!focus)shut();});},
      render(width){
        const{W,inner,bar,put,tint}=frame(theme,width),wrap=(s,c='muted')=>s?wrapTextWithAnsi(theme.fg(c,s),inner):[],list=items(),slim=W<76,high=room(tui),few=Math.min(3,list.length||1);search.focused=focus&&!open;
        at=Math.min(Math.max(0,at),Math.max(0,list.length-1));let head=oops?wrap(oops,'error'):open?wrap([open.about,open.able.length&&!ticked(open).length&&'Not used: tick a level to let subtasks use this model.'].filter(Boolean).join(' ')):wrap(NOTE),tail=[],body,where='';
        if(edit){edit.box.focused=focus;head=[];body=[`${edit.label}, in your own words`,...edit.box.render(inner)].map(x=>({text:theme.fg('text',x)}));}
        else{
          const fix=open?[]:[search.render(inner)[0],''];const pad=Math.min(Math.max(0,...list.map(x=>wide(x.label))),Math.max(8,Math.floor(inner*0.6))),now=list[at];tail=wrap(now&&(now.more!==now.value||wide(now.value)>inner-pad-4)?now.more:'');const need=()=>fix.length+(head.length&&head.length+1)+(tail.length&&tail.length+1)+few;
          if(need()>high)tail=[];if(need()>high)head=oops?head.slice(0,Math.max(1,high-few-fix.length-1)):[];if(need()>high)fix.length=0; // 终端矮时先保证看得到能选的行
          most=Math.max(1,high-need()+few);if(at<top)top=at;else if(at>=top+most)top=at-most+1;top=Math.min(top,Math.max(0,list.length-most));
          const seen=list.slice(top,top+most);if(list.length>most)where=`${top+1}–${top+seen.length} of ${list.length}`;
          body=[...fix.map(x=>({text:x&&theme.fg('text',x)})),...seen.map((x,i)=>{const l=theme.fg('text',fit(x.label,x.value?pad:inner-2)),on=top+i===at;return{on,text:(on?theme.fg('accent','› '):'  ')+(x.value?l+' '.repeat(Math.max(0,pad-wide(l))+2)+theme.fg('muted',fit(x.value,Math.max(4,inner-pad-4))):l)};}),...list.length?[]:[{text:theme.fg('muted',rows.length?'No model matches':'Pi has no model subtasks can use')}]];
        }
        const chosen=rows.filter(r=>get(r.id)).length,foot=edit?'Enter keep · Esc cancel':open?slim?'Space tick · ← back · Esc close':'↑↓ select · Space tick · Enter edit · ← back · Esc close':slim?'↑↓ · Enter · type · Esc close':'↑↓ select · Enter open · type to search · Esc close';
        return tint([bar('╭',open?open.id:'Models subtasks may use',open?sum(open):`${chosen} chosen`,'╮'),put(),...head.map(x=>put(x)),...head.length?[put()]:[],...body.map(x=>put(x.text,x.on)),...tail.length?[put(),...tail.map(x=>put(x))]:[],put(),bar('╰',foot,W<50?'':where,'╯')]);
      },
      handleInput(k){
        oops='';const list=items(),q=search.getValue();
        if(edit)edit.box.handleInput(k);
        else if(keys.matches(k,'tui.select.cancel'))return shut();
        else{
          const step=keys.matches(k,'tui.select.up')?-1:keys.matches(k,'tui.select.down')?1:keys.matches(k,'tui.select.pageUp')?-most:keys.matches(k,'tui.select.pageDown')?most:0;
          if(step)at=Math.min(Math.max(0,list.length-1),Math.max(0,at+step));
          else if(keys.matches(k,'tui.select.confirm')||(open?matchesKey(k,'space'):!q&&matchesKey(k,'right')))list[at]?.go();
          else if(open){if(matchesKey(k,'left')||matchesKey(k,'backspace')){open=undefined;at=from;top=0;}else return;}
          else{search.handleInput(k);if(search.getValue()!==q)at=top=0;}
        }
        tui.requestRender();
      },
      invalidate(){},dispose(){gone=true;},
    };
  },float());
}
