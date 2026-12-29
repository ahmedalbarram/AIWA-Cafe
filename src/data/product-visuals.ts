// Stage 3 art direction only. All commerce data comes from catalog.json.
const families={
  short:"pour",mug:"pour",tea:"infuse",tall:"layer",juice:"chill",cooler:"chill",shake:"froth",bottle:"seal",can:"seal",
  biscuit:"break",waffle:"drizzle",molten:"flow",slice:"stack",scoop:"scoop",crescent:"flourish",sandwich:"stack",croafel:"drizzle",pair:"duet",
} as const;
type Family=keyof typeof families;
type Direction=[number,Family,string,string,string,number,number,number?];
// ID, silhouette, body, feature, edge light, camera distance, elevation, paired biscuit
const directions:Direction[]=[
[1,"short","292120","542409","ffaf54",7.6,3.6],
[2,"short","fff2d9","91532d","ffd27e",7.1,3.9],
[3,"tall","f7d8a6","804022","ffbf79",7.6,2.2],
[4,"mug","d9a56e","512409","ffc27f",7.7,3.1],
[5,"mug","221a14","361402","ffae4b",7.5,3.7],
[6,"mug","fff3d8","d19661","ffd369",7.4,4.3],
[7,"mug","ffefcf","bf7442","ffbd56",7.63,3.8],
[8,"short","eee7d9","ca8654","ffcc82",6.9,4.4],
[9,"mug","603321","774122","ff965a",7.6,3.7],
[10,"mug","f3dec8","5b260f","ffbd8b",7.2,3.3],
[11,"tall","fff0c4","bc6722","ffd073",7.8,2.6],
[12,"tall","edc398","733c22","edbe8b",7.5,2.5],
[13,"short","9b4e24","3c1709","ff9854",7.4,3.5],
[14,"mug","ad633c","44200d","ffb272",7.9,3.6],
[15,"mug","b9adaa","c08c5e","ffc58a",7.4,3.5],
[16,"mug","834c25","9b5427","ffc573",7.6,3.9],
[17,"tea","ffeac1","b46c10","ffde75",7.3,3.4],
[18,"tea","ffe4b7","ce8d51","ffce8b",7.5,3.5],
[19,"tea","efe3aa","ba811e","ffdf60",7.6,3.6],
[20,"tea","abc591","76862a","bfdb72",7.4,3.7],
[21,"tea","f6bc85","a94414","ffab47",7.2,3.2],
[22,"juice","ffa018","ffc934","ffbf54",7.5,2.1],
[23,"juice","ff6815","ffad19","ffda51",7.8,2.5],
[24,"juice","e3c19c","f2e8ba","e3fb93",7.4,2.6],
[25,"juice","ae1533","fe6263","ff978f",7.7,2.2],
[26,"juice","ffdc69","fff4ce","feeb9f",7.6,2.4],
[27,"juice","fa5760","ffe191","ffc4aa",7.9,2.3],
[28,"juice","fee037","fffaaa","fff46e",7.45,2.5],
[29,"juice","8ca32c","def259","beff98",7.6,2.1],
[30,"cooler","428e65","bcf6a6","71ffbd",8.1,2.4],
[31,"cooler","960c35","f73968","ff958e",8.2,2.3],
[32,"cooler","ffa318","ffe057","ffda86",7.9,2.6],
[33,"cooler","7e1030","df2442","ff909a",8,2.2],
[34,"shake","993f6e","ed80a3","ffc0b5",8,2.2],
[35,"shake","ee958a","ffe3d6","ffe4c9",8.3,2.4],
[36,"shake","d7a377","b57853","abeaff",7.63,1.7],
[37,"shake","be864d","e3c491","c6eeff",8.2,2.1],
[38,"bottle","aee5ff","126cbd","8feeff",8.4,1.7],
[39,"can","251d18","ffbf20","ffc35d",7.6,2.1],
[40,"biscuit","b1785d","351609","ff9959",7.63,1.4],
[41,"biscuit","ee3b44","ffedcd","ff847d",7.45,1.6],
[42,"biscuit","ffc482","431e0c","ffba7b",7.6,1.5],
[43,"biscuit","ffb457","af591b","ffc55f",7.55,1.7],
[44,"biscuit","ffdeb1","996138","ffdb8a",7.7,1.8],
[45,"waffle","d58d39","b7570a","ffbb66",8.3,4.6],
[46,"waffle","bb6b2a","451508","ff9257",8.2,4.3],
[47,"waffle","e2a054","693111","ffcf7a",8.5,4.4],
[48,"waffle","d9974a","f2c488","ffcf78",8.1,4.8],
[49,"molten","58210f","361008","fc986e",7.4,3.7],
[50,"slice","ffe7b5","ae6731","ffdd8e",7.3,3.2],
[51,"scoop","ffdfb3","f6c852","faddbf",7.2,3.2],
[52,"crescent","ffdfad","dd9b46","ffb047",7.5,3.1],
[53,"crescent","ffe7b8","ffbc38","ffcf81",7.6,3.3],
[54,"crescent","ffe5b8","da8773","ffad74",7.9,3.6],
[55,"sandwich","c48a46","cd8447","ffad69",8.2,3.4],
[56,"sandwich","dda155","ffc039","ffbf5f",8,3.2],
[57,"sandwich","d1954c","db917a","ffbd85",8.3,3.6],
[58,"croafel","d38535","ebb460","ffc97e",8.1,4.3],
[59,"croafel","b77534","733914","ffaf62",8.4,4.6],
[60,"pair","f6e9d2","bd7d43","ffcc74",9.2,3.5,40],
[61,"pair","fff5df","c88248","ffd68e",9.4,3.7,42],
[62,"pair","ffefcf","b67942","ffbc69",9.3,3.6,41],
[63,"pair","653b27","69351e","ff9964",9.1,3.2,43],
[64,"pair","28201c","462212","ffc077",9.5,3.4,44],
];

export const idFor=(n:number)=>"aiwa-"+String(n).padStart(3,"0");
function visual([n,family,body,feature,edge,distance,elevation,paired]:Direction){
 const id=idFor(n);
 const animation=families[family];
 const batch=n<=21?1:n<=39?2:n<=51?3:n<=59?4:5;
 const preset=family==="tea"?"herbal":batch===1?"roast":batch===2?"cool":batch===3?"cocoa":batch===4?"oven":"pair";
 const file=family==="biscuit"?"split":family==="crescent"?"croissant":family==="pair"?"mug":family;
 const prototype=[7,36,40].indexOf(n);
 const glb=(key:string)=>"/product/"+key+".glb";
 const models=prototype>=0?["cup","latte","bean","split","film-pour"]:
 [file,...(batch<=2||batch===5?["film-pour"]:[]),...(batch===5?["split"]:[]),...(family==="crescent"?["filling"]:[])];
 return {id,n,family,animation,batch,prototype,paired,body:"#"+body,feature:"#"+feature,rim:"#"+edge,
 camera:{distance,elevation},preset,poster:"/menu-3d/"+id+".webp",models:models.map(glb),
 timing:{prepare:.12,transform:.4,finish:.74},illustrative:true,
 provenance:models.map(m=>m==="split"?"texturecan CC BY 4.0":m==="bean"?"fervinas CC BY 4.0":m==="croissant"?"Poly Haven CC0":"AIWA concept"),
 quality:["live","poster"] as const};
}
export type Visual=ReturnType<typeof visual>;
export const visuals=directions.map(visual);
export const visualById=new Map(visuals.map(v=>[v.id,v]));
