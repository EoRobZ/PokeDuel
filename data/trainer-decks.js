// Decks independentes dos drops. 34 Pokémon + 6 suportes; máximo de 3 cópias por Pokémon.
const trainerBalance={
 brock:{counts:[29,5,0,0],types:['pedra','terra'],preferred:[74,27,111,50,104,95,75,138,140],difficulty:1},
 misty:{counts:[26,8,0,0],types:['agua'],preferred:[120,54,60,7,72,90,98,116,118,61,8,117],difficulty:2},
 ltsurge:{counts:[23,9,2,0],types:['eletrico'],preferred:[25,81,100,179,170,180,404,26,125],difficulty:3},
 erika:{counts:[19,12,3,0],types:['planta'],preferred:[43,69,1,46,102,44,70,47,2,114,45,71,103,3],difficulty:4},
 koga:{counts:[15,14,5,0],types:['veneno'],preferred:[23,41,48,88,109,29,32,24,30,33,49,42,89,110,94],difficulty:5},
 sabrina:{counts:[12,15,7,0],types:['psiquico','fantasma'],preferred:[63,96,79,102,92,64,93,97,65,80,121,122,94],difficulty:6},
 blaine:{counts:[8,16,10,0],types:['fogo'],preferred:[4,37,155,255,58,77,5,38,59,78,126,136,6],difficulty:7},
 giovanni:{counts:[5,15,14,0],types:['terra','pedra'],preferred:[27,50,74,104,111,51,75,95,105,28,31,34,76,112,141],difficulty:8}
};
function balancedEnemyDeck(id){const cfg=trainerBalance[id];if(!cfg)throw Error('Treinador sem configuração: '+id);const out=[];const seen=new Map();for(let n=1;n<=4;n++){let pool=[...new Set([...cfg.preferred,...mons.filter(c=>c.id<=151&&c.types.some(t=>cfg.types.includes(t))).map(c=>c.id),...starterCommon,...mons.filter(c=>c.id<=151).map(c=>c.id)])].map(id=>byId.get(id)).filter(c=>c&&c.tier===n);let left=cfg.counts[n-1];const thematic=pool.filter(c=>c.types.some(t=>cfg.types.includes(t))||cfg.preferred.includes(c.id));const add=c=>{if(!left||(seen.get(c.id)||0)>=3)return;out.push(c.id);seen.set(c.id,(seen.get(c.id)||0)+1);left--};
 // A maioria das cartas vem da especialidade, quando há espécies suficientes. Mantém espaço para aliados.
 const themeTarget=Math.min(Math.ceil(left*.65),thematic.length*3);let themed=0;for(let copy=0;copy<3&&themed<themeTarget;copy++)for(const c of thematic){if(themed>=themeTarget||!left)break;add(c);themed++}
 for(let copy=0;copy<3&&left;copy++)for(const c of pool){if(!left)break;if((seen.get(c.id)||0)===copy)add(c)}
 if(left)throw Error('Pool insuficiente '+id+' N'+n);}
 return out;}
