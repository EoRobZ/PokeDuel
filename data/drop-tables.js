// Chance percentual INCONDICIONAL por vitória. Cada tabela totaliza 100.
const dropTables={
 brock:[[74,35],[27,25],[111,20],[75,10],[95,7],[140,2],[76,1]],
 misty:[[120,30],[54,25],[60,20],[61,13],[8,10],[121,2]],
 ltsurge:[[25,30],[81,25],[100,15],[180,15],[404,12],[125,3]],
 erika:[[43,30],[69,25],[1,10],[44,17],[70,14],[45,2],[3,2]],
 koga:[[23,25],[41,20],[109,15],[24,20],[30,15],[110,4],[89,1]],
 sabrina:[[63,25],[96,20],[92,10],[64,20],[93,18],[65,3],[94,4]],
 blaine:[[4,25],[37,25],[58,20],[77,20],[59,5],[6,5]],
 giovanni:[[27,15],[50,15],[104,10],[51,20],[75,15],[105,10],[112,5],[34,5],[76,5]]
};
const featuredDrops={brock:76,misty:121,ltsurge:125,erika:3,koga:110,sabrina:65,blaine:59,giovanni:112};
function drawDrop(id,random=Math.random){const table=dropTables[id];if(!table)return null;let roll=random()*100;for(const [cardId,chance] of table){roll-=chance;if(roll<0)return byId.get(cardId)}return byId.get(table.at(-1)[0]);}
