import {mkdir,writeFile,readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {SceneProject,newBinding} from "nexusengine/kits/simulation/configured-scene-runtime/project";
const manifest=JSON.parse(await readFile("factory/before-i-fall.nexus","utf8"));
const p=new SceneProject();p.create("BEFORE I FALL");const packets={};
function object(type,name,pos,scale,binding={}){const id=p.addObject(type,null,{name,material:"slate",binding:{...newBinding(),...binding}});p.editNode(id,{transform:{translation:pos,rotation:[0,0,0,1],scale}});return id;}
for(let i=0;i<manifest.campaign.length;i++){
 const scene=manifest.campaign[i];if(i)p.addScene(scene.name);const sid=p.sceneId;
 object("box","Foothill ground",[0,-1,0],[24,1,24],{collider:true});
 object("box","Approach ledge",[0,1,8],[5,1,5],{collider:true});
 object("box","Climb face",[0,7,0],[3,14,1],{collider:true});
 object("box","Rest ledge",[0,14,-2],[6,1,4],{collider:true,checkpoint:true});
 object("box","Upper shelf",[3,19,-8],[5,1,5],{collider:true});
 object("sphere","Player",[0,1,12],[.45,.9,.45],{player:true,identity:true,character:true});
 const cam=p.addObject("camera",null,{name:"Follow camera"});p.editNode(cam,{transform:{translation:[9,9,18],rotation:[0,0,0,1],scale:[1,1,1]}});p.editNode(cam,{}, {...newBinding(),camera:true,fov:62});
 const count=scene.id==="valley"?5:8;
 for(let n=0;n<count;n++)object("sphere","Sky shard "+(n+1),[-4+(n%4)*2,3+Math.floor(n/4)*4,-4-Math.floor(n/4)*5],[.22,.22,.22],{collectible:true,points:10});
 object("box","Scene exit",[0,24,-15],[2,3,2],{finish:true,collider:true});
 p.updateMeta(m=>{const s=m.scenes.find(x=>x.id===sid);if(s)s.name=scene.name;m.settings[sid]={seconds:600,goal:10,mode:"proximity",bounds:30,rolling:true,jumping:true,gravity:18,jumpSpeed:8,killY:-24,followCamera:true};m.world={id:"before-i-fall-world",name:"Before I Fall"};});
 packets[scene.id]={...scene,engineData:p.gameData(sid)};
}
const validation=p.validate();if(validation.errors)throw Error(JSON.stringify(validation));
await mkdir("build",{recursive:true});await mkdir("public",{recursive:true});
await writeFile(resolve("build/before-i-fall.studio-project.nexus"),JSON.stringify(p.snapshot(),null,2));
await writeFile("public/campaign-scenes.json",JSON.stringify(packets));
await writeFile("public/campaign-manifest.json",JSON.stringify(manifest));
console.log("Native Nexus Authoring Project generated",p.snapshot().schema,p.meta.scenes.length);
