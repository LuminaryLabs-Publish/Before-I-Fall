export function createCampaign(scenes,storage=globalThis.localStorage){
 const key="before-i-fall-campaign-v1";let save={unlocked:[scenes[0]?.id].filter(Boolean),completed:[],score:0,shards:0,checkpoint:null};
 try{save={...save,...JSON.parse(storage?.getItem(key)||"null")};}catch{}
 const persist=()=>storage?.setItem(key,JSON.stringify(save));
 return {get state(){return structuredClone(save);},current(){return scenes.find(s=>save.unlocked.includes(s.id))||scenes[0];},
 complete(id,reward={}){if(!save.completed.includes(id))save.completed.push(id);const i=scenes.findIndex(s=>s.id===id),next=scenes[i+1];if(next&&!save.unlocked.includes(next.id))save.unlocked.push(next.id);save.score+=reward.score||0;save.shards+=reward.shards||0;persist();return next||null;},
 checkpoint(sceneId,id){save.checkpoint={sceneId,id};persist();},reset(){save={unlocked:[scenes[0]?.id].filter(Boolean),completed:[],score:0,shards:0,checkpoint:null};storage?.removeItem(key);}
 };
}