// 项目设置（.pi/ensemble.json，给人改）和任务记录（.pi/ensemble/，程序写）。
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const real=p=>{try{return fs.realpathSync.native(p);}catch{return p;}};
// 往上找到用户主目录为止：主目录那份只管直接在主目录里打开的会话，不管它下面的项目
export const rootOf=cwd=>{const home=real(os.homedir());for(let d=cwd;real(d)!==home;){if(fs.existsSync(path.join(d,'.pi/ensemble.json')))return d;const up=path.dirname(d);if(up===d)break;d=up;}return cwd;};
export const settingsFile=root=>path.join(root,'.pi/ensemble.json');
export const runDir=root=>path.join(root,'.pi/ensemble');
export function settings(root){
  const f=settingsFile(root);if(!fs.existsSync(f))return{};
  try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){throw Error(`Cannot read the settings file, please fix it: ${f} (${e.message})`);}
}
function put(file,value){
  fs.mkdirSync(path.dirname(file),{recursive:true});const tmp=file+'.'+process.pid+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n',{mode:0o600});fs.renameSync(tmp,file);
}
export const change=(root,patch)=>{const s={...settings(root),...patch};put(settingsFile(root),s);return s;};
export function load(root){
  const f=path.join(runDir(root),'state.json');
  return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{owner:null,tasks:[]};
}
export function save(root,state){
  const dir=runDir(root),ignore=path.join(dir,'.gitignore');fs.mkdirSync(dir,{recursive:true,mode:0o700});
  if(!fs.existsSync(ignore))fs.writeFileSync(ignore,'*\n');put(path.join(dir,'state.json'),state);
}
export const log=(root,row)=>fs.appendFileSync(path.join(runDir(root),'log.jsonl'),JSON.stringify({at:new Date().toISOString(),...row})+'\n',{mode:0o600});
export const alive=pid=>{if(!pid)return false;try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}};
// 通配写法只看前面确定的目录
export const relative=(root,p)=>{const r=path.isAbsolute(p)?path.relative(root,p):p,i=r.search(/[*?{[]/);return i<0?r:r.slice(0,i).replace(/[^/]*$/,'')||'.';};
const norm=p=>path.posix.normalize(p.replaceAll('\\','/')).replace(/^\.\//,'').replace(/\/+$/,'')||'.';
export const overlap=(a=[],b=[])=>a.some(x=>b.some(y=>{const p=norm(x),q=norm(y);return p==='.'||q==='.'||p===q||p.startsWith(q+'/')||q.startsWith(p+'/');}));
