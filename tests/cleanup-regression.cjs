const fs=require('fs'),vm=require('vm');
// Run with: node tests/small-tremors-regression.cjs
const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const src=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).sort((a,b)=>b.length-a.length)[0];
const test=(async()=>{
 const check=(v,m)=>{if(!v)throw Error(m); console.log('PASS '+m);};
 check(!Object.keys(OUR_PRESETS).some(k=>['p:insidiousroots','p:hostile','p:kinnaneldrazi'].includes(k)),'retired preset IDs absent');
 check(Object.keys(loadMyDecks()).includes('Keep Me')&&!Object.keys(loadMyDecks()).some(k=>['Insidious Roots','Hostile Takeover','Kinnan Eldrazi'].includes(k)),'saved-deck migration preserves unrelated deck');
 check(Object.keys(loadAiDecks()).length===1&&loadAiDecks()['Keep AI']==='4 Island','AI custom deck migration');
 check(!resolveOppChoiceValue('p:hostile')&&!loadAiArchive().has('p:hostile')&&loadAiArchive().has('p:niv'),'retired AI overrides and archive references removed');
 check(!JSON.parse(localStorage.getItem('mana-table:saved-decks:v1')).deck,'removed saved draft cleared');
 check(KNOWN_CARD_OVERRIDES['Skullclamp']&&KNOWN_CARD_OVERRIDES['Malevolent Rumble']&&KNOWN_CARD_OVERRIDES['Worldspine Wurm'],'shared staple definitions retained');
 check(!KNOWN_CARD_OVERRIDES['Insidious Roots']&&!KNOWN_CARD_OVERRIDES['Hypergenesis']&&!KNOWN_CARD_OVERRIDES['Kinnan, Bonder Prodigy'],'exclusive defs removed');
 for(const [k,v] of Object.entries(OUR_PRESETS)){const list=parseDecklist(v.text);check(list.length>0,'surviving preset '+k);}
 const list=parseDecklist('4 Malevolent Rumble\n4 Sol Ring\n4 Forest\n4 Ulamog, the Infinite Gyre');
 await resolveDeck(list,()=>{});
 const p=createPlayer('you','A',list,true),q=createPlayer('ai2','B',list,true);
 G={mode:'ai',players:[p,q],activeIdx:0,firstPlayerIdx:0,turn:2,phaseIdx:2,attackers:[],attackTargets:{},over:false,log:[],active(){return p;}};
 keSpawn(p,1);check(p.battlefield.some(t=>t.sfSpawn),'shared Eldrazi Spawn generated');
 const u=tryPay(p,'{C}',null);check(u!==null,'Spawn can pay colorless');u.forEach(t=>t.tapped=true);check(!p.battlefield.some(t=>t.sfSpawn),'Spawn sacrifice payment');
 const ring=putOnBattlefield(p,'Sol Ring');const mana=tryPay(p,'{2}',null);check(mana!==null,'Sol Ring still produces two mana');mana.forEach(t=>t.tapped=true);check(ring.tapped,'Sol Ring payment taps source');
 return ['cleanup regression suite passed'];
}).toString();
const stub=()=>new Proxy(function(){},{get:(t,p)=>p==='length'?0:p==='style'?{}:p==='value'?'':p==='files'?[]:p==='classList'?{add(){},remove(){},toggle(){},contains(){return false}}:p==='querySelectorAll'?()=>[]:p==='querySelector'?()=>null:p==='Symbol(Symbol.iterator)'?undefined:stub(),apply:()=>stub()});
const storage=new Map(Object.entries({
 'mana-table:my-decks:v1':JSON.stringify({'Insidious Roots':'4 Forest','Hostile Takeover':'4 Island','Kinnan Eldrazi':'4 Forest','Keep Me':'4 Plains'}),
 'mana-table:ai-decks:v1':JSON.stringify({'Kinnan Eldrazi':'4 Forest','Keep AI':'4 Island'}),
 'mana-table:ai-overrides:v1':JSON.stringify({'p:hostile':'4 Island','p:niv':'4 Island'}),
 'mana-table:ai-archive:v1':JSON.stringify(['p:hostile','p:niv']),
 'mana-table:saved-decks:v1':JSON.stringify({deck:'4 Forest',opponentChoice:'p:hostile'})
}));
global.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
global.window={__t:{wantMull:false},__simBoth:true,addEventListener(){},location:{href:'https://example.com',search:''}};
global.document={getElementById:()=>stub(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>stub(),body:stub(),documentElement:{}};
global.location=window.location;global.navigator={userAgent:'test'};global.setTimeout=()=>0;global.clearTimeout=()=>{};
global.fetch=async()=>({ok:false,json:async()=>({})});
global.requestAnimationFrame=()=>0;
let code=src.slice(0,src.lastIndexOf('})();'))+'\nrender=()=>{};log=()=>{};logTurn=()=>{};\n('+test+')().then(x=>{console.log(x.join("\\n"));process.exit(0)}).catch(e=>{console.error(e);process.exit(1);});\n})();';
vm.runInThisContext(code);

