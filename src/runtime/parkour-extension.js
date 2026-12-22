import {createGripController} from "../game/climbing/grip-controller.js";
export function createParkourExtension(scene,{startingGrip=100}={}) {
 const grip=createGripController({startingGrip,drainPerSecond:scene.gripDrain||9,restRecoveryPerSecond:scene.restRecovery||22});
 let dashCooldown=0,grappleCooldown=0,wallRun=0;
 return {grip,step(dt,input={},contact={}) {
  dashCooldown=Math.max(0,dashCooldown-dt);grappleCooldown=Math.max(0,grappleCooldown-dt);
  if(input.gripPressed&&contact.climbableSurface)grip.attach(contact.surfaceId);
  if(input.gripReleased)grip.detach();
  const climbing=grip.state.attached&&(!!input.vertical||!!input.horizontal);
  const g=grip.step(dt,{climbing,resting:grip.state.attached&&!climbing,safeGround:!!contact.safeGround});
  if(input.dash&&dashCooldown===0)dashCooldown=.8;
  if(input.grapple&&contact.grappleAnchor&&grappleCooldown===0)grappleCooldown=1.1;
  wallRun=input.wallRun&&contact.wallRunSurface&&g.grip>0?Math.min(1.8,wallRun+dt):0;
  return {...g,climbing,dashAvailable:dashCooldown===0,grappleAvailable:grappleCooldown===0,wallRunTime:wallRun};
 }};
}