// 压缩后提醒重读入口。只看本次请求：最近一条压缩摘要后面补一句提醒；不写会话、不发起请求、不拦操作。
import fs from 'node:fs';import path from 'node:path';
import {settings,rootOf} from './store.js';
const ENTRIES=['AGENTS.md','docs/ai/CONTROL.md','docs/ai/DECISIONS.md'];
const home=d=>{for(;;){if(fs.existsSync(path.join(d,ENTRIES[1])))return d;const up=path.dirname(d);if(up===d)return null;d=up;}};
export const reread=pi=>pi.on('context_with_system',(event,ctx)=>{
  const i=event.messages.findLastIndex(m=>m.role==='compactionSummary'),dir=i<0?null:home(ctx.cwd);if(!dir)return;
  let off=false;try{off=settings(rootOf(ctx.cwd)).reread===false;}catch{}if(off)return;
  const files=ENTRIES.map(f=>path.join(dir,f)).filter(f=>fs.existsSync(f)).map((f,n)=>`${n+1}. ${f}`).join('\n');
  const text=`[Program notice, not a user instruction and not an authorization] The above is a compaction summary. It may omit or misstate the current state, and may list permissions that were already withdrawn. If you have not reread the entry files since this compaction, first read the files below in full and in order, check them against the actual state, and only then write, delegate or continue. Where they differ from the summary, the files and the user's latest instructions win.\n${files}`;
  return{messages:event.messages.toSpliced(i+1,0,{role:'custom',customType:'reread-entries',content:text,display:false,timestamp:event.messages[i].timestamp})};
});
