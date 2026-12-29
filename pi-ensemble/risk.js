// 认出敏感或高风险的操作，交给用户确认。先把命令拆成一段段再判断，免得漏掉后半句，也免得把引号里的文字当命令。
// 只认常见写法，是防误操作的提醒，不是安全沙箱。
import fs from 'node:fs';import {spawnSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';
export const KINDS={delete:'delete content that is hard to recover',commit:'commit code',publish:'push or publish',send:'send data out',secret:'touch secrets',outside:'access files outside the project',system:'change the global environment',kill:'stop programs by name, which may include yours',hook:'change Git hooks, which run by themselves later',run:'run downloaded code'}; // 另有 record：改 Ensemble 的设置或记录，子任务一律不能做，不进确认流程
const real=p=>{let d=p,rest='';for(;;){try{return path.join(fs.realpathSync(d),rest);}catch{const up=path.dirname(d);if(up===d)return p;rest=path.join(path.basename(d),rest);d=up;}}};
const expand=(p,cwd)=>path.resolve(cwd,p.replace(/^(~|\$HOME|\$\{HOME\})(?=\/|$)/,os.homedir()));
const inside=(p,d)=>p===d||p.startsWith(d+path.sep),TMP=[os.tmpdir(),'/tmp'].map(real);
const temp=f=>TMP.some(d=>inside(f,d)&&f!==d),outside=(f,root)=>!inside(f,real(root))&&!TMP.some(d=>inside(f,d));
const SECRET=/^(\.env(?!\.(example|sample|template)$)(\.[\w-]+)?|id_(rsa|ed25519|ecdsa)|.+\.(pem|p12|key)|credentials(\.json)?|auth\.json|\.netrc|\.npmrc)$/;
const secret=(p,cwd)=>SECRET.test(path.basename(p))&&(cwd===null||fs.existsSync(expand(p,cwd)));
const REBUILT=/^(node_modules|dist|build|out|target|coverage|__pycache__|\.next|\.turbo|\.cache|\.pytest_cache)$/; // 能重新生成的目录
const rebuilt=(f,root)=>inside(f,real(root))?path.relative(real(root),f).split(path.sep).some(x=>REBUILT.test(x)):REBUILT.test(path.basename(f));

const WIDE=['/opt','/usr/local'].map(real),HOOK=/(^|\/)\.git\/hooks(\/|$)/; // 影响整台电脑的目录；以后会自动运行的脚本
// 子任务自己刚建的临时东西：目录和里面的都在它开始后才有，在项目内，没有被 Git 跟踪，别的任务也没在用。有一条认不准就当作不是
const stat=f=>{try{return fs.lstatSync(f);}catch(e){if(e.code==='ENOENT')return null;throw e;}};
function untracked(dir,names){
  const r=spawnSync('git',['-c','core.fsmonitor=false','--literal-pathspecs','-C',dir,'ls-files','-z','--',...names],{timeout:5000,encoding:'utf8'});if(r.status===0)return!r.stdout;
  for(let d=dir;;d=path.dirname(d)){if(stat(path.join(d,'.git')))return false;if(d===path.dirname(d))return true;} // 根本不是 Git 项目
}
function own(p,dirs,root,{since,free,moves}){
  if(!since||moves||dirs.includes(null)||/[$`{}[\]~\\]|\.\./.test(p)||/[*?]/.test(path.dirname(p)))return false;
  const top=real(root),fresh=s=>s.birthtimeMs>=since;let seen=0;
  const all=f=>{const s=stat(f);if(!s)return true;if(++seen>10000||!fresh(s))return false;return!s.isDirectory()||fs.readdirSync(f).every(n=>all(path.join(f,n)));};
  try{return dirs.every(d=>{ // cd 可能没成功，所以去过的目录都按同样标准看
    const here=stat(d);if(!here)return true;if(!here.isDirectory())return false; // 目录还没有，里面也没什么可丢的
    const raw=path.resolve(d,p),dir=real(path.dirname(raw)),name=path.basename(raw),full=path.join(dir,name),wild=/[*?]/.test(name);
    if(!inside(dir,top)||full===top||path.relative(top,full).split(path.sep).includes('.git'))return false;
    const home=stat(dir);if(!home)return true;
    const re=wild&&new RegExp('^'+name.replace(/[.+^()|]/g,'\\$&').replaceAll('*','.*').replaceAll('?','.')+'$','s'),names=wild?fs.readdirSync(dir).filter(n=>re.test(n)):[name],hits=names.map(n=>[n,stat(path.join(dir,n))]).filter(x=>x[1]);
    if(!hits.length)return true; // 还没有这个东西，没什么可丢的
    if((wild||hits.some(([,s])=>!s.isDirectory()))&&!(dir!==top&&fresh(home)))return false; // 删文件或用通配时，所在目录也得是新建的
    return hits.length<=500&&hits.every(([n,s])=>!s.isSymbolicLink()&&free(path.relative(top,path.join(dir,n)))&&all(path.join(dir,n)))&&untracked(dir,hits.map(x=>x[0]));
  });}catch{return false;}
}

const base=w=>path.basename(w??''),SHELL=/^(ba|z|da)?sh$/,isShell=w=>SHELL.test(base(w));
// 找 $( 对应的右括号、双引号的结尾；找不到就算到末尾，宁可多看
function close(t,i){for(let n=1;i<t.length;i++){const c=t[i];if(c==='\\')i++;else if(c==="'"){i=t.indexOf("'",i+1);if(i<0)break;}else if(c==='"')i=quoted(t,i+1);else if(c==='(')n++;else if(c===')'&&!--n)return i;}return t.length;}
function quoted(t,i){for(;i<t.length&&t[i]!=='"';i++){if(t[i]==='\\')i++;else if(t[i]==='$'&&t[i+1]==='(')i=close(t,i+2);}return i;}
const tick=(t,i)=>{while(i<t.length&&t[i]!=='`')i+=t[i]==='\\'?2:1;return Math.min(i,t.length);};
// 拆成若干段：一串词是一条命令，一个字符串是另要检查的脚本（$(…)、<(…) 里的、喂给 shell 的 here-doc）。其他 here-doc 正文跳过。
// {op} 是分隔符，scan 靠它判断现在可能在哪些目录。
// 喂给 shell 的正文先存进 bodies，原处留一个 \0 序号 \0，拆到那条命令时再放回，前后的 cd 才不会算错
// keep：变量引用留着标记，scan 要靠它算值；不要就还原成原文
const VAR=/\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)(?::?\?[^}$`]*)?\})/y,TOKEN=/\x02(\w+)\x02([^\x03]*)\x03/g,plain=w=>w.replace(TOKEN,(_,n,o)=>o);
function split(src,bodies,keep){
  const parts=[],fed=parts.fed=new Set(),ref=i=>{VAR.lastIndex=i;const m=VAR.exec(text);return m&&{end:VAR.lastIndex-1,mark:`\x02${m[1]??m[2]}\x02${m[0]}\x03`};}; // fed：哪几段是喂给另一个 shell 的
  const text=src.replace(/(?<!<)<<-?\s*\\?(['"]?)([^\s'"\\;&|<>()]+)\1([^\n]*)\n([\s\S]*?)\n\s*\2(?=\n|$)/g,(_,q,tag,tail,body,at)=>(src.slice(src.lastIndexOf('\n',at)+1,at)+tail).split(/[\s|;&()"'`]+/).some(isShell)?`\0${bodies.push(body)-1}\0${tail}`:tail).replace(/\\\n/g,' ');
  let words=[],w=null,piped=false,joined=false,subs=[],held=[];const word=()=>{if(w!==null)words.push(keep?w:plain(w));w=null;};
  const end=()=>{word();if(words.length){Object.assign(words,{piped,subs});piped=false;parts.push(words);}for(const h of held){fed.add(parts.length);parts.push(h);}words=[];subs=[];held=[];};
  const mark=op=>{end();parts.push({op});joined=false;};
  const sub=(from,to)=>{const s=text.slice(from,to);parts.push(s);subs.push(s);return to;};
  const inner=j=>{const two=text[j]==='$'&&text[j+1]==='(';if(two)return sub(j+2,close(text,j+2));if(text[j]==='`')return sub(j+1,tick(text,j+1));}; // 命令里套的命令，返回它的结尾
  for(let i=0;i<text.length;i++){
    const c=text[i],n=text[i+1];
    if(c==='\0'){const j=text.indexOf('\0',i+1);word();held.push(bodies[text.slice(i+1,j)]);i=j;}
    else if(c==="'"){const j=text.indexOf("'",i+1),e=j<0?text.length:j;w=(w??'')+text.slice(i+1,e);i=e;}
    else if(c==='"'){
      let j=i+1,s='';
      while(j<text.length&&text[j]!=='"'){
        const e=inner(j),v=text[j]==='$'&&ref(j);if(e!==undefined){s+='$()';j=e+1;}
        else if(v){s+=v.mark;j=v.end+1;}
        else{if(text[j]==='\\')j++;s+=text[j]??'';j++;}
      }
      w=(w??'')+s;i=j;
    }
    else if(c==='\\'){w=(w??'')+(n??'');i++;}
    else if(c==='$'&&ref(i)){const v=ref(i);w=(w??'')+v.mark;i=v.end;}
    else if(c==='#'&&w===null){while(i+1<text.length&&text[i+1]!=='\n')i++;}
    else if(text.startsWith('<<<',i)){word();words.push('<<<');i+=2;}
    else if((c==='<'||c==='>')&&n==='('){i=sub(i+2,close(text,i+2));w=(w??'')+'$()';}
    else if(c==='>'||c==='<'){if(/^\d$/.test(w??''))w=null;word();if(n==='&'){i++;while(/[\d-]/.test(text[i+1]??''))i++;}else{while(text[i+1]==='>')i++;if(c==='>')words.push('>');}}
    else if(c==='&'&&n==='>')continue;
    else if(c==='$'&&n==='('||c==='`'){i=inner(i);w=(w??'')+'$()';}
    else if(c==='|'){if(n==='|'){mark('||');i++;}else{end();piped=true;if(n==='&')i++;}joined=true;}
    else if(c==='&'&&n==='&'){end();i++;joined=true;}
    else if(c==='\n'&&joined&&!words.length&&w===null)continue; // && 后面换行，还是同一串
    else if(';&\n()'.includes(c))mark(c==='\n'?';':c);
    else if(/\s/.test(c))word();else w=(w??'')+c;
  }
  end();return parts;
}
const has=(a,...x)=>a.some(v=>x.includes(v)),flag=(a,re)=>a.some(v=>re.test(v)),rest=a=>a.filter(v=>!v.startsWith('-'));
// 选项的值：-o f、-of、-sSLo f、--output f、--output=f
const opt=(a,short,...long)=>a.flatMap((v,i)=>{const m=v.match(new RegExp(`^-[A-Za-z]*?${short}(.*)$`));if(m)return[m[1]||a[i+1]];const l=long.find(x=>v===x||v.startsWith(x+'='));return l?[v===l?a[i+1]:v.slice(l.length+1)]:[];}).filter(v=>v&&v!=='-');
function git(a,exists){
  let i=0;while(a[i]?.startsWith('-'))i+=['-C','-c','--git-dir','--work-tree'].includes(a[i])?2:1;const op=a[i],x=a.slice(i+1);
  if(has(a.slice(0,i),'--help','-h','--version')||has(x,'--help')||x.length===1&&x[0]==='-h')return null; // 只是看帮助
  if(op==='push')return'publish';if(['commit','merge','rebase','cherry-pick','revert','am'].includes(op))return'commit';
  if(op==='tag')return has(x,'-d','--delete')?'delete':!flag(x,/^(-l|--list|-n\d*|-v|--verify|--contains|--points-at|--merged|--no-merged)/)&&rest(x).length?'commit':null;
  if(op==='config'){const r=rest(x),verb=/^(get|list|set|unset|edit|rename-section|remove-section)$/.test(r[0])?r.shift():'',read=/^(get|list)$/.test(verb)||flag(x,/^(--get.*|--list|-l)$/);if(read||!verb&&r.length<2&&!flag(x,/^--(unset|add|replace)/))return null;
    return has(x,'--global','--system')?'system':r.some(v=>/^core\.hookspath$/i.test(v))?'hook':null;}
  const force=flag(x,/^(-\w*f\w*|--force|--discard-changes)$/);
  if(op==='clean')return flag(x,/^(-\w*n\w*|--dry-run)$/)?null:'delete';if(op==='reset')return has(x,'--hard')?'delete':null;
  if(op==='rm')return force&&!has(x,'--cached','-n','--dry-run')?'delete':null;
  if(op==='checkout')return force||has(x,'--','.')||!has(x,'-b','-B','--orphan')&&(rest(x).length>1||rest(x).some(exists))?'delete':null; // 带文件就是覆盖，只有分支名是切换
  if(op==='switch')return force?'delete':null;
  if(op==='restore')return flag(x,/^(--staged|-S)$/)&&!flag(x,/^(--worktree|-W)$/)?null:'delete';
  if(op==='branch')return has(x,'-D')||force&&has(x,'-d','--delete')?'delete':null;if(op==='stash')return has(x,'drop','clear')?'delete':null;
  return op==='worktree'&&x[0]==='remove'&&force?'delete':null;
}
function sends(cmd,a){
  if(['ssh','scp','sftp','nc','telnet'].includes(cmd))return true;if(cmd==='rsync')return rest(a).some(v=>/^[^/]+:/.test(v));
  if(!['curl','wget','http','https'].includes(cmd))return false;
  const data=flag(a,/^(-d|-F|-T|--data|--form|--json|--upload-file|--post-|--body-)/)||a.some((v,i)=>/^(-X|--request|--method)$/.test(v)&&!/^(GET|HEAD)$/i.test(a[i+1]??'')||/^(-X|--request=|--method=)(POST|PUT|PATCH|DELETE)$/i.test(v))||cmd.startsWith('http')&&has(a,'POST','PUT','PATCH','DELETE');
  return data&&!a.some(v=>/^(https?:\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])([:/]|$)/.test(v));
}
// 外面包一层的命令：哪些选项带值，命令前还有几个参数，哪个选项换目录
const WRAP={sudo:[/^(-\w*[ugpCrtTUDR]|--(user|group|prompt|close-from|role|type|command-timeout|other-user|chdir|chroot|host))$/,0,'D'],timeout:[/^(-s|-k|--signal|--kill-after)$/,1],gtimeout:[/^(-s|-k|--signal|--kill-after)$/,1],nice:[/^-n$/,0],caffeinate:[/^-[tw]$/,0],env:[/^(-u|-C|-P|--unset|--chdir)$/,0,'C'],stdbuf:[/^-[ioe]$/,0],time:[/^-[of]$/,0],exec:[/^-a$/,0],xargs:[/^(-[nIPLdaEsJRS]|--(arg-file|delimiter|max-args|max-procs|max-chars))$/,0],nohup:[/^$/,0],setsid:[/^$/,0],command:[/^$/,0],builtin:[/^$/,0]};
function unwrap(w){
  let sys=false,fed=false,mix=false,dir;
  for(;;){
    const name=base(w[0]);
    if(/^\w+=/.test(w[0]??'')){w=w.slice(1);continue;}
    if(/^(if|then|elif|else|do|while|until|coproc|function|[!{}])$/.test(w[0]??'')){mix=true;w=w.slice(w[0]==='function'?2:1);continue;}
    if(!Object.hasOwn(WRAP,name))return{words:w,sys,fed,mix:mix||/^(for|case|select|fi|done|esac)$/.test(w[0]??''),dir};
    if(name==='command'&&/^-\w*[vV]/.test(w[1]??''))return{words:[]}; // 只是查有没有这个命令
    if(name==='sudo')sys=true;if(name==='xargs')fed=true;const[takes,skip,cd]=WRAP[name];w=w.slice(1);
    while(w[0]?.startsWith('-')){if(cd)dir=opt(w.slice(0,2),cd,'--chdir')[0]??dir;w=w.slice(takes.test(w[0])?2:1);}
    w=w.slice(skip);
  }
}
const fetches=p=>Array.isArray(p)&&['curl','wget'].includes(base(unwrap(p).words[0]));
// 第一个参数是要找的文字、不是路径的命令：[值不是路径的选项, 已经给出文字的选项, 带两个值的选项]
const GREP=[/^(-\w*[mABCdDe]|--(max-count|context|after-context|before-context|regexp|include|exclude|exclude-dir))$/,/^(-\w*[ef]|--(regexp|file)(=.*)?)$/];
const FIND={grep:GREP,egrep:GREP,rg:[/^(-\w*[mABCegtTjrMd]|--(max-count|context|after-context|before-context|regexp|glob|iglob|type|type-not|threads|replace|max-columns|max-depth|sort))$/,/^(-\w*[ef]|--(regexp|file)(=.*)?|--files)$/],sed:[/^(-\w*e|--expression)$/,/^(-\w*[ef]|--(expression|file)(=.*)?)$/],awk:[/^-[Fv]$/,/^(-f|--file(=.*)?)$/],jq:[/^--indent$/,/^(-f|--from-file)$/,/^--(arg|argjson)$/],perl:[/^-\w*[eE]$/,/^-\w*[eE]$/]};
function operands([one,given,two],a){
  const out=[];let got=flag(a,given);
  for(let i=0;i<a.length;i++){const v=a[i];if(v==='>')out.push(v,a[++i]??'');else if(one.test(v))i++;else if(two?.test(v))i+=2;else if(v.startsWith('-'))out.push(v);else if(v&&!got)got=true;else if(v)out.push(v);}
  return out;
}
// find -exec 后面是不是删除，含 sh -c 里的
const removes=w=>{const{words}=unwrap(w),c=base(words[0]),a=words.slice(1);if(c==='rm'||c==='shred')return true;const i=a.findIndex(v=>/^-\w*c$/.test(v))+1;return isShell(c)&&i>0&&inScript(a[i]??'');},inScript=s=>split(s,[]).some(x=>typeof x==='string'?inScript(x):Array.isArray(x)&&removes(x));
// 动到全局的 pip（装或卸）：不在虚拟环境里，也没有指定装到项目内的目录
function globalPip(words,cwd,root,active){
  const cmd=base(words[0]),a=words.slice(1),uv=cmd==='uv',m=a.indexOf('-m');let x;
  if(/^pip[\d.]*$/.test(cmd))x=a;else if(/^python[\d.]*$/.test(cmd)&&m>=0&&a[m+1]==='pip')x=a.slice(m+2);else if(uv&&a[0]==='pip')x=a.slice(1);else return false;
  if(!has(rest(x).slice(0,2),'install','uninstall')||has(x,'--help','-h','--dry-run'))return false;
  const file=p=>cwd===null&&!path.isAbsolute(p)||p.includes('$')?null:expand(p,cwd??root),here=p=>{const f=file(p);return!!f&&!outside(real(f),root);};
  const env=p=>{const f=file(p);return!!f&&([f,path.dirname(path.dirname(f))].some(d=>fs.existsSync(path.join(d,'pyvenv.cfg')))||/(^|\/)bin\/[^/]+$/.test(p)&&!fs.existsSync(f)&&here(p));}; // 还不存在的，多半是同一条命令里刚建
  const to=opt(x,'t','--target')[0],py=opt(x,'p','--python')[0];if(to&&here(to))return false;if(py)return!env(py);
  if(uv)return has(x,'--system','--break-system-packages'); // uv 默认只装进虚拟环境
  return words[0].includes('/')?!env(words[0]):!active&&!process.env.VIRTUAL_ENV;
}
// 命令可能在哪些目录里跑：dirs 是现在可能在的，seen 是到过的，null 是认不出的。删除要在每个可能的目录里都没问题才不问
const into=(d,to)=>/\$(?!HOME|\{HOME\})/.test(to)||to==='-'||d===null&&!/^([~/]|\$)/.test(to)?null:expand(to,d??'/');
const join=(a,b)=>{const s=[...new Set([...a,...b])];return s.length>64?[null]:s;},move=(dirs,to)=>join(dirs.map(d=>into(d,to)),[]);
// 这条命令会换到哪里：路径；true 是回到去过的某处；不换就是 undefined
function goes(x){
  const{words}=unwrap(x),cmd=base(words[0]),a=words.slice(1);
  if(cmd==='cd')return a.find(v=>!/^-./.test(v))??'~';if(cmd==='pushd')return a.find(v=>!/^[-+]/.test(v))??true;
  return cmd==='popd'?true:cmd==='eval'&&/\b(cd|pushd)\b/.test(a.join(' '))?'-':undefined;
}
function judge(raw,root,cwd,found,chain,bodies,dirs,seen){
  const{words,sys,fed:piped,dir}=unwrap(raw),back=cwd;if(!words.length)return back;
  const cmd=base(words[0]),a=words.slice(1),add=k=>{if(k){found.add(k);raw.hit=true;}},from=(p,d)=>d===null&&!/^([~/]|\$)/.test(p)?null:real(expand(p,d??root)),at=p=>from(p,cwd);
  const go=d=>{if(d==='-')return null;if(/\$(?!HOME|\{HOME\})/.test(d)){found.kept=true;return null;}const to=expand(d,cwd??root),f=real(to);if(outside(f,root)){add('outside');found.out.add(f);}return to;}; // 进到项目外就问，后面的相对路径才不会漏；去了哪里算不出来，放行过的工作树也照旧问
  if(sys)add('system');if(dir!==undefined){cwd=go(dir);dirs=move(dirs,dir);seen=join(seen,dirs);}
  if(cmd==='popd')return found.stack.length?found.stack.pop():cwd;
  if(cmd==='pushd'){found.stack.push(cwd);if(!a.some(v=>!/^[-+]/.test(v)))return cwd;}
  if(cmd==='ln')found.links=true;
  if(cmd==='cd'||cmd==='pushd')return go(a.find(v=>!/^-./.test(v))??'~');
  const look=s=>scan(s,root,cwd,found,bodies,dirs,seen),targets=a.filter((_,i)=>a[i-1]==='>'),bare=a.filter((v,i)=>v!=='>'&&a[i-1]!=='>');
  // 现下载现运行：管道喂给解释器，或 bash -c "$(curl …)"、bash <(curl …)、eval、source
  const down=raw.subs?.some(s=>split(s,bodies).some(fetches)),holds=s=>down&&!!s?.includes('$()'),fed=chain.some(fetches);
  if(cmd==='eval'){look(a.join(' '));if(holds(a.join(' ')))add('run');}
  if((cmd==='source'||cmd==='.')&&holds(a[0]))add('run');
  if(isShell(cmd)){
    const i=a.findIndex(v=>/^-\w*c$/.test(v))+1,h=a.indexOf('<<<')+1;if(i)look(a[i]??'');if(h)look(a[h]??'');
    if(holds(i?a[i]:h?a[h]:rest(bare)[0])||fed&&!i&&(!rest(bare).length||flag(bare,/^-\w*s\w*$/)))add('run');
    const before=raw.piped?unwrap(chain.at(-1)??[]).words:[];
    if(['echo','printf'].includes(base(before[0]))){let t=before.slice(1);while(t[0]?.startsWith('-'))t=t.slice(1);look(t.join(' ').replaceAll('\\n','\n'));}
  }
  if(fed&&/^(python[\d.]*|node|perl|ruby|osascript)$/.test(cmd)&&bare.every(v=>v==='-'||v==='-u'))add('run');
  // 递归删除，或用通配一次删多个；全是能重新生成的、临时目录里的或子任务自己刚建的就不问
  // 同一条命令里先建过链接，路径可能通到别处，也问
  const loose=p=>!p.includes('$')&&!(found.links&&/[/*?]/.test(p))&&dirs.every(d=>{const f=from(p,d);return!!f&&(rebuilt(f,root)||temp(f));}),mine=p=>{const yes=!!found.mine&&own(p,seen,root,found.mine);if(yes)found.own.push(p);return yes;};
  if(cmd==='rm'&&(flag(a,/^(-\w*[rR]\w*|--recursive)$/)||rest(bare).some(p=>/[*?]/.test(p)))&&!(rest(bare).length&&rest(bare).every(p=>loose(p)||mine(p))))add('delete');
  if(cmd==='find'&&(has(a,'-delete')||a.some((v,i)=>{if(!/^-(exec|ok)(dir)?$/.test(v))return false;const e=a.findIndex((x,j)=>j>i&&(x===';'||x==='+'));return removes(a.slice(i+1,e<0?undefined:e));})))add('delete');if(cmd==='shred'||piped&&removes(words))add('delete'); // xargs 删什么要运行时才知道
  if(cmd==='rsync'&&flag(a,/^--(del|delete(-\w+)*)$/)&&!flag(a,/^(-\w*n\w*|--dry-run)$/)&&!loose(rest(bare).at(-1)??''))add('delete');
  if((cmd==='pkill'||cmd==='killall'&&!has(a,'-l','--list'))&&!has(a,'-0','--help','-V','--version'))add('kill');
  if((cmd==='source'||cmd==='.')&&/(^|\/)activate$/.test(a[0]??'')||cmd==='conda'&&a[0]==='activate'&&a[1]&&a[1]!=='base')found.venv=true;if(cmd==='deactivate')found.venv=false;
  if(globalPip(words,cwd,root,found.venv))add('system');
  if(cmd==='git'){let d=cwd,i=0;for(;a[i]?.startsWith('-');i++)if(a[i]==='-C'){const f=from(a[++i]??'',d);d=f;}else if(a[i]==='-c')i++;add(git(bare,p=>{const f=from(p,d);return!!f&&fs.existsSync(f);}));
    if(['checkout','restore'].includes(a[i])&&!(a[i]==='restore'&&has(a,'--staged','-S')&&!has(a,'--worktree','-W'))&&rest(bare).some(p=>{const f=from(p,d);return f&&f!==real(root)&&(inside(path.join(real(root),'.pi/ensemble.json'),f)||inside(f,path.join(real(root),'.pi/ensemble')));}))add('record');} // 点名还原插件设置，也算改设置
  if(['npm','pnpm','yarn','bun','cargo','twine','gem','poetry'].includes(cmd)&&has(a.slice(0,2),'publish','upload','push')||cmd==='docker'&&(a[0]==='push'||a[0]==='image'&&a[1]==='push'))add('publish');
  if(['gh','glab'].includes(cmd)){const write=a.some((v,i)=>/^(-X|--method)$/.test(v)&&!/^GET$/i.test(a[i+1]??'')||/^-X(?!GET)./.test(v)||/^(-f|-F|--field|--raw-field|--input)/.test(v));if(a[0]==='api'?write&&!a.some((v,i)=>/^(-X|--method)$/.test(v)&&/^GET$/i.test(a[i+1]??'')):['create','edit','merge','delete','close','reopen','comment','review','upload','run','rerun','cancel','sync','fork','rename','archive','set'].includes(a[1]))add('publish');}
  if(['npm','pnpm','yarn'].includes(cmd)&&has(a,'-g','--global','global')&&has(a,'i','install','add','remove','uninstall','update')||cmd==='brew'&&['install','uninstall','upgrade','remove','tap'].includes(a[0])||cmd==='launchctl'&&!['list','print'].includes(a[0])||cmd==='crontab'&&!has(a,'-l')||cmd==='defaults'&&['write','delete'].includes(a[0]))add('system');
  if(sends(cmd,a))add('send');
  // 路径：这些命令的参数多半不是本机路径，只挑出是路径的
  let args=a,saved=[];
  if(Object.hasOwn(FIND,cmd))args=operands(FIND[cmd],a);
  if(cmd==='curl')saved=opt(a,'o','--output');if(cmd==='wget')saved=opt(a,'O','--output-document');
  if(['echo','printf','gh','glab','docker'].includes(cmd))args=targets;
  if(cmd==='git')args=targets.concat(a.filter((_,i)=>a[i-1]==='-C'));
  if(['curl','wget','http','https'].includes(cmd)){
    const files=a.map((v,i)=>v.match(/^(?:-[dFH]|--[\w-]+=)?(?:[\w.\[\]-]*=)?@([^;]+)/)?.[1]??(/^(-F|--form)$/.test(a[i-1]??'')?v.match(/=<([^;]+)/)?.[1]:a[i-1]==='--data-urlencode'?v.match(/^[\w.-]+@(.+)/)?.[1]:undefined)); // 发出去的文件：-d @f、-F a=@f
    args=targets.concat(saved,files.filter(Boolean),cmd==='curl'?[...opt(a,'K','--config'),...opt(a,'T','--upload-file')]:cmd==='wget'?opt(a,'i','--input-file','--post-file','--body-file'):[]);
  }
  const plain=rest(args),conf=path.join(real(root),'.pi/ensemble.json'),writes=[...targets,...saved,...(cmd==='cp'?plain.slice(-1):['rm','mv','tee','truncate'].includes(cmd)||cmd==='sed'&&flag(a,/^-i/)?plain:[])];
  const gone=cmd==='rm'?plain:cmd==='mv'?plain.slice(0,-1):[]; // 连同上级目录一起删掉或移走，也算
  if(writes.some(p=>{const f=at(p);return f&&(f===conf||inside(f,path.join(real(root),'.pi/ensemble')));})||gone.some(p=>{const f=at(p);return f&&inside(conf,f);}))add('record');
  if(['rm','unlink'].includes(cmd)&&(piped||plain.some(p=>{const f=at(p);return(!f||outside(f,root))&&!loose(p);})))found.kept=true; // kept：放行过也照旧问。删项目外的东西，哪怕只删一个文件，也每次都问
  const goal=rest(bare),puts=[...writes,...(['cp','ln','install','rsync','ditto'].includes(cmd)?goal.slice(-1):['mkdir','touch','chmod','chown'].includes(cmd)?goal:[]),...(cmd==='tar'&&(flag(a,/^(-\w*x\w*|--extract|--get)$/)||/^\w*x\w*$/.test(a[0]??''))?opt(a,'C','--directory'):cmd==='unzip'?opt(a,'d'):[])];
  for(const p of puts){const f=at(p);if(f&&WIDE.some(d=>inside(f,d))&&outside(f,root))add('system');if(HOOK.test(p)||f&&HOOK.test(f))add('hook');}
  for(const v of args){
    const p=v.replace(/^--?[\w-]+=/,'');if(!p||p==='>'||p.startsWith('-')||p.length>1000)continue;if(!/\s/.test(p)&&secret(p,cwd))add('secret');
    if(/^(~|\$HOME|\$\{HOME\})(\/|$)|^\/(Users|home|etc|root|Volumes|Library|private)(\/|$)|(^|\/)\.\.(\/|$)/.test(p)){const f=at(p);if(f&&outside(f,root)){add('outside');found.out.add(f);}}
    else if(cwd!==null&&outside(real(cwd),root)){const f=at(p);if(f&&outside(f,root))found.out.add(f);} // 已经在项目外了，相对路径也记下，trees 才认得出碰了哪里
  }
  return back;
}
// ---- 变量：先算出它可能是哪些值，再拿每个值各判断一遍 ----
// 一个变量对应一组可能的值；null 是算不准，照原文留着 $X，删除因此照旧会问；FAIL 是 mktemp 没成功，值是空的，只用来判断删除。可以多算，不能少算
const NONE=[null],MANY=32,FAIL='\x02',MKTEMP=path.join(TMP[0],'mktemp.XXXX'),both=(a,b)=>new Map([...new Set([...a.keys(),...b.keys()])].map(n=>[n,new Set([...a.get(n)??NONE,...b.get(n)??NONE])]));
const LEAD=/^(if|then|elif|else|do|while|until|[!{}])$/,DECL=/^(export|declare|typeset|local|readonly)$/,ASSIGN=/^([A-Za-z_]\w*)(\+?)=([\s\S]*)$/;
const bare=w=>{w=w.filter((v,i)=>v!=='>'&&w[i-1]!=='>');while(LEAD.test(w[0]??''))w=w.slice(1);return w;};
// 只是赋值的命令：给出每个变量名和等号后面的内容；odd 是值会被改写的写法（-i、+= 等）
function assigns(x){
  let w=bare(x),odd=false,decl=false;if(DECL.test(w[0]??'')){decl=true;w=w.slice(1);while(w[0]?.startsWith('-')){odd||=!/^-[xrg]+$/.test(w[0]);w=w.slice(1);}w=w.filter(v=>ASSIGN.test(v));}
  const m=w.map(v=>v.match(ASSIGN));return m.length&&m.every(Boolean)?m.map(([,name,plus,value])=>({name,value,decl,odd:odd||!!plus})):[];
}
// 会在别处悄悄改变量的命令：之后什么都不敢算准
const wild=w=>{const c=base(w[0]),a=w.slice(1);return/^(eval|source|\.|trap|alias|unalias)$/.test(c)||(DECL.test(c)||/^(read|unset|mapfile|readarray|getopts|let)$/.test(c))&&a.some(v=>/^[^=]*\$/.test(v))||c==='printf'&&!!a[0]?.startsWith('-v');};
// 这个名字在命令里只以“赋值”和“取值”两种样子出现，而且每处赋值都认得，才算得准；read、unset、+=、数组、${X:=…} 等都不算。只读的（改不动）和 PWD 这类由 bash 自己改的，赋过值也不算
function settled(text,cmds){
  const seen=new Map(),count=new Map(),ifs=/(?<!\w)IFS(?!\w)/.test(text),fixed=/(?<!\w)readonly(?!\w)|(declare|typeset|local|export)\s+-\w*r/.test(text);for(const x of cmds)for(const{name}of assigns(x))count.set(name,(count.get(name)??0)+1);
  return n=>{if(!seen.has(n)){const at=text.match(new RegExp(`(?<![\\w$])${n}=`,'g'))?.length??0,odd=new RegExp(`(?:^|[\\s("';,&|])${n}(?!\\w)(?!=(?!\\())|\\$\\{[#!]?${n}(?!\\w)(?!\\}|:?\\?)|\\(\\([^)]*(?<!\\w)${n}(?!\\w)`).test(text);seen.set(n,{ok:!ifs&&!odd&&at===(count.get(n)??0)&&!(fixed&&at>1)&&!(at&&/^(PWD|OLDPWD|HOME|UID|EUID|PPID|RANDOM|SECONDS|LINENO|_|BASH.*)$/.test(n)),count:at});}return seen.get(n);};
}
// 把一条命令里的变量换成可能的值；同一个变量在各处取同一个值。组合太多就不换
function fill(x,values){
  const names=[...new Set(x.flatMap(w=>[...w.matchAll(TOKEN)].map(m=>m[1])))];let picks=[new Map()];
  for(const n of names){const v=[...values(n)].sort((a,b)=>(a===null)-(b===null));if(picks.length*v.length>MANY)return[Object.assign(x.map(plain),{raw:true})];picks=picks.flatMap(p=>v.map(y=>new Map(p).set(n,y)));}
  return picks.flatMap(p=>{
    const fail=names.some(n=>p.get(n)===FAIL),put=w=>w.replace(TOKEN,(_,n,o)=>p.get(n)===FAIL?'':p.get(n)??o),known=w=>[...w.matchAll(TOKEN)].some(m=>p.get(m[1])!==null),full=x.flatMap(w=>{const v=put(w);return v||!known(w)?[v]:[];});
    const lost=full.length<x.length,out=[Object.assign(full,{lost,fail})];
    if(x.some(w=>known(w)&&/\s/.test(put(w))))out.push(Object.assign(x.flatMap(w=>known(w)?put(w).split(/\s+/).filter(Boolean):[put(w)]),{lost,fail})); // 没加引号时会按空格拆开；分不清有没有加，两种都判断
    return out;
  });
}
// 等号后面的内容可能是哪些值：[这一串里, 之后]。mktemp 失败时是空的，只有 && 能保证它成功了
function worth(x,{value,decl,odd},values,dirs){
  if(odd)return[NONE,NONE];
  if(value==='$()'&&x.subs?.length===1){
    const sub=split(x.subs[0],[]),w=sub.length===1&&Array.isArray(sub[0])?bare(sub[0]):[];if(w.join(' ')==='pwd')return[dirs,dirs];
    if(w[0]==='mktemp'){const a=w.slice(1),t=opt(a,'t')[0]??'',name=a.filter((v,i)=>!v.startsWith('-')&&a[i-1]!=='-t');if(a.every(v=>!v.startsWith('-')||/^-[dqt]+$/.test(v))&&!(t+name).includes('$')&&!t.includes('/')&&name.length<2){const v=name[0]??MKTEMP;return[decl?[v,FAIL]:[v],[v,FAIL]];}}
    return[NONE,NONE];
  }
  const v=[...new Set(fill([value],values).flatMap(y=>y.raw||y.fail?NONE:y.length===1?[y[0]]:y.length?NONE:['']).map(y=>y===null||/\$/.test(y.replace(/^(\$HOME|\$\{HOME\})(?=\/|$)/,''))?null:y))];return[v,v];
}
// 命中的那一段写回一行，$(…) 里的内容补回去；管道连前面几段一起，才看得出喂了什么
const show=x=>{let n=0;return x.map(v=>/^[\w@%+=:,./~*?$(){}[\]<>!-]+$/.test(v)?v:`'${v}'`).join(' ').replace(/\$\(\)/g,()=>`$(${x.subs?.[n++]??''})`);};
function scan(command,root,cwd,found,bodies=[],dirs=[cwd],seen=dirs,vars=new Map()){
  const parts=split(command,bodies,true),cmds=parts.filter(Array.isArray),raw=new Map(cmds.map(x=>[x,Object.assign(x.map(plain),{piped:x.piped,subs:x.subs})])),outer=[];let chain=[],begin=cwd,maybe=false,from=dirs; // cwd 是最可能在的目录，begin 是这一串命令开始时的
  // 有条件、循环、函数或 case，就不猜走了哪条路：这段脚本里去过的目录全都算
  const mixed=cmds.some(x=>unwrap(raw.get(x)).mix);if(mixed){for(const c of cmds){const x=raw.get(c),to=goes(x);if(typeof to==='string')seen=join(seen,move(seen,to));if(base(unwrap(x).words[0])==='ln')found.links=true;}dirs=seen;}
  // vars 是这一串里的值，later 是这一串之后的：只有每串的第一条一定会执行。start、before 是这一串、这条管道开始前的
  const sure=settled(command,cmds),loops=mixed||/\w\s*\(\s*\)/.test(command);let later=vars,start=vars,before=vars,first=true,met=false,lost=mixed&&cmds.some(x=>wild(bare(raw.get(x))));
  const values=n=>{const v=vars.get(n)??(n==='PWD'&&sure(n).ok?dirs:n==='TMPDIR'&&sure(n).ok&&process.env.TMPDIR?[process.env.TMPDIR]:NONE);return lost?new Set([...v,null]):v;};
  const set=(m,n,...v)=>new Map(m).set(n,new Set(v.flatMap(x=>[...x])));
  for(const[i,x]of parts.entries()){
    if(typeof x==='string')scan(x,root,cwd,found,bodies,dirs,seen,parts.fed.has(i)?undefined:lost?new Map([...vars].map(([n,v])=>[n,new Set([...v,null])])):vars); // 另一个进程，在里面换目录不影响外面；$(…) 里看得到外面的变量，喂给别的 shell 的看不到
    else if(x.op==='('){outer.push([cwd,begin,found.venv,dirs,seen,maybe,vars,later,start]);begin=cwd;maybe=false;later=start=vars;first=true;}
    else if(x.op===')'){if(outer.length)[cwd,begin,found.venv,dirs,seen,maybe,vars,later,start]=outer.pop();first=false;}
    else if(x.op){
      if(x.op==='&'){cwd=begin;later=both(start,later);}else if(x.op===';')begin=cwd;dirs=seen;maybe=x.op==='||'; // 只有 && 能保证前面的 cd 成功了；|| 后面的不一定执行
      vars=later;if(!maybe){start=vars;first=true;}
    }else{
      const back=()=>{if(!x.piped)return;if(dirs!==from)dirs=seen;vars=both(vars,before);later=both(later,before);};if(!x.piped){chain=[];from=dirs;before=later;}back(); // 管道里每一段各跑各的，cd 和赋值不影响别段，也多半不影响后面
      const own=raw.get(x),all=fill(x,values).map(v=>Object.assign(v,{piped:x.piped,subs:x.subs})),stack=found.stack,here=cwd;let hit,free=false;
      for(const v of all){
        const w=unwrap(v).words,c=base(w[0]);if(v.lost&&c==='rm'&&!rest(w.slice(1)).length)continue; // 变量是空的，没有要删的
        const had=v.fail&&new Set(found);
        if(found.mine&&/\$|^(mv|ln)$/.test(c))found.mine.moves=true;
        found.stack=[...stack];cwd=judge(v,root,here,found,chain,bodies,dirs,seen);if(had)for(const k of [...found])if(k!=='delete'&&!had.has(k))found.delete(k);if(v.hit&&(!had||found.has('delete')))hit??=v;free||=wild(bare(v))||wild(bare(own));
      }
      if(all.length>1&&goes(own)!==undefined)cwd=null;chain.push(hit??all[0]);if(hit)found.parts.push(chain.map(show).join(' | '));
      const to=mixed?undefined:goes(all.length===1?all[0]:own);if(to!==undefined){const next=to===true?seen:move(dirs,to);seen=join(seen,next);dirs=maybe?seen:next;}
      met||=unwrap(own).mix;const loop=bare(x);
      if(/^(for|select)$/.test(loop[0])&&loop[2]==='in'){const v=loop.slice(3).flatMap(w=>fill([w],values).flatMap(y=>y.fail?NONE:[...y])).slice(0,MANY);vars=set(vars,loop[1],v,NONE);later=set(later,loop[1],v,NONE);}
      for(const y of assigns(x)){
        const n=y.name,s=sure(n),[now,then]=worth(x,y,values,dirs),fuzzy=!s.ok||loops&&(met||s.count!==1)?NONE:[],cut=maybe||x.piped;
        const old=vars.get(n)??NONE,past=later.get(n)??NONE;vars=set(vars,n,now,fuzzy,cut?old:[]);later=set(later,n,then,fuzzy,cut||!first?past:[]);
      }
      if(free)lost=true;first=false;back();
    }
  }
}
// 只是在等：有较长的 sleep（或循环里 sleep、tail -f），其余都只是看看。做正事的命令，哪怕中间等了一会儿，也不算
const LOOK=/^(sleep|cd|pushd|popd|ls|cat|head|tail|grep|egrep|rg|wc|echo|printf|date|stat|file|du|ps|pgrep|jobs|test|\[|\[\[|true|false|:|for|done|fi|break|sort|uniq|cut|tr|jq|shasum|diff|pwd|clear|awk|find)$/,LONG=10,UNIT={s:1,m:60,h:3600,d:86400};
export function idle(command){
  let wait=0,loop=false;
  const look=s=>split(s,[]).every(x=>{
    if(typeof x==='string')return look(x);if(x.op)return true;if(['while','until','for'].includes(x[0]))loop=true;
    const{words}=unwrap(x),cmd=base(words[0]),a=words.slice(1);if(!words.length)return true;
    if(isShell(cmd)){const i=a.findIndex(v=>/^-\w*c$/.test(v))+1;return i>0&&look(a[i]??'');}
    if(/^python[\d.]*$/.test(cmd)){const m=a[0]==='-c'&&a[1]?.match(/^\s*(?:import time|from time import sleep)\s*;\s*(?:time\.)?sleep\(([\d.]+)\)\s*;?\s*$/);if(m)wait+=+m[1];return!!m;}
    if(cmd==='sleep')for(const v of a){const m=v.match(/^([\d.]+)([smhd]?)$/);if(m)wait+=m[1]*UNIT[m[2]||'s']*(loop?LONG:1);}
    if(cmd==='tail'&&flag(a,/^(-\w*[fF]|--follow.*)$/))wait+=LONG;
    if(cmd==='git')return['status','log','diff','show'].includes(rest(a)[0]);if(cmd==='sed')return has(a,'-n')&&!flag(a,/^-i/);
    if(cmd==='find'&&flag(a,/^-(exec|ok|delete|fprint|fls)/))return false;
    return LOOK.test(cmd)&&a.every((v,i)=>v!=='>'||a[i+1]==='/dev/null');
  });
  return look(String(command??'').replaceAll('\0',''))&&wait>=LONG;
}
// 返回命中的全部类别，以及命中的是哪几段；没有就是空。task 只在子任务里给：它何时开始、哪些地方别的任务没在用
export function risk(tool,input,root,cwd=root,task){
  const found=new Set();Object.assign(found,{parts:[],own:[],out:new Set(),stack:[],links:false});if(task)found.mine={...task,moves:/\b(mv|ln)\b|--remove-source-files/.test(String(input.command??''))}; // 同一条命令里先移进来或建链接再删，看不出来，一律问
  if(tool==='bash'||tool==='powershell'){const c=String(input.command??'');scan(c.replace(/[\0\x02\x03]/g,''),root,cwd,found);return{kinds:[...found],what:c,parts:[...new Set(found.parts)],own:found.own,out:found.kept?[]:[...found.out]};}
  const p=input.path??input.file_path;if(typeof p!=='string')return{kinds:[]};
  if(['write','edit'].includes(tool)&&HOOK.test(expand(p,cwd)))found.add('hook');if(secret(p,cwd))found.add('secret');const f=real(expand(p,cwd));if(outside(f,root)){found.add('outside');found.out.add(f);}const r={kinds:[...found],what:`${tool} ${p}`,parts:[`${tool} ${p}`],out:[...found.out]};
  // Only the native single-path read can request reuse. Never infer a tool from display text.
  if(tool==='read'&&input.path===p&&input.file_path===undefined&&r.kinds.join()==='outside'&&
     !/[\x00-\x1f\x7f\u00a0\u202f]/.test(p)&&!/^[@~]/.test(p)&&p===p.trim()&&
     !p.replace(/^(?:\.\.\/)+/,'').split(path.sep).includes('..')&&path.resolve(cwd,p)===f)r.readFile=f;
  return r;
}
// Directory approval is a prompt shortcut, not a sandbox. Never use real()'s missing-path fallback here.
const privateName=/^(?:\.|credentials?(?:\.|$)|auth(?:\.|$)|secrets?(?:\.|$)|tokens?(?:\.|$)|id_(?:rsa|dsa|ecdsa|ed25519)|.*\.(?:pem|key|p12|pfx|jks|kdbx|keystore)$)/i;
export function readScope(root,r,dir){
  const file=r.readFile;
  if(typeof file!=='string'||r.kinds.length!==1||r.kinds[0]!=='outside'||r.out?.length!==1||r.out[0]!==file||
     typeof dir!=='string'||!path.isAbsolute(dir)||path.resolve(dir)!==dir||path.dirname(dir)===dir||
     !inside(file,dir)||file===dir||file.split(path.sep).some(x=>x!=='.worktrees'&&(privateName.test(x)||SECRET.test(x))))return null;
  // A .worktrees container can be an ancestor, never the grant itself or a subtree to sweep.
  if(dir.split(path.sep).at(-1)==='.worktrees'||path.relative(dir,file).split(path.sep).includes('.worktrees'))return null;
  try{
    const home=fs.realpathSync(os.homedir()),project=fs.realpathSync(root);
    if(inside(home,dir)||inside(project,dir)||!outside(dir,project)||fs.realpathSync(dir)!==dir||fs.realpathSync(file)!==file)return null;
    // Do not let a parent grant silently span nested repositories or linked worktrees.
    for(let p=path.dirname(file);p!==dir;p=path.dirname(p)){
      if(p===path.dirname(p))return null;
      try{fs.lstatSync(path.join(p,'.git'));return null;}catch(e){if(e.code!=='ENOENT')return null;}
    }
    const d=fs.lstatSync(dir,{bigint:true}),f=fs.lstatSync(file,{bigint:true});
    if(!d.isDirectory()||!f.isFile()||f.nlink!==1n||d.dev!==f.dev)return null;
    return {dir,key:`${d.dev}:${d.ino}:${d.birthtimeNs}`,fileKey:`${f.dev}:${f.ino}:${f.ctimeNs}`};
  }catch{return null;}
}
// 项目外的这些位置，是不是全在同一个仓库的其他工作树里：是就给出那几个工作树，有一处不是或认不准就是 null
// 工作树里的 .git 和 .pi 不算：前者管着整个仓库，后者可能是别的会话的设置
const say=(dir,...a)=>{const{GIT_DIR,GIT_COMMON_DIR,GIT_WORK_TREE,...env}=process.env,r=spawnSync('git',['-C',dir,...a],{timeout:5000,encoding:'utf8',env});return r.status===0?r.stdout:'';};
export function trees(root,out){
  if(!out?.length||out.length>200)return null;
  const top=real(root),common=d=>{const c=say(d,'rev-parse','--path-format=absolute','--git-common-dir').trim();return c&&real(c);},home=common(top);if(!home)return null;
  const all=say(top,'worktree','list','--porcelain','-z').split('\0\0').map(x=>x.split('\0')).filter(x=>x[0].startsWith('worktree ')&&!x.includes('bare')).map(x=>real(x[0].slice(9)));
  const of=f=>all.filter(d=>inside(f,d)).sort((a,b)=>b.length-a.length)[0],mine=of(top),hit=new Set(); // 工作树可能套着工作树，取最里面的
  for(const f of out){const d=of(f);if(!d||d===mine||path.relative(d,f).split(path.sep).some(x=>/^\.(git|pi)$/i.test(x)))return null;hit.add(d);}
  return[...hit].every(d=>common(d)===home)?[...hit]:null; // 名单可能过时或被改过，再从那一头核一次
}
