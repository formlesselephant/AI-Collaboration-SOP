// 子任务一侧：能提问和告警，高风险操作先问主会话，不改别人正在改的文件。
import path from 'node:path';
import {load,log,overlap,settingsFile,runDir} from './store.js';
import {risk} from './risk.js';
export function child(pi){
  const id=process.env.ENSEMBLE_TASK,root=process.env.ENSEMBLE_ROOT,model=process.env.ENSEMBLE_MODEL,me=()=>load(root).tasks.find(t=>t.id===id);
  let line=Promise.resolve();const turn=run=>{const p=line.then(run,run);line=p.catch(()=>{});return p;}; // codemode 会同时发起几个工具；提问和送审排队，一次只等一个
  pi.registerTool({name:'ensemble_tell',label:'Tell the leader',
    description:'Ask the leader session a question or raise an alert. question: you lack information that affects the result; returns only after an answer arrives. alert: you found a serious risk such as data loss or going out of bounds; delivered at once, without waiting for an answer.',
    parameters:{type:'object',properties:{kind:{type:'string',enum:['question','alert']},text:{type:'string',description:'Be specific'}},required:['kind','text']},
    executionMode:'sequential',
    async execute(_id,p,signal,_up,ctx){
      const say=text=>({content:[{type:'text',text}],details:undefined});
      if(p.kind==='alert'){ctx.ui.notify('ensemble:alert '+p.text,'error');return say('Alert sent. Stop the affected actions first; carry on with the rest.');}
      const answer=await turn(()=>signal?.aborted?undefined:ctx.ui.input('ensemble:question '+p.text,undefined,{signal}));
      return say(answer===undefined?'No answer. Continue if you can do without it; otherwise stop and say what is missing.':'The leader answered: '+answer);
    }});
  pi.on('tool_call',async(event,ctx)=>{
    // 这一轮实际用的模型不是选定的，就不执行；主会话随后会停掉它
    const used=ctx.sessionManager.getBranch().findLast(e=>e.type==='message'&&e.message.role==='assistant')?.message;
    if(model&&used&&`${used.provider}/${used.model}`!==model)return{block:true,reason:`The model changed to ${used.provider}/${used.model}, but this task was approved for ${model}. Nothing was run.`};
    const p=event.input.path??event.input.file_path;
    if(['write','edit'].includes(event.toolName)&&typeof p==='string'){
      const full=path.resolve(ctx.cwd,p),rel=path.relative(root,full);
      if(full===settingsFile(root)||full.startsWith(runDir(root)+path.sep))return{block:true,reason:'These are Ensemble settings and task records. Subtasks cannot change them.'};
      const other=load(root).tasks.find(t=>t.id!==id&&t.status==='running'&&overlap([...t.writes,...t.touched??[]],[rel]));
      if(other)return{block:true,reason:`${other.id} is changing ${rel}. Do something else first, or ask the leader with ensemble_tell.`};
    }
    // 删自己刚建的临时东西不问，但记一笔；这段时间里别的任务要改或改过的地方不算自己的
    const {tasks}=load(root),since=Date.parse(tasks.find(t=>t.id===id)?.startedAt),others=tasks.filter(t=>t.id!==id&&(t.status==='running'||Date.parse(t.endedAt)>=since)).flatMap(t=>[...t.writes,...t.touched??[]]);
    const r=risk(event.toolName,event.input,root,ctx.cwd,since?{since,free:p=>!overlap(others,[p])}:undefined);if(!r.kinds.length){if(r.own?.length)log(root,{task:id,event:'own-temp-delete',paths:r.own});return;}
    if(r.kinds.includes('record'))return{block:true,reason:'This would change Ensemble settings or task records. Subtasks cannot do that. If a change is needed, say so in your deliverable and leave it to the leader or the user.'};
    const answer=await turn(()=>ctx.signal?.aborted?undefined:ctx.ui.select('ensemble:risk '+JSON.stringify(r),['yes','no'],{signal:ctx.signal}));
    if(answer!=='yes')return{block:true,reason:(answer||'Not approved')+'. Do not rephrase the command to get around this; use another approach, or explain it in your deliverable.'};
  });
  // 子任务自己压缩后，把原任务补回来，免得摘要漏掉要求
  pi.on('context_with_system',event=>{
    const i=event.messages.findLastIndex(m=>m.role==='compactionSummary');if(i<0)return;const t=me();if(!t)return;
    const text=`[Program notice] The above is a compaction summary. The original task and later additions are as follows, and they take precedence:\n${[t.task,...t.notes.map(n=>'Addition: '+n)].join('\n')}`;
    return{messages:event.messages.toSpliced(i+1,0,{role:'custom',customType:'ensemble-task',content:text,display:false,timestamp:event.messages[i].timestamp})};
  });
}
