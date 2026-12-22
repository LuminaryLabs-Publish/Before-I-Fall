export function createGripController({startingGrip=100,drainPerSecond=9,restRecoveryPerSecond=22}={}) {
 const state={grip:Math.max(0,Math.min(100,startingGrip)),attached:false,surfaceId:null,restTime:0};
 return {
  state,
  attach(id){if(!id||state.grip<=0)return false;state.attached=true;state.surfaceId=id;return true;},
  detach(){state.attached=false;state.surfaceId=null;},
  step(dt,{climbing=false,resting=false,safeGround=false}={}) {
   const d=Math.max(0,Math.min(dt,.05));
   if(state.attached){if(resting){state.grip=Math.min(100,state.grip+restRecoveryPerSecond*d);state.restTime+=d;}else if(climbing)state.grip=Math.max(0,state.grip-drainPerSecond*d);if(state.grip===0)this.detach();}
   else if(safeGround)state.grip=Math.min(100,state.grip+restRecoveryPerSecond*d);
   return {...state,exhausted:state.grip<=0,canLeap:state.attached&&state.grip>0};
  },
  reward(n=28){state.grip=Math.min(100,state.grip+n);return state.grip;},
  checkpoint(){state.grip=100;this.detach();}
 };
}