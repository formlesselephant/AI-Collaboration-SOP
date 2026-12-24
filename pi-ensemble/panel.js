// /ensemble 的浮窗：盖在会话上面，内容自动更新，不写进会话。
import {matchesKey,truncateToWidth} from '@earendil-works/pi-tui';
import {board,one,order,headline,state,fit,wide,flat} from './view.js';
// 插件里的浮窗都用这一套：圆角边框，标题在上边、按键在下边，选中的行有底色
export function frame(theme,width){
  const W=Math.max(20,width),inner=W-6,edge=s=>theme.fg('borderMuted',s);
  const bar=(l,name,right,r,c='dim')=>{right=right&&fit(right,Math.max(6,W-20));const n=W-7-wide(right?` ${right}`:'')-1,s=fit(name,Math.max(4,n));return edge(l+'─ ')+(l==='╭'?theme.bold(s):theme.fg(c,s))+' '+edge('─'.repeat(Math.max(0,W-6-wide(s)-(right?wide(right)+2:0))))+(right?` ${theme.fg('muted',right)} `:'')+edge('─'+r);};
  const put=(text='',on=false)=>{const s=truncateToWidth(text,inner,''),x='  '+s+' '.repeat(Math.max(0,W-4-wide(s)));return edge('│')+(on?theme.bg('selectedBg',x):x)+edge('│');};
  return{W,inner,bar,put,tint:rows=>rows.map(x=>x.split('\x1b[49m').map(s=>s&&theme.bg('customMessageBg',s)).join(''))}; // 选中行的底色结束后要接回浮窗底色，不然右边框会缺一块
}
export const room=tui=>Math.max(3,Math.floor(tui.terminal.rows*0.8)-4); // 边框里能放几行
export const float=()=>({overlay:true,overlayOptions:{width:Math.max(40,Math.min(130,Math.floor((process.stdout.columns||100)*0.9))),maxHeight:'80%',anchor:'center',margin:1}});
// 详情页能对这个任务做什么：在跑的能停，停下和中断的能接着做；别的会话只能看
const can=(t,d)=>!d.mine||!t?null:t.status==='running'?t.stopping||t.settling?null:'stop':['stopped','interrupted'].includes(t.status)?'start':null;
export function panel(ctx,read,{id,all=false,act}={}){ // read() 返回现在的任务和设置；act(编号,stop|start) 停止或接着做
  let gone=false,last=read(),bad=false; // 记录一时读不出，就先用上一次的，并在标题写明
  return ctx.ui.custom((tui,theme,keys,done)=>{
    let open=id,pick=id,top=0,space=1,most=0,focus=false,sure=false,oops='';const paint=(c,s)=>c==='bold'?theme.bold(s):theme.fg(c,s);
    const shut=()=>{if(gone)return;gone=true;clearInterval(tick);done();},tick=setInterval(()=>tui.requestRender(),1000);tick.unref?.();
    const get=()=>{try{last=read();bad=false;}catch{bad=true;}const d={...last,at:Date.now(),all};if(open&&!d.tasks.some(t=>t.id===open))open=undefined;const ids=order(d);if(!ids.includes(pick)&&!open)pick=ids[0];return{d,ids};};
    return{
      // 别的弹窗（如审批）出现时会拿走按键，但画面仍被浮窗盖住，所以一失去焦点就关
      get focused(){return focus;},set focused(v){focus=v;if(!v)queueMicrotask(()=>{if(!focus)shut();});},
      render(width){
        const {d}=get(),{W,inner,bar,put,tint}=frame(theme,width),t=open&&d.tasks.find(x=>x.id===open),body=t?one({...d,tasks:[t]},inner,paint).map(text=>({text})):board(d,inner,paint,pick);
        space=room(tui);most=Math.max(0,body.length-space);
        if(!t){const a=body.findIndex(x=>x.id===pick),b=body.findLastIndex(x=>x.id===pick);if(a>=0){if(a<=1)top=0;else if(a<top)top=a;else if(b>=top+space)top=Math.min(a,b-space+1);}if(pick===undefined)top=0;}
        top=Math.min(Math.max(0,top),most);
        const what=bad||!act?null:can(t,d);if(what!==sure)sure=false;const slim=W<76,verb=sure==='start'?'Start':'Stop',full=sure&&`${verb} ${t.id}? ${sure==='start'?'It continues where it left off':'Progress is kept'}. y ${sure} · any other key cancels`,foot=sure?[wide(full)<=W-8?full:`${verb} ${t.id}? y yes · other no`,'','╯','warning']:oops?[oops,'','╯','error']:null;
        const seen=body.slice(top,top+space),where=most?`${top+1}–${top+seen.length} of ${body.length}`:'';
        return tint([bar('╭',t?`${t.id} · ${flat(t.title)}`:'Ensemble',bad?'record unreadable, old view':t?state(t,d.at):headline(d),'╮'),put(),...seen.map(x=>put(x.text,!t&&x.id!==undefined&&x.id===pick)),put(),foot?bar('╰',...foot):bar('╰',t?slim?`${what?`s ${what}`:'↑↓'} · ← back · Esc close`:`↑↓ scroll · ${what?`s ${what} · `:''}← back · Esc close`:slim?`↑↓ · Enter · a ${all?'less':'all'} · Esc close`:`↑↓ select · Enter details · a ${all?'hide':'show'} finished · Esc close`,what&&W<50?'':where,'╯')]);
      },
      handleInput(k){
        const {d,ids}=get(),t=open&&d.tasks.find(x=>x.id===open),go=what=>act(open,what).catch(e=>{oops=flat(e.message);}).finally(()=>{if(!gone)tui.requestRender();});oops='';
        if(sure){if(matchesKey(k,'s'))return;const what=sure;sure=false;if(matchesKey(k,'y')&&can(t,d)===what)go(what);return tui.requestRender();} // 按住 s 会连发，所以确认用另一个键
        const step=keys.matches(k,'tui.select.up')?-1:keys.matches(k,'tui.select.down')?1:keys.matches(k,'tui.select.pageUp')?-space:keys.matches(k,'tui.select.pageDown')?space:0;
        if(keys.matches(k,'tui.select.cancel'))return shut();
        if(step){if(open)top=Math.min(most,Math.max(0,top+step));else pick=ids[Math.min(ids.length-1,Math.max(0,ids.indexOf(pick)+step))];}
        else if(open&&matchesKey(k,'s')){const what=bad||!act?null:can(t,d);if(!what)return;sure=what;}
        else if(open){if(matchesKey(k,'left')||matchesKey(k,'backspace')){pick=open;open=undefined;top=0;}else return;}
        else if(keys.matches(k,'tui.select.confirm')||matchesKey(k,'right')){if(!pick)return;open=pick;top=0;}
        else if(matchesKey(k,'a'))all=!all;else return;
        tui.requestRender();
      },
      invalidate(){},dispose(){gone=true;clearInterval(tick);},
    };
  },float());
}
