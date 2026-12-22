import {mountGame} from "nexusengine/kits/simulation/configured-scene-runtime/browser";
import {createCampaign} from "../game/progression/campaign.js";
export function startCampaign(manifest,scenePackets,onState=()=>{}) {
 const campaign=createCampaign(manifest.campaign);let mounted=null,active=null;
 const load=id=>{mounted?.dispose();active=manifest.campaign.find(s=>s.id===id);const packet=scenePackets[id];if(!active||!packet)throw Error("Missing scene packet "+id);
 mounted=mountGame(document.querySelector("#game"),packet.engineData,state=>{onState({...state,scene:active.name,campaign:campaign.state});if(state.status==="won"){const next=campaign.complete(id,{score:state.score,shards:state.collected.length});if(next)load(next.id);}});document.querySelector("#scene-title").textContent=active.name;};
 load(campaign.current().id);return {campaign,dispose(){mounted?.dispose();}};
}