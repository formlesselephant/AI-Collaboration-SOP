// Ensemble：主会话自己开子任务、收回、核对、接着做；另含压缩后提醒。
// 同一个文件在主会话和子任务里都会加载，靠环境变量区分角色。
import {leader} from './leader.js';
import {child} from './child.js';
import {reread} from './reread.js';
export default pi=>{
  if(process.env.ENSEMBLE_TASK){if(!globalThis.ensembleChild){globalThis.ensembleChild=true;child(pi);}return;}
  reread(pi);leader(pi);
};
