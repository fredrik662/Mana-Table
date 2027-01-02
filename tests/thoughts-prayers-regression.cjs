const fs=require('fs'),vm=require('vm');
// Run with: node tests/thoughts-prayers-regression.cjs
const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const src=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).sort((a,b)=>b.length-a.length)[0];
const test=(async()=>{
 const ok=(v,m)=>{if(!v)throw Error(m);console.log('PASS '+m);};
 const list=parseDecklist(THOUGHTS_PRAYERS_DECK);
 ok(THOUGHTS_PRAYERS_DECK==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx"&&deckSize(list)===60,'exact 60-card v4');
 ok(loadMyDecks()['Thoughts and Prayers']==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx"&&loadMyDecks()['Keep Me']==='4 Plains','old saved deck updated, unrelated deck unchanged');
 ok(aiDeckText('p:thoughtsprayers')==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx"&&aiDeckText('ai:Thoughts and Prayers')==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx"&&loadAiDecks()['Keep AI']==='4 Island','AI preset, override and named copy updated, unrelated preserved');
 const draft=JSON.parse(localStorage.getItem('mana-table:saved-decks:v1'));
 ok(draft.deck==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx"&&draft.opponent==="2 Kami of False Hope\n3 Spirited Companion\n3 Archon of Sun's Grace\n2 Sun Titan\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n2 Court of Grace\n1 Karmic Justice\n4 Skullclamp\n3 Pearl Medallion\n1 Well of Lost Dreams\n1 Sol Ring\n1 Akroma's Vengeance\n1 Balance\n20 Plains\n2 Nykthos, Shrine to Nyx",'previous draft updated');
 await resolveDeck(list,()=>{});
 ok(list.every(c=>cardDB[c.name]&&cardDB[c.name].type_line!=='Ukjent kort'),'all v4 card definitions recognized offline');
 function init(){
   const p=createPlayer('you','A',list,false),q=createPlayer('ai2','B',list,true),r=createPlayer('ai3','C',list,true);
   G={mode:'ai',players:[p,q,r],activeIdx:0,firstPlayerIdx:0,turn:4,phaseIdx:2,attackers:[],attackTargets:{},combatStep:'attackers',over:false,log:[],aiLevel:'normal',active(){return this.players[this.activeIdx];}};
   for(const x of G.players){x.life=50;x.library=Array(40).fill('Plains');}
   return [p,q,r];
 }
 const entry=(p,n)=>putOnBattlefield(p,n,cardDB[n]);
 const enter=(p,n)=>{const t=entry(p,n);resolveEtbTrigger(p,t.data,t);return t;};
 const tokens=(p,n)=>p.battlefield.filter(t=>t.isToken&&t.name===n);
 let [p,q,r]=init();
 entry(p,TP.pearl);entry(p,'Plains');p.hand=[TP.companion];let success=false;
 castFromHand(p,TP.companion,v=>success=v);
 ok(success&&p.hand.length===1&&p.battlefield.some(t=>t.name===TP.companion),'cast Companion for W with Pearl, draws exactly once');
 [p,q,r]=init();enter(p,TP.archon);enter(p,TP.archon);enter(p,TP.companion);
 ok(tokens(p,'Pegasus').length===2&&p.hand.length===1,'two Archons trigger once each on enchantment creature, Companion draws');
 enter(p,TP.seal);ok(tokens(p,'Pegasus').length===4,'ordinary enchantment triggers both Archons');
 const peg=tokens(p,'Pegasus')[0];ok(power(peg)===2&&toughness(peg)===2&&hasKeywordEffective(p,peg,'flying')&&hasKeywordEffective(p,peg,'lifelink'),'Pegasus is 2/2 flying lifelink while Archon present');
 for(const a of tpHas(p,TP.archon).slice())destroyPermanent(p,a);
 ok(!hasKeywordEffective(p,peg,'lifelink'),'Pegasus loses granted lifelink when last Archon leaves');
 [p,q,r]=init();enter(q,TP.blind);enter(p,TP.archon);enter(p,TP.companion);
 ok(tokens(p,'Pegasus')[0].tapped,'Archon token obeys opposing Blind Obedience');
 [p,q,r]=init();enter(p,TP.court);ok(G.monarchId===p.id,'Court makes controller monarch');tpCourtUpkeep(p);
 ok(tokens(p,'Angel').length===1&&power(tokens(p,'Angel')[0])===4,'monarch upkeep makes 4/4 flying Angel');
 tpMonarchEnd(p);tpMonarchEnd(p);ok(p.hand.length===1,'monarch draws exactly once at own end step');
 G._inCombatDmg=true;const attacker=entry(q,TP.companion);dealTargetedDamage(q,p,'player',1,attacker.name,attacker);G._inCombatDmg=false;
 ok(G.monarchId===q.id,'combat damage transfers crown');G.turn++;tpCourtUpkeep(p);
 ok(tokens(p,'Spirit').length===1&&power(tokens(p,'Spirit')[0])===1,'nonmonarch upkeep makes 1/1 flying Spirit');
 dealTargetedDamage(p,q,'player',1,'noncombat',null);ok(G.monarchId===q.id,'noncombat damage cannot steal monarch');
 G.activeIdx=1;tpMonarchEnd(q);ok(q.hand.length===1,'new monarch draws at own end step');
 [p,q,r]=init();enter(p,TP.bond);enter(p,TP.archon);const dog=enter(p,TP.companion);const clamp=entry(p,'Skullclamp');entry(p,'Plains');entry(q,TP.companion);entry(r,TP.companion);
 const before=p.hand.length;ok(doEquip(p,clamp,dog)&&p.hand.length===before+2&&!p.battlefield.includes(dog)&&p.graveyard.includes(TP.companion),'Skullclamp pays, kills Companion, draws two');
 ok(!q.battlefield.some(t=>t.name===TP.companion)&&!r.battlefield.some(t=>t.name===TP.companion),'Bond triggers both opponents on clamped enchantment creature');
 const pBefore=p.hand.length,nBefore=tokens(p,'Pegasus').length;
 enter(p,EA.sun);ok(p.hand.length===pBefore+1&&p.battlefield.some(t=>t.name===TP.companion)&&tokens(p,'Pegasus').length===nBefore+1,'Sun Titan recurs Companion, draws and triggers Archon');
 [p,q,r]=init();enter(p,TP.archon);enter(p,TP.seal);entry(p,TP.well);entry(p,'Sol Ring');G.attackers=[tokens(p,'Pegasus')[0].uid];const life=p.life;
 runCombatDamageStep(p,q,{},false);
 ok(p.life===life+2&&q.life===48&&p.hand.length===2,'Pegasus combat lifelink enables Well draw of two');
 [p,q,r]=init();enter(p,TP.archon);enter(p,TP.seal);enter(p,TP.blind);const ps=tokens(p,'Pegasus');G.attackers=ps.map(t=>t.uid);let events=0;const original=tpLife;tpLife=(pl,amt)=>{if(pl===p&&amt===2)events++;};
 runCombatDamageStep(p,q,{},false);tpLife=original;
 ok(events===2&&p.life===54,'two Pegasus cause two distinct lifelink events');
 [p,q,r]=init();enter(p,TP.archon);enter(p,TP.seal);const t=tokens(p,'Pegasus')[0];G.attackers=[t.uid];G.rgFog=G.turn;runCombatDamageStep(p,q,{},false);ok(p.life===50&&q.life===50,'fog prevents damage and lifelink');
 return ['Thoughts and Prayers v4 regression suite passed'];
}).toString();
const stub=()=>new Proxy(function(){},{get:(t,p)=>p==='length'?0:p==='style'?{}:p==='value'?'':p==='files'?[]:p==='classList'?{add(){},remove(){},toggle(){},contains(){return false}}:p==='querySelectorAll'?()=>[]:p==='querySelector'?()=>null:p==='Symbol(Symbol.iterator)'?undefined:stub(),apply:()=>stub()});
const storage=new Map(Object.entries({
 'mana-table:my-decks:v1':JSON.stringify({'Thoughts and Prayers':"2 Kami of False Hope\n2 Martyr of Sands\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n1 Karmic Justice\n3 Faith's Reward\n1 Akroma's Vengeance\n3 Armageddon\n1 Balance\n1 Finale of Glory\n3 Pearl Medallion\n4 Mind Stone\n2 Well of Lost Dreams\n1 Sol Ring\n20 Plains\n2 Nykthos, Shrine to Nyx",'Keep Me':'4 Plains'}),
 'mana-table:ai-decks:v1':JSON.stringify({'Thoughts and Prayers':"2 Kami of False Hope\n2 Martyr of Sands\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n1 Karmic Justice\n3 Faith's Reward\n1 Akroma's Vengeance\n3 Armageddon\n1 Balance\n1 Finale of Glory\n3 Pearl Medallion\n4 Mind Stone\n2 Well of Lost Dreams\n1 Sol Ring\n20 Plains\n2 Nykthos, Shrine to Nyx",'Keep AI':'4 Island'}),
 'mana-table:ai-overrides:v1':JSON.stringify({'p:thoughtsprayers':"2 Kami of False Hope\n2 Martyr of Sands\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n1 Karmic Justice\n3 Faith's Reward\n1 Akroma's Vengeance\n3 Armageddon\n1 Balance\n1 Finale of Glory\n3 Pearl Medallion\n4 Mind Stone\n2 Well of Lost Dreams\n1 Sol Ring\n20 Plains\n2 Nykthos, Shrine to Nyx",'p:niv':'4 Island'}),
 'mana-table:ai-archive:v1':JSON.stringify(['p:hostile','p:niv']),
 'mana-table:saved-decks:v1':JSON.stringify({deck:"2 Kami of False Hope\n2 Martyr of Sands\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n1 Karmic Justice\n3 Faith's Reward\n1 Akroma's Vengeance\n3 Armageddon\n1 Balance\n1 Finale of Glory\n3 Pearl Medallion\n4 Mind Stone\n2 Well of Lost Dreams\n1 Sol Ring\n20 Plains\n2 Nykthos, Shrine to Nyx",opponent:"2 Kami of False Hope\n2 Martyr of Sands\n4 Smothering Tithe\n4 Martyr's Bond\n3 Blind Obedience\n3 Seal of Cleansing\n1 Karmic Justice\n3 Faith's Reward\n1 Akroma's Vengeance\n3 Armageddon\n1 Balance\n1 Finale of Glory\n3 Pearl Medallion\n4 Mind Stone\n2 Well of Lost Dreams\n1 Sol Ring\n20 Plains\n2 Nykthos, Shrine to Nyx",opponentChoice:'p:thoughtsprayers'}),
 'mana-table:seed:thoughts-prayers:v1':'1'
}));
global.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
global.window={__t:{wantMull:false},__simBoth:true,addEventListener(){},location:{href:'https://example.com',search:''}};
global.document={getElementById:()=>stub(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>stub(),body:stub(),documentElement:{}};
global.location=window.location;global.navigator={userAgent:'test'};global.setTimeout=()=>0;global.clearTimeout=()=>{};
global.fetch=async()=>({ok:false,json:async()=>({})});
global.requestAnimationFrame=()=>0;
let code=src.slice(0,src.lastIndexOf('})();'))+'\nrender=()=>{};log=()=>{};logTurn=()=>{};\n('+test+')().then(x=>{console.log(x.join("\\n"));process.exit(0)}).catch(e=>{console.error(e);process.exit(1);});\n})();';
vm.runInThisContext(code);

