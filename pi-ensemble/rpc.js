// 一个子任务就是一个独立的 Pi 进程，通过标准输入输出收发 JSON 行。
import fs from 'node:fs';import path from 'node:path';
import {spawn} from 'node:child_process';import {StringDecoder} from 'node:string_decoder';
function command(){
  const script=process.argv[1];
  if(script&&!script.includes('$bunfs')&&!script.includes('~BUN')&&fs.existsSync(script))return[process.execPath,[script]];
  return/^(node|bun)(\.exe)?$/i.test(path.basename(process.execPath))?['pi',[]]:[process.execPath,[]];
}
export function worker({args,cwd,env,onEvent,onExit}){
  const[bin,pre]=command(),proc=spawn(bin,[...pre,'--mode','rpc',...args],{cwd,env:{...process.env,...env},stdio:['pipe','pipe','pipe'],shell:false});
  const waiting=new Map(),decoder=new StringDecoder('utf8');let buffer='',seq=0,errors='',done;
  const exited=new Promise(r=>done=r);
  const send=x=>{if(proc.stdin.writable)proc.stdin.write(JSON.stringify(x)+'\n');};
  proc.stdin.on('error',()=>{});
  proc.stderr.on('data',b=>{errors=(errors+b).slice(-2000);});
  proc.stdout.on('data',b=>{
    buffer+=decoder.write(b);let i;
    while((i=buffer.indexOf('\n'))>=0){
      const line=buffer.slice(0,i).replace(/\r$/,'');buffer=buffer.slice(i+1);if(!line)continue;
      let m;try{m=JSON.parse(line);}catch{continue;}
      if(m.type==='response'&&waiting.has(m.id)){const w=waiting.get(m.id);waiting.delete(m.id);m.success?w.ok(m.data):w.no(Error(m.error??'Command failed'));}
      else if(m.type!=='response')onEvent(m);
    }
  });
  let ended=false;
  const end=(code,signal,error)=>{
    if(ended)return;ended=true;const why=(error?.message??errors.trim())||`Process exited (${signal??code})`;
    for(const w of waiting.values())w.no(Error(why));waiting.clear();done();onExit({code,signal,why});
  };
  proc.on('error',e=>end(null,null,e));proc.on('close',(code,signal)=>end(code,signal));
  const call=(type,extra={})=>new Promise((ok,no)=>{if(ended)return no(Error('The process has ended'));const id='e'+ ++seq;waiting.set(id,{ok,no});send({id,type,...extra});});
  // 先请它正常收尾，5 秒不退再强制结束；返回时进程一定已退出
  async function close(){
    if(ended)return;proc.stdin.end();proc.kill('SIGTERM');const timer=setTimeout(()=>proc.kill('SIGKILL'),5000);await exited;clearTimeout(timer);
  }
  return{pid:proc.pid,send,call,close};
}
