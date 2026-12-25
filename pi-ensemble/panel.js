// /ensemble 的浮窗，任务和设置两页：盖在会话上面，内容自动更新，不写进会话。设置页有哪些行在 settings.js 和 models.js。
import {Input,matchesKey,truncateToWidth,wrapTextWithAnsi} from '@earendil-works/pi-tui';
import {board,one,order,headline,state,marks,unread,fit,wide,flat} from './view.js';
import {settings,more,allowed} from './settings.js';import {models,model} from './models.js';
const PAGES={settings,more,allowed,models,model};
// 圆角边框，标题在上边、按键在下边，选中的行有底色。name 可以是 {text,show}：放得下就用排好颜色的 show，并让右边的字先让位
export function frame(theme,width){
  const W=Math.max(20,width),inner=W-6,edge=s=>theme.fg('borderMuted',s);
  const bar=(l,name,right,r,c='dim')=>{const own=name.show!==undefined,text=own?name.text:name;right=right&&fit(right,Math.max(6,own?W-10-wide(text):W-20));const n=W-7-wide(right?` ${right}`:'')-1,s=fit(text,Math.max(4,n));return edge(l+'─ ')+(own&&s===text?name.show:l==='╭'?theme.bold(s):theme.fg(c,s))+' '+edge('─'.repeat(Math.max(0,W-6-wide(s)-(right?wide(right)+2:0))))+(right?` ${theme.fg('muted',right)} `:'')+edge('─'+r);};
  const put=(text='',on=false)=>{const s=truncateToWidth(text,inner,''),x='  '+s+' '.repeat(Math.max(0,W-4-wide(s)));return edge('│')+(on?theme.bg('selectedBg',x):x)+edge('│');};
  const tabs=now=>{const names=['Tasks','Settings'],box=n=>n===now?`[${n}]`:n,head=W<60?'':'Ensemble  ';return{text:head+names.map(box).join('  '),show:(head&&theme.bold('Ensemble')+'  ')+names.map(n=>n===now?theme.bold(box(n)):theme.fg('dim',n)).join('  ')};};
  return{W,inner,bar,put,tabs,tint:rows=>rows.map(x=>x.split('\x1b[49m').map(s=>s&&theme.bg('customMessageBg',s)).join(''))}; // 选中行的底色结束后要接回浮窗底色，不然右边框会缺一块
}
const room=tui=>Math.max(3,Math.floor(tui.terminal.rows*0.8)-4); // 边框里能放几行
const float=()=>({overlay:true,overlayOptions:{width:Math.max(40,Math.min(130,Math.floor((process.stdout.columns||100)*0.9))),maxHeight:'80%',anchor:'center',margin:1}});
// 详情页能对这个任务做什么：在跑的能停，停下和中断的能接着做；别的会话只能看
const can=(t,d)=>!d.mine||!t?null:t.status==='running'?t.stopping||t.settling?null:'stop':['stopped','interrupted'].includes(t.status)?'start':null;
const mark=(t,d)=>!d.mine||!t?null:unread(t).length?'read':marks(t).length?'unread':null; // 失败、告警和待核收的标成已读，或恢复
// read() 返回现在的任务和设置；act(编号,stop|start|read|unread,看过哪些) 停止、接着做、标成已读或恢复；api 是设置页能做的事，没给就只有任务页
// at：打开时停在哪里。{pages:['models',{p:'model',id}],row:'tasks',edit:true} 是设置页里的一层层、哪一行、要不要直接开始改；不给就是任务页
export function panel(ctx,read,{id,all=false,act,api,at}={}){
  let gone=false,last=read(),bad=false; // 记录一时读不出，就先用上一次的，并在标题写明
  return ctx.ui.custom((tui,theme,keys,done)=>{
    const paint=(c,s)=>c==='bold'?theme.bold(s):theme.fg(c,s),draw=()=>{if(!gone)tui.requestRender();};
    let focus=false,oops='',inTasks=!at||!api;
    const shut=()=>{if(gone)return;gone=true;clearInterval(tick);done();},tick=setInterval(draw,1000);tick.unref?.();
    const fresh=()=>{try{last=read();bad=false;}catch{bad=true;}return{...last,at:Date.now(),all};};

    // ---- 任务页 ----
    let open=id,pick=id,top=0,space=1,most=0,sure=false,keep,shown=new Map(); // keep：刚标成已读、先留在原处的；shown：屏幕上已经显示过哪些失败、告警和交付，只标这些，免得把刚来的也标掉
    const get=()=>{const d={...fresh(),keep};if(open&&!d.tasks.some(t=>t.id===open))open=undefined;const ids=order(d);if(!ids.includes(pick)&&!open)pick=ids[0];return{d,ids};};
    const tasks={
      render(width){
        const {d}=get(),{W,inner,bar,put,tabs,tint}=frame(theme,width),t=open&&d.tasks.find(x=>x.id===open),body=t?one({...d,tasks:[t]},inner,paint).map(text=>({text})):board(d,inner,paint,pick);
        space=room(tui);most=Math.max(0,body.length-space);shown=new Map(d.tasks.map(t=>[t.id,unread(t)]));
        if(!t){const a=body.findIndex(x=>x.id===pick),b=body.findLastIndex(x=>x.id===pick);if(a>=0){if(a<=1)top=0;else if(a<top)top=a;else if(b>=top+space)top=Math.min(a,b-space+1);}if(pick===undefined)top=0;}
        top=Math.min(Math.max(0,top),most);
        const what=bad||!act?null:can(t,d);if(what!==sure)sure=false;const verb=sure==='start'?'Start':'Stop',full=sure&&`${verb} ${t.id}? ${sure==='start'?'It continues where it left off':'Progress is kept'}. y ${sure} · any other key cancels`,foot=sure?[wide(full)<=W-8?full:`${verb} ${t.id}? y yes · other no`,'','╯','warning']:oops?[oops,'','╯','error']:null;
        const seen=body.slice(top,top+space),where=W<50||!most?'':`${top+1}–${top+seen.length} of ${body.length}`;
        // 按键提示：从最全的写法开始，挑第一个放得下的
        const r=bad||!act?null:mark(t??d.tasks.find(x=>x.id===pick),d),left=W-8-(where?wide(where)+1:0),say=(...v)=>v.map(x=>x.filter(Boolean).join(' · ')).find((x,i,l)=>wide(x)<=left||i===l.length-1),less=all?'less':'all',tab=api&&'Tab';
        const help=t?say(['↑↓ scroll',what&&`s ${what}`,r&&`r mark ${r}`,'← back','Esc close'],[what?`s ${what}`:r?'':'↑↓',r&&`r ${r}`,'← back','Esc close'],[what&&`s ${what}`,r&&`r ${r}`,'Esc close'])
          :pick===undefined?say(['Nothing to select',tab&&'Tab settings','Esc close'],[tab,'Esc close'])
          :say(...['↑↓ select','↑↓'].map(x=>[x,'Enter details',r&&`r mark ${r}`,`a ${all?'hide':'show'} finished`,tab&&'Tab settings','Esc close']),['↑↓','Enter',r&&`r ${r}`,`a ${less}`,tab,'Esc close'],['↑↓','Enter',r&&`r ${r}`,`a ${less}`,'Esc close'],[r&&`r ${r}`,`a ${less}`,'Esc close']);
        return tint([bar('╭',t?`${t.id} · ${flat(t.title)}`:api&&!bad?tabs('Tasks'):'Ensemble',bad?'record unreadable, old view':t?state(t,d.at):headline(d),'╮'),put(),...seen.map(x=>put(x.text,!t&&x.id!==undefined&&x.id===pick)),put(),foot?bar('╰',...foot):bar('╰',help,where,'╯')]);
      },
      key(k){
        const {d,ids}=get(),t=open&&d.tasks.find(x=>x.id===open),go=(what,id=open,keys)=>act(id,what,keys).catch(e=>{oops=flat(e.message);}).finally(draw);
        if(sure){if(matchesKey(k,'s'))return;const what=sure;sure=false;if(matchesKey(k,'y')&&can(t,d)===what)go(what);return;} // 按住 s 会连发，所以确认用另一个键
        const step=keys.matches(k,'tui.select.up')?-1:keys.matches(k,'tui.select.down')?1:keys.matches(k,'tui.select.pageUp')?-space:keys.matches(k,'tui.select.pageDown')?space:0;
        if(matchesKey(k,'r')){const x=open??pick,what=bad||!act?null:mark(d.tasks.find(t=>t.id===x),d);if(what){if(!open)keep=x;go(what,x,shown.get(x));}return;}
        keep=undefined;
        if(keys.matches(k,'tui.select.cancel'))shut();
        else if(api&&matchesKey(k,'tab'))inTasks=false;
        else if(step){if(open)top=Math.min(most,Math.max(0,top+step));else pick=ids[Math.min(ids.length-1,Math.max(0,ids.indexOf(pick)+step))];}
        else if(open&&matchesKey(k,'s')){const what=bad||!act?null:can(t,d);if(what)sure=what;}
        else if(open){if(matchesKey(k,'left')||matchesKey(k,'backspace')){pick=open;open=undefined;top=0;}}
        else if(keys.matches(k,'tui.select.confirm')||matchesKey(k,'right')){if(pick){open=pick;top=0;}}
        else if(matchesKey(k,'a'))all=!all;
      },
    };

    // ---- 设置页：一层层的列表，在原来那一行改，改完就存 ----
    const mem={kept:new Map(),search:new Input({prompt:'Search: '})},stack=[{p:'settings'},...(at?.pages??[]).map(x=>typeof x==='string'?{p:x}:{...x})]; // 每层记着选中哪一行、滚到哪里
    stack.forEach((x,i)=>{if(i)stack[i-1].row=x.id??x.p;}); // 直接打开里面一层的，返回时选中进来的那一行
    let edit,ask,high=1; // edit：正在改的一行 {row,box,given,back}；ask：等着按 y 的事 {text,yes,run}
    const failed=e=>{oops=`Not saved: ${flat(e.message)}`;draw();},run=f=>{try{Promise.resolve(f()).catch(failed).finally(draw);}catch(e){failed(e);}};
    const page=()=>{
      const d=fresh();for(;;){
        const cur=stack.at(-1),pg=PAGES[cur.p](api,d,cur,mem);if(!pg){stack.pop();continue;}
        const able=pg.rows.filter(r=>r.go||r.field);let i=able.findIndex(r=>r.key===cur.row);if(i<0)i=Math.min(cur.i??0,able.length-1);cur.i=Math.max(0,i);cur.row=able[i]?.key;
        if(edit&&!able[i]?.field||edit&&edit.row!==cur.row)edit=undefined;return{cur,pg,able,now:able[i]};
      }
    };
    const begin=(row,given)=>{ // 开始改这一行；given 里有 on 时，存下就顺便启用
      const back=stack.at(-1).row;stack.at(-1).row=row;const{now}=page();if(!now?.field||now.key!==row)return;const box=new Input({prompt:''});box.setValue(now.field.value);edit={row,box,given,back};
      box.onEscape=()=>{if(given)stack.at(-1).row=back;edit=undefined;};
      box.onSubmit=v=>{const f=page().now?.field;if(!edit||!f)return;try{f.save(v,given);edit=undefined;if(given)stack.at(-1).row=back;}catch(e){failed(e);}};
    };
    const window={run,edit:begin,ask:x=>{ask=x;},push:x=>stack.push(x)};
    const sheet={
      render(width){
        const{cur,pg,able,now}=page(),{W,inner,bar,put,tabs,tint}=frame(theme,width),slim=W<76,wrap=(s,c='muted')=>s?wrapTextWithAnsi(theme.fg(c,s),inner):[],rooms=room(tui);mem.search.focused=focus&&!!pg.search&&!edit;
        const two=pg.rows.filter(r=>r.label&&(r.value||r.field)),pad=Math.min(Math.max(0,...two.map(r=>wide(r.label))),Math.max(8,Math.floor(inner*0.6))),rest=Math.max(4,inner-pad-4),col=Math.max(9,...two.filter(r=>r.extra!==undefined).map(r=>wide(r.value)));
        const text=r=>{ // 一行：名字、值，预算另有一列已用
          const on=r===now,mark=on?theme.fg('accent','› '):'  ',ink=r.head?'dim':'text';if(!r.value&&!r.field)return mark+theme.fg(ink,fit(r.label,inner-2));
          const l=fit(r.label,pad),head=mark+theme.fg(ink,l)+' '.repeat(Math.max(0,pad-wide(l))+2),two=r.extra!==undefined&&col+3+wide(r.extra)<=rest,n=two?col:rest;
          let v;if(on&&edit){edit.box.focused=focus;v=theme.fg('text',edit.box.render(n)[0]);}else{const s=fit(two||r.extra===undefined?r.value:`${r.value}, used ${r.extra}`,n);v=theme.fg(r.head?'dim':r.extra===undefined||!two?r.color??'muted':'muted',s);}
          return head+v+(two?' '.repeat(Math.max(0,n-wide(v))+3)+theme.fg(r.head?'dim':r.color??'muted',r.extra):'');
        };
        const lines=pg.rows.flatMap(r=>r.label!==undefined?[{r,text:text(r)}]:r.text?wrapTextWithAnsi(theme.fg('muted',r.text),inner-2).map(x=>({text:'  '+x})):[{text:''}]);if(!able.length&&pg.none)lines.push({text:theme.fg('muted',pg.none)});
        const need=r=>r?.more&&(r.more!==r.value||wide(r.value)>rest)?wrap(r.more):[],few=Math.min(3,lines.length||1),fix=pg.search?[pg.search.render(inner)[0],'']:[];
        let head=wrap(pg.head),tail=oops?wrap(oops,'error'):ask?wrap(ask.text,'warning'):need(now);const tall=Math.min(4,Math.max(0,...able.map(r=>need(r).length)));while(tail.length<tall)tail.push(''); // 说明占的行数固定，换行时浮窗不跳
        const sum=()=>fix.length+(head.length&&head.length+1)+(tail.length&&tail.length+1)+few,over=()=>sum()>rooms; // 终端矮时先保证看得到能选的行；出错时先留着原因
        if(over()){while(tail.at(-1)==='')tail.pop();if(oops||ask){head=[];if(over())fix.length=0;if(over())tail=tail.slice(0,Math.max(1,rooms-few-1));}else{if(over())tail=[];if(over())head=[];if(over())fix.length=0;}}
        high=Math.max(1,rooms-sum()+few);const a=lines.findIndex(x=>x.r===now);cur.top??=0;if(a>=0){if(a<cur.top)cur.top=a;else if(a>=cur.top+high)cur.top=a-high+1;if(cur.i===0&&a<high)cur.top=0;}cur.top=Math.min(cur.top,Math.max(0,lines.length-high));
        const seen=lines.slice(cur.top,cur.top+high),where=lines.length>high?`${cur.top+1}–${cur.top+seen.length} of ${lines.length}`:'',deep=stack.length>1,verb=pg.verb??'Enter change';
        const foot=ask?[`y ${ask.yes} · other keys cancel`,'','╯','warning']:edit?[`Enter ${edit.given?.on?'turn on':'save'} · Esc cancel`,'','╯']:[slim?pg.search?'↑↓ · Enter · type · ← · Esc close':deep?`${verb.split(' · ')[0]} · ← back · Esc close`:`Enter · Tab${W<50?'':' tasks'} · Esc close`:`↑↓ select · ${verb} · ${deep?'← back':'Tab tasks'} · Esc close`,W<50?'':where,'╯'];
        return tint([bar('╭',deep?pg.title:tabs('Settings'),bad?'record unreadable, old view':pg.right??'','╮'),put(),...head.map(x=>put(x)),...head.length?[put()]:[],...fix.map(x=>put(x&&theme.fg('text',x))),...seen.map(x=>put(x.text,!!now&&x.r===now)),...tail.length?[put(),...tail.map(x=>put(x))]:[],put(),bar('╰',...foot)]);
      },
      key(k){
        const{cur,pg,able,now}=page(),i=able.indexOf(now);
        if(ask){const x=ask;ask=undefined;if(matchesKey(k,'y'))run(x.run);return;}
        if(edit)return edit.box.handleInput(k);
        const step=keys.matches(k,'tui.select.up')?-1:keys.matches(k,'tui.select.down')?1:keys.matches(k,'tui.select.pageUp')?-high:keys.matches(k,'tui.select.pageDown')?high:0;
        if(keys.matches(k,'tui.select.cancel'))shut();
        else if(matchesKey(k,'tab'))inTasks=true;
        else if(step)cur.row=able[Math.min(able.length-1,Math.max(0,i+step))]?.key;
        else if(matchesKey(k,'left')||!pg.search&&matchesKey(k,'backspace')){if(stack.length>1)stack.pop();}
        else if(keys.matches(k,'tui.select.confirm')||matchesKey(k,'right')||!pg.search&&matchesKey(k,'space')){if(now?.field)begin(now.key);else now?.go(window);}
        else if(pg.search){const q=pg.search.getValue();pg.search.handleInput(k);if(pg.search.getValue()!==q)Object.assign(cur,{row:undefined,i:0,top:0});}
      },
    };
    if(!inTasks&&at.row){if(at.edit)begin(at.row,at.given);else stack.at(-1).row=at.row;}
    return{
      // 别的弹窗（如审批）出现时会拿走按键，但画面仍被浮窗盖住，所以一失去焦点就关；设置都已存好，正在填的那一项要重填
      get focused(){return focus;},set focused(v){focus=v;if(!v)queueMicrotask(()=>{if(!focus)shut();});},
      render:width=>(inTasks?tasks:sheet).render(width),
      handleInput(k){oops='';(inTasks?tasks:sheet).key(k);draw();},
      invalidate(){},dispose(){gone=true;clearInterval(tick);},
    };
  },float());
}
