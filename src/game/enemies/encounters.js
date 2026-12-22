export const ENEMIES={
 "ridge-scout":{hp:1,speed:2.8,attack:"shove",reward:20},
 "stone-sentinel":{hp:3,speed:1.2,attack:"slam",reward:60},
 "cliff-stalker":{hp:2,speed:3.4,attack:"pursue",reward:45},
 "sky-wasp":{hp:1,speed:4.5,attack:"dive",reward:30},
 "rune-archer":{hp:2,speed:.8,attack:"ranged",reward:55},
 "boulder-golem":{hp:5,speed:.7,attack:"roll",reward:100},
 "wind-wraith":{hp:2,speed:2.2,attack:"gust",reward:70},
 "sky-titan":{hp:30,speed:1.5,attack:"sweep",reward:500}
};
export function createEncounter(type,id){const spec=ENEMIES[type];if(!spec)throw Error("Unknown enemy "+type);return {id,type,...spec,alive:true,phase:1,damage(n=1){this.hp=Math.max(0,this.hp-n);if(this.hp===0)this.alive=false;if(type==="sky-titan")this.phase=this.hp<10?3:this.hp<20?2:1;return this.hp;}};}