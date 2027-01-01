'use strict';
/* ===== CAREERS: grows the Jobs system. New positions and workplaces, rota shifts and attendance, performance,
   promotions you earn and accept, qualifications, weekly salaries, employers, colleagues and a phone app.
   Jobs.xp / Jobs.main / Jobs.side / Jobs.shift stay exactly as they were; everything new lives in CRS.S. */
const CRS={S:null};
const CERTS={
 food:{n:'Food Hygiene',c:60,q:[['Raw chicken goes where in the fridge?','Bottom shelf','Top shelf','In the door'],['Before handling food you should','Wash your hands','Wave at the chef','Put on a watch'],['Food left out all night should be','Thrown away','Reheated twice','Sold first']]},
 safety:{n:'Site Safety Card',c:80,q:[['On a building site you always wear','A hard hat','Headphones','Sandals'],['A trailing cable is','A trip hazard','A handy rope','Decoration'],['You see an unsafe scaffold. You','Report it and keep off','Climb it quickly','Ignore it']]},
 electric:{n:'Electrical Certificate',c:250,q:[['Before working on a circuit','Isolate the power','Wet your hands','Guess'],['The earth wire is for','Safety','Faster charging','Colour'],['A fuse that keeps blowing means','There is a fault','Fit a nail','All is well']]},
 plumb:{n:'Plumbing Certificate',c:250,q:[['First step with a burst pipe','Shut off the stop tap','Open all taps and leave','Paint it'],['PTFE tape is used on','Threaded joints','Wires','Windows'],['A U-bend keeps out','Sewer smells','Daylight','Noise']]},
 acct:{n:'Bookkeeping Diploma',c:300,q:[['Income minus costs is','Profit','Turnover','Debt'],['A record of money owed to you is','A receivable','A wage','A refund'],['Books should be','Balanced','Coloured in','Hidden']]},
 mgmt:{n:'Management Diploma',c:500,q:[['A good manager gives feedback','Clearly and fairly','Never','Only by shouting'],['Two staff are off sick. You','Rearrange the rota','Close forever','Blame customers'],['Targets should be','Realistic','Secret','Impossible']]},
 fire:{n:'Firefighter Training',c:200,q:[['Water on an electrical fire is','Dangerous','Ideal','Required'],['In smoke you should','Stay low','Stand tall','Run blind'],['A fire needs heat, fuel and','Oxygen','Water','Sand']]},
 police:{n:'Police Academy Course',c:250,q:[['An officer may use force','Only when necessary','Whenever bored','On a whim'],['Evidence must be','Recorded and kept safe','Taken home','Tidied away'],['A witness is upset. You','Stay calm and listen','Hurry them','Laugh']]},
 bus:{n:'Bus Driving Licence',c:200,q:[['At a bus stop you pull away','After checking mirrors','Instantly','With doors open'],['A passenger is still standing up. You','Drive smoothly','Brake hard','Speed'],['Red light means','Stop','Sound the horn','Go if late']]},
 fitness:{n:'Fitness Instructor Award',c:150,q:[['Before exercise you should','Warm up','Skip water','Lift the heaviest thing'],['Sharp pain during a lift means','Stop','Push harder','Ignore it'],['Rest days help','Recovery','Nothing','Injury']]},
 estate:{n:'Property Licence',c:200,q:[['A deposit is','Money held as security','A tip','A tax on doors'],['A defect you know about should be','Disclosed','Painted over','Denied'],['Rent arrears are','Unpaid rent','Extra rooms','Keys']]}};
/* ---------- duties. kinds: w work at a spot · t timing · q decision at a spot · c customer question · f fetch and carry ·
   v visit somewhere in town · d drive a route. spot = the furniture it happens at ---------- */
const W_=(n,at,s)=>({k:'w',n,at,s:s||2.5}),T_=(n,at,r)=>({k:'t',n,at,r:r||3}),Qd=(k,n,at,q)=>({k,n,at,q}),F_=(n,at,to,item)=>({k:'f',n,at,to,item}),V_=(n,to,then)=>({k:'v',n,to,then}),D_=(n,stops)=>({k:'d',n,stops});
const CAT={off:'Business & office',food:'Food & hospitality',retail:'Retail',trans:'Transport',build:'Construction & maintenance',pub:'Public service',other:'Other'};
const CAR={};
/* id, category, icon, name, workplace text, hourly, task pay, hours, rank titles, description, duties, extra */
const AJ=(id,cat,ic,n,wpn,rate,task,hrs,t,d,duties,x)=>{x=x||{};CAR[id]=Object.assign({cat,rate,task,duties,req:{}},x);
 JB[id]={n,ic,wpn,hrs,hr:0,side:x.side||0,diff:x.diff||1,t,tk:duties.map(u=>u.n),d};Jobs.PS[id]=1};
const rk=(a)=>['Trainee '+a,a,'Senior '+a,'Lead '+a,'Chief '+a];
/* office */
AJ('officeasst','off','🗂️','Office Assistant','Office',8,6,[8,18],['Office Assistant','Junior Employee','Senior Employee','Department Supervisor','Office Manager'],'Filing, post and the jobs nobody else wants. The first rung of an office career.',[F_('File the paperwork','desk','cab','Folder'),W_('Photocopy the reports','cab'),Qd('q','Sort the post','desk',[['A letter marked PRIVATE for your boss. You','Put it on their desk unopened','Read it','Bin it'],['Two meetings booked for one room. You','Move one and tell both','Say nothing','Cancel work']])],{week:1});
AJ('recept','off','📞','Receptionist','Office front desk',9,6,[8,18],rk('Receptionist'),'Greet visitors, answer the phone and keep the diary.',[Qd('c','Greet a visitor','cnt',[['I have a 10 o’clock with accounts.','Sign them in and call accounts','Send them home','Ignore them'],['I am furious about my bill!','Listen, then get the right person','Shout back','Hang up'],['Can I leave this parcel?','Sign for it and log it','Refuse','Open it']]),W_('Answer the phones','desk'),W_('Update the diary','desk')],{week:1});
AJ('accountant','off','🧾','Accountant','Office',20,11,[9,17],rk('Accountant'),'Balance the books and catch the mistakes before they cost money.',[T_('Balance the ledger','desk'),Qd('q','Check an invoice','desk',[['The invoice total does not match the order. You','Query it before paying','Pay it anyway','Delete the order'],['A colleague asks you to hide a cost. You','Refuse and record it','Agree','Charge for it']]),F_('Archive the accounts','desk','cab','Ledger')],{week:1,req:{cert:'acct'},diff:2});
AJ('sales','off','🤝','Sales Representative','Office, and clients around town',10,10,[9,18],rk('Sales Rep'),'Visit clients, pitch well and close the deal.',[V_('Pitch to a client','shop',[['“Why should I buy from you?”','Because it solves your problem','Because I need commission','No reason'],['“It costs too much.”','Show what it saves them','Call them cheap','Walk out']]),W_('Prepare the pitch','desk'),Qd('c','Take a sales call','desk',[['I might be interested, send details.','Send them today and follow up','Call every five minutes','Forget']])],{week:1,diff:2});
AJ('officemgr','off','📋','Office Manager','Office',18,12,[8,18],rk('Office Manager'),'Run the office: rotas, budgets and people.',[T_('Plan the rota','desk'),Qd('q','Handle a staff issue','table',[['Two staff are arguing. You','Hear both sides','Pick a favourite','Pretend not to notice'],['A deadline will be missed. You','Warn the client early','Say nothing','Blame the intern']]),W_('Chair the team meeting','table',4)],{week:1,req:{any:{officeasst:3,recept:3}},diff:2});
AJ('bizmgr','off','📊','Business Manager','Head office',24,14,[9,18],rk('Business Manager'),'Set targets and keep the business growing.',[T_('Forecast the quarter','desk'),W_('Lead a strategy meeting','table',4),V_('Inspect a branch','shop',[['Sales are down at this branch. You','Ask the staff what is going wrong','Close it today','Cut everyone’s pay']])],{week:1,req:{any:{officemgr:3,accountant:3,sales:3},cert:'mgmt'},diff:3});
AJ('director','off','🏛️','Company Director','Head office',32,18,[9,17],['Director','Senior Director','Executive Director','Managing Director','Chairperson'],'The top of the ladder. Big decisions, big pay.',[Qd('q','Make a board decision','table',[['A risky deal offers quick money. You','Check it properly first','Sign blind','Ignore the law'],['Profits are up. You','Reward staff and reinvest','Keep it all','Buy a statue']]),T_('Negotiate a contract','table',4),V_('Meet a partner','office',[['“Why partner with us?”','We both gain, and here is how','You have no choice','No idea']])],{week:1,req:{any:{bizmgr:3},cert:'mgmt',rep:10},diff:3});
/* food and hospitality */
AJ('waiter','food','🍽️','Waiter','Restaurant with table service',8,7,[11,23],['Waiter','Experienced Waiter','Senior Waiter','Head Waiter','Floor Manager'],'Take orders, carry plates, keep tables happy. Tips included.',[Qd('c','Take a table’s order','table',[['Is there anything without meat?','Point out the meat-free dishes','No idea','Just eat meat'],['This is cold.','Apologise and replace it','Argue','Walk off'],['Could we have the bill?','Bring it promptly','Bring dessert','Go on break']]),F_('Serve the food','stove','table','Plates'),W_('Clear a table','table',1.8)],{side:1});
AJ('chef','food','👨‍🍳','Chef','Restaurant kitchen',11,9,[10,23],['Kitchen Assistant','Cook','Chef','Head Chef','Restaurant Manager'],'Prepare and cook the orders and keep the kitchen in order.',[T_('Cook an order','stove'),F_('Prepare the ingredients','fridge','kc','Ingredients'),W_('Clean the kitchen','kc'),Qd('q','Read the ticket','kc',[['Ticket says NO NUTS. You','Use clean tools and no nuts','Add a few','Guess'],['Two orders at once. You','Start the slowest dish first','Cook neither','Panic']])],{req:{cert:'food'},diff:2});
AJ('barista','food','☕','Barista','Café',8,6,[7,20],rk('Barista'),'Make the coffee that keeps the district awake.',[T_('Pull an espresso','stove',2),Qd('c','Take a coffee order','cnt',[['A latte, please.','Steamed milk with espresso','Black filter coffee','Orange juice'],['Something without caffeine?','Offer a decaf or herbal tea','A double shot','Energy drink']]),W_('Wipe down the machine','kc',1.8)],{side:1});
AJ('restmgr','food','🧑‍💼','Restaurant Manager','Restaurant',20,13,[10,23],rk('Restaurant Manager'),'Run the whole place: stock, staff and unhappy diners.',[Qd('c','Deal with a complaint','table',[['We have waited an hour!','Apologise and put it right','Ask them to leave','Blame the waiter loudly']]),W_('Order supplies','fridge'),T_('Plan the staff rota','desk')],{week:1,req:{any:{chef:3,waiter:3,restaurant:4},cert:'mgmt'},diff:3});
AJ('hotelrec','food','🛎️','Hotel Receptionist','Hotel',9,7,[6,23],rk('Hotel Receptionist'),'Check guests in and out and solve small emergencies.',[Qd('c','Check in a guest','cnt',[['I booked a double room.','Find the booking and give the key','Give them a cupboard','Say we are closed'],['My room is noisy.','Offer another room','Offer earplugs and a shrug','Ignore them']]),F_('Deliver fresh towels','cab','bed','Towels'),W_('Update the bookings','desk')],{});
AJ('hotelmgr','food','🏨','Hotel Manager','Hotel',22,14,[8,20],rk('Hotel Manager'),'Keep the rooms full and the reviews good.',[T_('Set the room rates','desk'),W_('Inspect a room','bed'),Qd('c','Meet an important guest','sofa',[['I expect the very best.','Welcome them and check the details','So does everyone','Charge double quietly']])],{week:1,req:{any:{hotelrec:3},cert:'mgmt'},diff:3});
/* retail */
AJ('cashier','retail','💳','Cashier','Shop',8,6,[8,20],rk('Cashier'),'Ring up sales quickly and get the change right.',[Qd('c','Ring up a customer','cnt',[['That is $13 and here is $20.','$7 change','$33 change','No change'],['Can I return this?','Check the receipt and help','No, never','Keep both'],['A bag, please.','Bag it and smile','Sigh','Say bags are extinct']]),T_('Count the till','cnt',2)],{side:1});
AJ('stock','retail','📦','Stock Worker','Shop storeroom',8,6,[6,18],rk('Stock Worker'),'Unload deliveries and keep the shelves full.',[F_('Restock the shelves','crates','shelf','Box of stock'),W_('Unload a delivery','crates'),T_('Check the stock count','shelf',2)],{side:1});
AJ('storesup','retail','🧑‍🏫','Store Supervisor','Shop',13,9,[8,20],rk('Store Supervisor'),'Keep the shift running and the team on task.',[Qd('q','Brief the team','cnt',[['A new starter is struggling. You','Show them how it is done','Laugh','Give them the worst job']]),W_('Check the displays','shelf'),Qd('c','Approve a refund','cnt',[['It broke the first day.','Check it and refund','Refuse to look','Sell another']])],{req:{any:{shop:3,cashier:3,stock:3}},diff:2});
AJ('storemgr','retail','🏬','Store Manager','Shop',19,12,[8,19],rk('Store Manager'),'The shop is yours to run: orders, targets and staff.',[T_('Place the stock order','desk'),Qd('q','Set this week’s offer','shelf',[['Fresh stock is piling up. You','Run a fair discount','Raise prices','Hide it']]),W_('Hold a staff review','cnt',4)],{week:1,req:{any:{storesup:3,shop:4},cert:'mgmt'},diff:3});
/* transport */
AJ('busdriver','trans','🚌','Bus Driver','Bus depot (drive any vehicle on the route)',12,14,[5,23],rk('Bus Driver'),'Run the route and stop neatly at each stop.',[D_('Drive the route',4),W_('Check the bus over','wbench')],{req:{cert:'bus'},diff:2});
AJ('transup','trans','🚦','Transport Supervisor','Transport depot',18,12,[6,20],rk('Transport Supervisor'),'Plan routes and keep drivers and vehicles moving.',[T_('Plan the timetable','desk'),V_('Check a driver’s stop','street',[['The driver is running late. You','Find out why','Sack them on the spot','Say nothing']]),Qd('q','Log a vehicle fault','desk',[['Brakes reported soft. You','Take the vehicle off the road','Send it out','Turn up the radio']])],{week:1,req:{any:{busdriver:3,delivery:3,truck:3,taxi:3},cert:'mgmt'},diff:2});
/* construction and maintenance */
AJ('electric','build','⚡','Electrician','Construction yard, and call-outs',13,13,[7,18],rk('Electrician'),'Find faults and fix wiring around town.',[V_('Fix an electrical fault','house',[['The sockets keep tripping. You','Isolate, then trace the fault','Hold the switch down','Bigger fuse']]),T_('Wire a consumer unit','wbench'),F_('Collect the parts','crates','wbench','Cable')],{req:{cert:'electric'},diff:2});
AJ('plumber','build','🔧','Plumber','Construction yard, and call-outs',13,13,[7,18],rk('Plumber'),'Stop leaks and fit pipes around town.',[V_('Fix a leak','house',[['Water is coming through the ceiling. You','Shut the water off first','Catch it in a mug','Turn on the heating']]),T_('Cut and join pipe','wbench'),F_('Collect the parts','crates','wbench','Fittings')],{req:{cert:'plumb'},diff:2});
AJ('consup','build','👷','Construction Supervisor','Construction yard',17,12,[7,17],rk('Construction Supervisor'),'Check the work is safe and on schedule.',[V_('Inspect a site','house',[['A worker has no helmet. You','Stop them until they wear one','Look away','Take yours off too']]),Qd('q','Read the plans','desk',[['The wall on the plan is in the wrong place. You','Check with the architect','Guess','Build both']]),W_('Sign off materials','pallet')],{req:{any:{construction:3,electric:3,plumber:3},cert:'safety'},diff:2});
AJ('sitemgr','build','🏗️','Site Manager','Construction yard',24,15,[7,17],rk('Site Manager'),'Own the whole project from foundations to keys.',[T_('Schedule the build','desk'),V_('Walk a project','street',[['The job is a week behind. You','Replan and tell the client','Hide it','Skip the safety checks']]),W_('Run the safety briefing','table',4)],{week:1,req:{any:{consup:3},cert:'mgmt'},diff:3});
/* public service */
AJ('dispatcher','pub','📡','Emergency Dispatcher','Fire station control desk',13,10,[0,24],rk('Dispatcher'),'Take emergency calls and send the right help, fast.',[Qd('c','Take an emergency call','desk',[['There is smoke next door!','Send fire crews, get the address','Ask them to ring later','Send a taxi'],['Someone has collapsed.','Send an ambulance and guide them','Send a plumber','Put them on hold'],['A cat is up a tree.','Log it as non-urgent','Sound every siren','Hang up']]),T_('Track the units','desk')],{diff:2});
AJ('firefighter','pub','🚒','Firefighter','Fire station',15,14,[0,24],['Recruit','Firefighter','Leading Firefighter','Watch Manager','Station Officer'],'Keep the kit ready and answer call-outs.',[T_('Check the breathing kit','locker'),V_('Answer a call-out','house',[['Fire behind a closed door. You','Feel the door and stay low','Fling it open','Take a photo']]),W_('Maintain the engine','ftruck',3.5)],{req:{cert:'fire'},diff:3});
AJ('police','pub','👮','Police Officer','Police station',15,13,[0,24],['Constable','Senior Constable','Sergeant','Inspector','Chief Inspector'],'Patrol, take statements and do the paperwork. You do not get to arrest anyone yet.',[V_('Patrol a street','street',[['Someone reports a broken window. You','Take a statement and look around','Tell them to sweep it','Arrest the window']]),Qd('c','Take a statement','desk',[['My bike was taken.','Record time, place and description','Say bikes come and go','Laugh']]),W_('Write up the report','desk',3.5)],{req:{cert:'police',rep:10,clean:1,any:{security:2,dispatcher:2,firefighter:2}},diff:3});
/* other */
AJ('journalist','other','📰','Journalist','Newspaper office, and the streets',11,13,[8,22],['Junior Reporter','Reporter','Senior Reporter','Features Editor','Chief Editor'],'Find the story, check the facts, write it up.',[V_('Interview a local','street',[['They say the council is corrupt. You','Ask what they actually saw','Print it as fact','Make up a quote']]),V_('Visit the scene','shop',[['The owner does not want to talk. You','Respect that and ask neighbours','Follow them home','Invent it']]),T_('Write and file the report','desk',4)],{diff:2});
AJ('photo','other','📷','Photographer','Newspaper office, and on location',9,12,[8,21],rk('Photographer'),'Get the shot the story needs.',[V_('Photograph a location','shop',[['The light is behind your subject. You','Move so it falls on them','Shoot anyway','Close your eyes']]),V_('Photograph a local','street',[['They look nervous. You','Ask permission and chat first','Snap and run','Use a huge flash']]),W_('Edit the photos','desk')],{side:1});
AJ('fitness','other','🏋️','Fitness Instructor','Gym',10,9,[6,22],rk('Instructor'),'Run classes and keep people training safely.',[T_('Lead a class','gymkit',4),Qd('c','Help a member','gymkit',[['My back hurts when I lift.','Stop and check their form','Add weight','Look away']]),W_('Reset the equipment','gymkit')],{req:{cert:'fitness'},side:1});
AJ('trainer','other','🥇','Personal Trainer','Gym',14,13,[6,21],rk('Personal Trainer'),'One client at a time, and results they can feel.',[T_('Coach a session','gymkit',4),Qd('q','Write a training plan','desk',[['A beginner wants results in a week. You','Set a steady, honest plan','Promise miracles','Train them all night']]),V_('Run with a client','street',[['They want to give up. You','Slow down and encourage them','Sprint away','Shout']])],{req:{any:{fitness:3},cert:'fitness'},diff:2});
AJ('estate','other','🏘️','Real Estate Agent','Estate agency',9,14,[9,18],rk('Estate Agent'),'Show homes and match buyers to them.',[V_('Show a property','house',[['“Is there any damp?”','Tell them what you know','Certainly not (there is)','Change the subject']]),Qd('c','Advise a buyer','desk',[['I can barely afford it.','Suggest something in budget','Push the mansion','Laugh']]),W_('List a new property','desk')],{req:{cert:'estate'},diff:2});
AJ('propmgr','other','🔑','Property Manager','Estate agency',18,13,[9,18],rk('Property Manager'),'Look after tenants and buildings.',[V_('Visit a tenant','house',[['“The heating is broken.”','Book a repair today','Wear a coat','Raise the rent']]),T_('Collect and log rent','desk'),F_('File the leases','desk','cab','Lease')],{week:1,req:{any:{estate:3},cert:'estate'},diff:2});
/* the two existing ladders the player already knows, renamed to read as careers */
JB.shop.t=['Shop Assistant','Senior Shop Assistant','Shift Supervisor','Assistant Store Manager','Store Manager'];
JB.restaurant.t=['Kitchen Assistant','Cook','Chef','Head Chef','Restaurant Manager'];
const CATOF={delivery:'trans',taxi:'trans',truck:'trans',shop:'retail',warehouse:'retail',construction:'build',mechanic:'build',cleaner:'build',security:'pub',restaurant:'food',factory:'other',farmer:'other',courier:'trans',owner:'off',fisherman:'other'};
const catOf=id=>(CAR[id]&&CAR[id].cat)||CATOF[id]||'other';
/* jobs whose days are up to you */
const FLEX=new Set(['delivery','taxi','courier','owner','fisherman','farmer','photo','journalist','sales','trainer','truck']);
const WDAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
/* ---------- workplaces the city did not have: houses that are not homes, fitted out ---------- */
const WPL=[
 {t:'office',n:'Northgate Offices',ic:'🏢',col:'#3a6a9a',roof:'#2f4f78',wall:'#c8d4dc',jobs:['officeasst','recept','accountant','sales']},
 {t:'office',n:'Meridian Business House',ic:'🏛️',col:'#5a5a8a',roof:'#3a3a5a',wall:'#d4d0c4',jobs:['officemgr','bizmgr','director','cleaner','courier','security']},
 {t:'hotel',n:'The Harbourlight Hotel',ic:'🏨',col:'#a0522d',roof:'#7a3a2a',wall:'#e8d8c0',jobs:['hotelrec','hotelmgr','cleaner']},
 {t:'fire',n:'Central Fire Station',ic:'🚒',col:'#c8281e',roof:'#a01e18',wall:'#d8c8b8',jobs:['firefighter','dispatcher'],all:1},
 {t:'news',n:'The City Ledger',ic:'📰',col:'#444a55',roof:'#4a505c',wall:'#e0dccc',jobs:['journalist','photo']},
 {t:'gym',n:'Iron Works Gym',ic:'🏋️',col:'#d87a20',roof:'#b85a10',wall:'#c8c8d0',jobs:['fitness','trainer']},
 {t:'depot',n:'City Transit Depot',ic:'🚌',col:'#2a8a5a',roof:'#1f6a44',wall:'#d0d8c8',jobs:['busdriver','transup']},
 {t:'yard',n:'Brickfield Construction',ic:'🏗️',col:'#c8a020',roof:'#9a7a10',wall:'#d8c8a0',jobs:['construction','electric','plumber','consup','sitemgr']}];
const CSAY={near:['Morning.','Busy one today.','Have you seen my stapler?','Break at three?','The boss is in a good mood.','Do not use the second kettle.'],
 chat:['I have been here two years now.','Show up on time and you will go far.','They promote from inside here.','Training pays for itself.','Somebody ate my lunch again.','Payday cannot come soon enough.'],
 boss:{friendly:['Good to see you!','You are doing fine. Keep it up.'],greedy:['Time is money.','I pay for work, not for standing about.'],suspicious:['I have my eye on you.','Where exactly have you been?'],lazy:['Mm? Oh. Carry on.','Whatever gets it done.'],helpful:['Need a hand with anything?','Ask me anything about the job.'],aggressive:['Move it!','No excuses.']}};
/* ---------- the module ---------- */
const Career={actors:[],tab:'now',cat:'off',quiz:null,day:-1,_t:0,
 fresh(){return{rank:{},rec:{},certs:{},tried:{},hist:[],pay:[],owed:0,block:{},shifts:0,hours:0,earned:0,promos:0,ev:null,evDay:-1,day:-1,told:{}}},
 S(){return CRS.S||(CRS.S=this.fresh())},
 xpLevel(id){const x=Jobs.xp[id]|0;let l=1;for(let i=1;i<LV.length;i++)if(x>=LV[i])l=i+1;return l},
 rec(id){const S=this.S();return S.rec[id]||(S.rec[id]={q:70,s:70,r:70,shifts:0,tasks:0,hours:0,slot:0,flex:1,miss:[],att:-1,warn:0,raise:0,good:0})},
 perf(id){const r=this.rec(id);return Math.round(r.q*.4+r.s*.25+r.r*.35)},
 perfWord(p){return p>=85?'Excellent':p>=70?'Good':p>=55?'Fair':p>=40?'Poor':'At risk'},
 bump(id,k,v){const r=this.rec(id);r[k]=Math.max(0,Math.min(100,r[k]*.85+v*.15))},
 held(){return['main','side'].filter(s=>Jobs[s]).map(s=>Object.assign({slot:s},Jobs[s]))},
 tell(msg,slot){let shown=false;try{if(Ph.carried()&&Ph.S().notify){Ph.note(msg,'work');shown=true}}catch(e){}if(!shown)toast('💼 '+msg)},
 /* ---------- pay ---------- */
 rate(id){const C=CAR[id],J=JB[id];return Math.round((C?C.rate:J.hr||0)*Jobs.lmul(id)*Eco.wi())},
 weekly(id){return!!(CAR[id]&&CAR[id].week)},
 nextPay(){const d=(4-Ev.day%7+7)%7;return d===0?'today (Friday)':'Friday (in '+d+' day'+(d>1?'s':'')+')'},
 record(label,a){const P=this.S().pay,h=P[0];this.S().earned+=a;if(h&&h.d===Ev.day&&h.l===label){h.a+=a;return}P.unshift({d:Ev.day,l:label,a});if(P.length>30)P.pop()},
 payday(){const S=this.S();if(!S.owed)return;const a=S.owed;S.owed=0;Eco.earn(a,'Salary: weekly pay',true);Jobs.st.earned+=a;this.tell('Payday: $'+a+' has gone into your bank account.')},
 /* ---------- shifts ---------- */
 slots(id){const[a,b]=JB[id].hrs,len=b-a;if(len<=10)return len<=6?[[a,b]]:[[a,a+5],[b-5,b]];const out=[[Math.max(a,7),Math.max(a,7)+5],[12,17],[17,Math.min(b,22)]];if(b-a>=20)out.push([22,28]);return out.filter(([x,y])=>y-x>=3&&x>=a&&y<=Math.max(b,a+24))},
 slotName([a]){return a<11?'Morning':a<16?'Afternoon':a<21?'Evening':'Night'},
 slotTxt(s){return this.slotName(s)+' '+s[0]+':00–'+(s[1]%24)+':00'},
 slotOf(id){const L=this.slots(id);return L[this.rec(id).slot%L.length]},
 days(j){const h=hash(j.b.x,j.b.y,1201);return[[0,2,4],[1,3,5],[0,3,5],[1,4,6]][h*4|0]},
 rotaDay(j,day){const r=this.rec(j.id);return!r.flex&&day>j.since&&this.days(j).includes(day%7)},
 upcoming(j){const out=[];if(this.rec(j.id).flex)return out;for(let d=Ev.day;out.length<3&&d<Ev.day+14;d++){const s=this.slotOf(j.id);if(this.days(j).includes(d%7)&&d>j.since&&!(d===Ev.day&&(this.rec(j.id).att===d||Env.t>=s[1])))out.push((d===Ev.day?'Today':d===Ev.day+1?'Tomorrow':WDAY[d%7])+' '+s[0]+':00–'+(s[1]%24)+':00')}return out},
 overlap(a,b){return a[0]<b[1]&&b[0]<a[1]},
 /* pick a shift that does not clash with the other job */
 fitSlot(id){const other=this.held().find(j=>j.id!==id&&!this.rec(j.id).flex),L=this.slots(id);if(!other)return 0;const o=this.slotOf(other.id),i=L.findIndex(s=>!this.overlap(s,o));return i},
 missed(j){const r=this.rec(j.id);r.miss=r.miss.filter(d=>Ev.day-d<=7);r.miss.push(Ev.day-1);r.r=Math.max(0,r.r-14);const n=r.miss.length,nm=Jobs.employer(j.b).name;
  if(n>=3&&r.warn){this.dismiss(j,'missed shifts')}else if(n>=2){r.warn=1;this.tell(nm+': “That is '+n+' missed shifts this week. One more and you are out.”')}else this.tell(nm+': “You missed your shift yesterday. Please let it be the last time.”')},
 dismiss(j,why){const slot=Jobs.main&&Jobs.main.id===j.id?'main':'side';this.S().block[this.bk(j.id,j.b)]=Ev.day+3;this.S().told.left=j.id;
  Jobs.quit(slot);this.log(j.id,j.b,'Dismissed ('+why+')');const r=this.rec(j.id);r.warn=0;r.miss=[];r.q=r.s=r.r=60;this.tell('You have been dismissed from '+JB[j.id].n+' for '+why+'. Your experience is kept.')},
 bk(id,b){return id+'@'+World.blds.indexOf(b)},
 log(id,b,what){const H=this.S().hist;H.unshift({d:Ev.day,id,at:bName(b),what});if(H.length>30)H.pop()},
 /* ---------- promotion ---------- */
 needs(id){const l=Jobs.lvl(id);if(l>=5||id==='owner')return null;const r=this.rec(id),p=this.perf(id),perf=[0,55,60,65,70][l],sh=[0,1,3,5,8][l];
  return{to:JB[id].t[l],xp:[Jobs.xp[id]|0,LV[l]],perf:[p,perf],shifts:[r.shifts,sh],ok:(Jobs.xp[id]|0)>=LV[l]&&p>=perf&&r.shifts>=sh}},
 needTxt(n){const m=(a,b)=>(a>=b?'✓ ':'✗ ')+Math.min(a,b)+'/'+b;return'Experience '+m(...n.xp)+' · Performance '+(n.perf[0]>=n.perf[1]?'✓ ':'✗ ')+n.perf[0]+' (need '+n.perf[1]+') · Shifts '+m(...n.shifts)},
 promote(id){const n=this.needs(id);if(!n||!n.ok){toast('You are not eligible for promotion yet.');return false}const S=this.S(),j=this.held().find(j=>j.id===id);if(!j){toast('You need to be in this job to be promoted.');return false}
  S.rank[id]=Jobs.lvl(id)+1;S.promos++;PD.rep=Math.min(100,PD.rep+2);delete S.told[id];this.log(id,j.b,'Promoted to '+Jobs.title(id));this.tell('Congratulations! You are now '+Jobs.title(id)+'. Pay x'+Jobs.lmul(id).toFixed(2)+'.');Jobs.chk();return true},
 /* ---------- qualifications ---------- */
 train(k){const C=CERTS[k],S=this.S();if(S.certs[k])return;if(Jobs.shift){toast('Finish your shift first.');return}if(typeof Prison!=='undefined'&&Prison.on){toast('No courses in here.');return}
  if(S.tried[k]===Ev.day){toast('You can retake the course tomorrow.');return}if(Env.t>=21||Env.t<8){toast('Courses run from 08:00 to 21:00.');return}
  const fee=this.fee(k);if(PD.money<fee){toast('The course costs $'+fee+'.');return}if(!Eco.spend(fee,'Training: '+C.n))return;S.tried[k]=Ev.day;Env.t=Math.min(23.9,Env.t+2);let right=0,i=0;
  const ask=()=>{if(i>=C.q.length){const pass=right>=2;if(pass){S.certs[k]=Ev.day+1;Jobs.chk()}return N(pass?'You pass! You now hold the '+C.n+'.':'You got '+right+' of '+C.q.length+'. Not quite. You can retake it tomorrow.',['OK',()=>null])}
    const[q,...a]=C.q[i++],opts=a.map((t,n)=>[t,n===0]).sort(()=>Math.random()-.5);return N('Question '+i+' of '+C.q.length+':\n'+q,...opts.map(([t,ok])=>[t,()=>{if(ok)right++;return ask()}]))};
  const n=ask();panel('🎓 '+C.n,n.t,n.c)},
 fee(k){const e=this.S().ev;return Math.round(CERTS[k].c*Eco.ci()*(e&&e.t==='train'&&e.d===Ev.day&&e.k===k?.5:1))},
 /* ---------- leaving and joining ---------- */
 /* the nearest open employer for a job */
 where(id){return World.blds.filter(b=>b.jobs&&b.jobs.includes(id)&&!b.ab&&b.dx!=null).sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))[0]||null},
 mark(b){Jobs.wp=b;toast('📍 Waypoint set: '+bName(b))},
 /* apply from the phone or job screen: the same checks and odds as in person */
 apply(id,b){const n=Jobs.applyNode(b,id);panel('Application: '+JB[id].n,n.t,n.c)},
 /* ---------- the employer conversation ---------- */
 bossNode(b){const em=Jobs.employer(b),mine=this.held().filter(j=>j.b===b),back=['Back',()=>this.bossNode(b)],bye=['Goodbye',()=>null],line=(CSAY.boss[em.pers]||CSAY.boss.helpful),ch=[];
  for(const j of mine){const id=j.id,n=this.needs(id);
   if(n&&n.ok)ch.push(['Ask for the promotion ('+n.to+')',()=>{this.promote(id);return N('"You have earned it. Welcome to the role."',back)}]);
   ch.push(['How am I doing? ('+JB[id].n+')',()=>N(this.report(id)+(n?'\n\nNext: '+n.to+'\n'+this.needTxt(n):'\n\nYou are at the top.'),back)]);
   ch.push(['My shifts ('+JB[id].n+')',()=>this.shiftNode(j,b)]);
   if(!Jobs.shift)ch.push(['Clock in ('+JB[id].n+')',()=>{Dlg.close(true);Jobs.start(j.slot);return 0}]);
   else if(Jobs.shift.slot===j.slot)ch.push(['Clock out',()=>{Dlg.close(true);Jobs.end('You clocked out.');return 0}]);
   const e=this.S().ev;if(e&&e.t==='meet'&&e.d===Ev.day&&e.id===id&&!e.done)ch.push(['Join the staff meeting',()=>{e.done=1;Env.t=Math.min(23.9,Env.t+.5);this.bump(id,'r',100);this.bump(id,'q',90);return N('You sit through the meeting. It is noticed.',back)}]);
   ch.push(['Resign ('+JB[id].n+')',()=>N('"Are you sure?"',['Yes, I resign',()=>{Jobs.quit(j.slot);return N(em.pers==='friendly'||em.pers==='helpful'?'"We will miss you. The door is open."':'"Fine. Hand in your badge."',['OK',()=>null])}],back)])}
  for(const id of(b.jobs||[]))if(!mine.some(j=>j.id===id))ch.push(['Vacancy: '+JB[id].n,()=>Jobs.ivNode(b,id)]);
  ch.push(bye);return N(em.name+': "'+line[(Ev.day+(mine.length?1:0))%line.length]+'"',...ch)},
 shiftNode(j,b){const r=this.rec(j.id),L=this.slots(j.id),back=['Back',()=>this.bossNode(b)],ch=[];
  L.forEach((s,i)=>ch.push([(!r.flex&&r.slot%L.length===i?'● ':'')+this.slotTxt(s),()=>{const other=this.held().find(o=>o.id!==j.id&&!this.rec(o.id).flex);if(other&&this.overlap(s,this.slotOf(other.id)))return N('"That clashes with your other job."',back);r.slot=i;r.flex=0;r.att=Ev.day;return N('"Done. Your days are '+this.days(j).map(d=>WDAY[d]).join(', ')+'."',back)}]));
  if(FLEX.has(j.id)||r.wasFlex)ch.push([(r.flex?'● ':'')+'Flexible (no set days)',()=>{r.flex=1;return N('"Come in when it suits you."',back)}]);ch.push(back);
  return N('"Which shift suits you?" Set days earn reliability when you turn up, and count against you when you do not.',...ch)},
 report(id){const r=this.rec(id),p=this.perf(id),tips=[];if(r.q<65)tips.push('take care over tasks and answers');if(r.s<65)tips.push('do not keep customers waiting');if(r.r<65)tips.push('turn up for your set shifts');
  return JB[id].ic+' '+Jobs.title(id)+'\nPerformance '+p+'/100 ('+this.perfWord(p)+')\nQuality '+Math.round(r.q)+' · Customers '+Math.round(r.s)+' · Reliability '+Math.round(r.r)+'\nShifts '+r.shifts+' · Tasks '+r.tasks+' · Hours '+r.hours.toFixed(1)+(r.raise?'\nPerformance raise: +'+r.raise+'%':'')+(r.warn?'\n⚠ You are on a warning.':'')+(tips.length?'\nTo improve: '+tips.join('; ')+'.':'\nNo complaints.')},
 /* ---------- occasional events, at most one a day ---------- */
 event(){const S=this.S(),J=this.held().filter(j=>j.id!=='owner');if(!J.length||S.evDay===Ev.day)return;S.evDay=Ev.day;if(Math.random()>.4)return;
  const j=J[Math.random()*J.length|0],nm=Jobs.employer(j.b).name,id=j.id,at=bName(j.b),t=['extra','busy','praise','sick','meet','train','vacancy'][Math.random()*7|0];
  if(t==='extra'||t==='sick'){S.ev={t,d:Ev.day,id,mul:1.3};this.tell(t==='extra'?nm+': “Fancy an extra shift today? It pays 30% more.”':nm+': “Someone has called in sick. Cover today and it pays 30% more.”')}
  else if(t==='busy'){S.ev={t,d:Ev.day,id,mul:1.2};this.tell(at+' is unusually busy today: 20% better pay if you work.')}
  else if(t==='praise'){this.bump(id,'s',100);this.tell(nm+': “A customer asked me to pass on their thanks.”')}
  else if(t==='meet'){S.ev={t,d:Ev.day,id};this.tell(nm+': “Staff meeting at '+at+' today. Speak to me there.”')}
  else if(t==='train'){const k=Object.keys(CERTS).filter(k=>!S.certs[k]);if(!k.length)return;const c=k[Math.random()*k.length|0];S.ev={t,d:Ev.day,id,k:c};this.tell(nm+': “The '+CERTS[c].n+' course is half price today. Worth a look.”')}
  else{const L=World.blds.filter(b=>b.jobs&&b.dx!=null&&b!==j.b),b=L[Math.random()*L.length|0];if(b)this.tell(bName(b)+' is advertising for a '+JB[b.jobs[Math.random()*b.jobs.length|0]].n+'.')}},
 /* ---------- every frame ---------- */
 update(dt){const S=this.S();this.tickActors(dt);if((this._t-=dt)>0)return;this._t=.5;
  if(S.day<0)S.day=Ev.day;
  if(S.day!==Ev.day){const free=!(typeof Prison!=='undefined'&&Prison.on);for(const j of this.held()){const y=Ev.day-1;if(free&&this.rotaDay(j,y)&&this.rec(j.id).att!==y)this.missed(j)}
   if(Math.floor((S.day+2)/7)!==Math.floor((Ev.day+2)/7))this.payday();S.day=Ev.day}
  if(Env.t>=8)this.event();
  for(const j of this.held()){const id=j.id;if(S.rank[id]==null)S.rank[id]=1;
   if(this.rotaDay(j,Ev.day)){const s=this.slotOf(id),k='r'+id;if(S.told[k]!==Ev.day&&Env.t>=s[0]-1&&Env.t<s[0]&&!Jobs.shift){S.told[k]=Ev.day;this.tell('Shift soon: '+JB[id].n+' at '+s[0]+':00, '+bName(j.b)+'.')}}
   const n=this.needs(id);if(n&&n.ok&&!S.told[id]){S.told[id]=1;this.tell(Jobs.employer(j.b).name+': “You are ready for '+n.to+'. Come and see me, or accept it on the Jobs screen.”')}}},
 /* ---------- colleagues and managers inside workplaces ---------- */
 populate(b){this.actors=[];if(!b.jobs||b.ab)return;const work=b.work||b.agency||b.leg==='police'||b.n==='Factory'||b.n==='Warehouse';if(!work)return;
  const s=Math.floor(hash(b.x,b.y,1210)*300),spots=this.spots(),W=Int.W,aisle=Math.min(Int.H-34,96);
  const add=(role,x,y,i)=>{this.actors.push({role,x,y,path:[],t:2+Math.random()*4,say:null,aisle,d:Food.look(s+i*11,{sc:role==='boss'?'#2a2a34':['#4a6aa8','#6a8a4a','#8a5a7a'][i%3],pc:'#2a2a34'})})};
  add('boss',W-40,aisle,1);const n=Env.t>=7&&Env.t<20?2:1;for(let i=0;i<n;i++){const p=spots[(s+i*3)%Math.max(1,spots.length)]||[40+i*60,aisle];add('mate',p[0],p[1],i+2)}},
 spots(){return Int.o.filter(o=>['desk','cab','wbench','crates','pallet','shelf','locker','gymkit','machine','ftruck'].includes(o.k)).map(o=>Int.out(o))},
 tickActors(dt){const b=Pl.in;if(!b){this.actors=[];return}for(const a of this.actors){if(a.say&&(a.say[1]-=dt)<=0)a.say=null;const d=a.d;
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,L=Math.hypot(dx,dy),st=28*dt;if(L<=st){a.x=p.x;a.y=p.y;a.path.shift()}else{a.x+=dx/L*st;a.y+=dy/L*st;d.face=NPC.fdir(dx,dy)}d.vx=a.path.length?28:0;d.anim+=dt;continue}
   d.vx=0;a.t-=dt;if(!a.say&&(a.hush||0)<=0&&Math.hypot(Pl.x-a.x,Pl.y-a.y)<24&&Math.random()<dt*.6){const em=Jobs.employer(b);a.say=[pickA(a.role==='boss'?(CSAY.boss[em.pers]||CSAY.boss.helpful):CSAY.near),2.4];a.hush=15}a.hush=(a.hush||0)-dt;
   if(a.t<=0){const spots=this.spots(),mate=this.actors.find(x=>x!==a&&x.role==='mate'&&!x.path.length);a.t=5+Math.random()*7;const br=Math.random()<.2&&mate,p=br?[mate.x+12,mate.y]:spots[Math.random()*spots.length|0];
    if(!p)continue;a.path=[{x:a.x,y:a.aisle},{x:p[0],y:a.aisle},{x:p[0],y:p[1]}];
    if(br)a.say=[pickA(CSAY.chat),3];else if(a.role==='boss'&&Math.random()<.35&&Jobs.shift&&Jobs.shift.b===b)a.say=[pickA(['Good work, carry on.','Watch the time.','Nice and tidy, please.','When you are ready.']),3]}}},
 /* ---------- saved games ---------- */
 afterLoad(){const S=this.S();
  /* saves from before careers: the rank you had reached is yours, and your current job stays flexible */
  for(const id in Jobs.xp)if(S.rank[id]==null){S.rank[id]=this.xpLevel(id);this.rec(id).shifts=Math.max(this.rec(id).shifts,3)}
  for(const j of this.held())if(S.rank[j.id]==null)S.rank[j.id]=1;
  /* a house that became a workplace but that this save already lives in or owns goes back to being a house */
  for(const b of World.blds){if(!b.work)continue;const i=World.blds.indexOf(b);if((typeof PRS!=='undefined'&&PRS.S&&PRS.S.own[i])||(Housing.S.home&&Housing.S.home.b===b)){delete b.work;delete b.hn;b.jobs=null}}
  this.actors=[];if(Pl.in)this.populate(Pl.in)},
 /* ---------- city setup ---------- */
 gen(){const all=World.blds,free=all.filter(b=>['House','Apartments'].includes(b.n)&&b.w>=5&&!b.biz&&!b.ab&&!b.list&&b.dc!=null&&b.dx!=null&&!b.hq&&!b.fac&&!b.sec&&!b.leg&&!b.own&&!b.kp&&!b.agency&&!(b.jobs&&b.jobs.length));
  let reserved=[];try{reserved=SQ.reserved().concat(SQD.map(q=>(SQ.home(q)||{}).bi))}catch(e){}
  const C=free.filter(b=>!reserved.includes(all.indexOf(b))).sort((a,b)=>(([0,1,4].includes(World.sites[a.site].t)?0:1)-([0,1,4].includes(World.sites[b.site].t)?0:1))||(hash(a.x,a.y,1202)-hash(b.x,b.y,1202))),used=[];
  for(const w of WPL){let b=null;for(const gap of[30,14,4]){b=C.find(c=>!used.includes(c)&&!used.some(u=>Math.hypot(u.x-c.x,u.y-c.y)<gap)&&!used.some(u=>gap>14&&u.site===c.site&&used.length<World.sites.length/3));if(b)break}
   if(!b)break;used.push(b);b.work=w.t;b.hn=w.n;b.jobs=w.jobs.slice();b.lock=0;b.hrs=w.all?[0,24]:[6,23];b.awn=1;b.roof=w.roof;b.wall=w.wall;b.res=[]}
  /* the rest of the positions go to the employers already in town, spread around */
  const give=(list,ids,every)=>{list.forEach((b,i)=>{const L=b.jobs||(b.jobs=[]);ids.forEach((id,k)=>{if((i+k)%every===0&&!L.includes(id))L.push(id)})})};
  const order=L=>L.sort((a,b)=>hash(a.x,a.y,1203)-hash(b.x,b.y,1203));
  const eat=order(all.filter(b=>b.biz==='restaurant'&&!b.ab));give(eat.filter(b=>typeof Food!=='undefined'&&Food.kind(b)&&Food.kind(b).service),['waiter'],1);give(eat.filter(b=>b.food!=='cafe'&&b.food!=='bakery'),['chef','restmgr'],2);give(eat.filter(b=>b.food==='cafe'||b.food==='bakery'),['barista'],1);
  const shops=order(all.filter(b=>['grocery','clothing','hardware','medical','weapons','petrol'].includes(b.biz)&&!b.ab));give(shops,['cashier'],2);give(shops,['stock'],3);give(shops,['storesup'],4);give(shops,['storemgr'],5);
  give(all.filter(b=>b.leg==='police'&&b.dc!=null),['police'],1);give(all.filter(b=>b.agency),['estate','propmgr'],1)}};
/* ================= duties: one engine drives every new position ================= */
{const J=Jobs,pk=a=>a[Math.random()*a.length|0],inside=sh=>Pl.in===sh.b,
 SPOT={desk:['desk','cnt'],cab:['cab','locker','shelf','drawer'],cnt:['cnt','desk','teller'],table:['table','desk'],stove:['stove','kc'],kc:['kc','stove'],fridge:['fridge','crates'],crates:['crates','pallet','cab'],shelf:['shelf','rack','cab'],
  wbench:['wbench','desk'],pallet:['pallet','crates'],locker:['locker','cab'],bed:['bed','sofa'],sofa:['sofa','chair'],gymkit:['gymkit'],ftruck:['ftruck','wbench']};
 /* a free square beside a piece of furniture */
 const at=(name,n)=>{let L=Int.o.filter(o=>(SPOT[name]||[name]).includes(o.k));let p=null;
  /* mall stores have their own counters and displays, and the bins are the thing to empty there */
  if(Int.b&&Int.b.mall&&(!L.length||name==='cab'))L=Int.o.filter(o=>({desk:['minfo','mcnt'],cnt:['mcnt','minfo'],shelf:['mdisp'],cab:['mbin'],table:['table','mbin','sofa']}[name]||[]).includes(o.k)).concat(name==='cab'?[]:L);
  /* the airport has its own counters, gates and belts */
  if(Int.b&&Int.b.air){const A=Int.o.filter(o=>({desk:['desk','ainfo','acheck','agdesk','ataxid'],cnt:['acheck','ainfo','agdesk','mcnt','ataxid'],shelf:['abelt','mdisp'],cab:['cab','mbin','abelt','mdisp'],table:['aseat','asec','table']}[name]||[]).includes(o.k));if(A.length)L=A}/* in a mall, only use furniture you can actually stand beside */
  if(Int.b&&(Int.b.mall||Int.b.air))L=L.filter(o=>{const q=Int.out(o);return!Int.hit(q[0]-5,q[1]-3,10,5)});
  if(L.length){const o=L[(n|0)%L.length],q=Int.out(o);p=[q[0]-7,q[1]-8]}if(!p){const f=Int.free(14,10);p=f?[f[0],f[1]]:[Int.W/2-7,Int.H-40]}return{x:p[0],y:p[1],w:14,h:10}};
 const score=(sh,q,cust)=>{const id=sh.id;Career.bump(id,'q',q*100);if(cust)Career.bump(id,'s',q*100)};
 const finish=(sh,q,cust)=>{const d=sh.data,u=d.u,C=CAR[sh.id],e=Career.S().ev;d.objs.forEach(o=>J.drop(sh,o));d.objs=[];d.u=null;J.carry=null;score(sh,q,cust);
  let amt=C.task*.75*(.35+.65*q);if(e&&e.d===Ev.day&&e.id===sh.id&&e.mul)amt*=e.mul;J.pay(sh,amt,6+Math.round(q*6),u.n+(q<.5?' (poor)':''));d.wait=1.5;
  /* the next task is handed out at work, so say so straight away */if(J.shift===sh&&!inside(sh))back(sh)};
 const back=sh=>J.task(sh,{label:'Go back to '+bName(sh.b)+' for your next task',tx:sh.b.dx,ty:sh.b.dy});
 /* a question; a wrong answer costs quality but the task still counts */
 const ask=(sh,u,cust,done)=>{const list=u.k==='v'?u.then:u.q,[q,...a]=pk(list),opts=a.map((t,i)=>[t,i===0]).sort(()=>Math.random()-.5),cur=sh.data.u;
  panel(u.n,(cust?'Customer: "'+q+'"':q),opts.map(([t,ok])=>[t,()=>{if(J.shift!==sh||sh.data.u!==cur)return null;done(ok?1:.15);return N(ok?(cust?'"Thank you, that is just what I needed."':'Good call.'):(cust?'"That is not very helpful."':'That was not the best choice.'),['OK',()=>null])}]))};
 const place=sh=>{const d=sh.data,u=d.u,add=(spot,n,s)=>{const o=J.iobj(Object.assign(at(spot,n),s));sh.objs.push(o);d.objs.push(o);return o};d.objs=[];
  if(u.k==='w')add(u.at,d.n,{sub:'slot',name:u.n,El:u.n,E:()=>J.work(u.n+'...',u.s,()=>finish(sh,.9),3)});
  else if(u.k==='t')add(u.at,d.n,{sub:'slot',name:u.n,El:u.n,E:()=>J.timing(u.n,u.r,sc=>finish(sh,.25+.75*sc))});
  else if(u.k==='q')add(u.at,d.n,{sub:'slot',name:u.n,El:u.n,E:()=>ask(sh,u,false,q=>finish(sh,q))});
  else if(u.k==='c'){add(u.at,d.n,{sub:'cust',name:u.n,El:u.n,E:()=>ask(sh,u,true,q=>finish(sh,q,true))});d.patience=55;toast('🛎️ '+u.n+': someone is waiting.')}
  else if(u.k==='f'){if(!d.got)add(u.at,d.n,{sub:'box',name:u.item,El:'Pick up '+u.item.toLowerCase(),E:()=>{if(J.carry)return toast('Your hands are full.');J.carry={l:u.item};d.got=1;d.objs.forEach(o=>J.drop(sh,o));place(sh)}});
   else add(u.to,d.n+1,{sub:'slot',name:u.n,El:u.n,E:()=>{d.got=0;finish(sh,.9)}})}};
 const PLACE={house:b=>['House','Cabin','Apartments','Farmhouse'].includes(b.n)&&!b.work&&!b.med,shop:b=>!!(b.biz&&b.kp),office:b=>b.work==='office'||b.biz==='bank',street:b=>true};
 const outdoor=(sh,keep)=>{const d=sh.data,u=d.u,b=sh.b;
  if(u.k==='v'){/* keep is the target of a saved shift, so loading leaves you heading to the same place */let sp,label;if(keep&&keep.tx!=null){sp=[keep.tx,keep.ty];label=keep.label}else{const t=J.pickB(x=>x!==b&&PLACE[u.to](x),b.dx,b.dy,6,45);if(!t){d.u=null;return}sp=J.doorSpot(t);label=u.n+': '+bName(t)}
   d.objs=[J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:u.n,El:u.n,E:()=>{if(Pl.veh)return toast('Get out of the vehicle first.');ask(sh,u,false,q=>finish(sh,q))}})];J.task(sh,{label,tx:sp[0],ty:sp[1]})}
  else{d.stop=d.stop|0;const sp=J.spotNear(d.stop?d.last[0]:b.dx,d.stop?d.last[1]:b.dy,160,420,t=>t===T.WALK||t===T.CONC);if(!sp){d.wait=2;d.u=null;return}d.last=sp;
   const go=()=>{if(!Pl.veh)return toast('You need to be driving to serve the stop.');if(Math.abs(Pl.veh.spd)>30)return toast('Slow down to stop.');if(Math.hypot(Pl.x-sp[0],Pl.y-sp[1])>50)return toast('Pull up closer to the stop.');
    d.objs.forEach(o=>J.drop(sh,o));d.objs=[];if(++d.stop>=u.stops){d.stop=0;finish(sh,.9,true)}else{toast('🚏 Stop '+d.stop+' of '+u.stops+' served.');outdoor(sh)}};
   d.objs=[J.wobj(sh,{x:sp[0],y:sp[1],sub:'cp',name:'Bus stop',Rl:'Serve the stop',R:go,El:'Serve the stop',E:go})];J.task(sh,{label:u.n+' · stop '+(d.stop+1)+' of '+u.stops,tx:sp[0],ty:sp[1]})}};
 const next=sh=>{const d=sh.data,l=J.lvl(sh.id),L=CAR[sh.id].duties.slice();
  if(l>=3)L.push(Qd('q','Help a colleague','desk',[['A new starter asks how it is done. You','Show them properly','Say work it out','Give them the wrong way']]));
  if(l>=4)L.push(T_('Plan tomorrow’s work','desk',3));
  let u=pk(L);if(L.length>1&&u.n===d.lastName)u=L[(L.indexOf(u)+1)%L.length];d.u=u;d.lastName=u.n;d.n++;d.got=0;d.stop=0;d.objs=[];
  if(u.k==='v'||u.k==='d')outdoor(sh);else if(inside(sh)){place(sh);J.task(sh,{label:u.n})}};
 const generic={begin(sh){sh.data={u:null,n:0,objs:[],wait:0};J.task(sh,{label:'Report for duty at '+bName(sh.b),tx:sh.b.dx,ty:sh.b.dy})},
  enter(sh,b){const d=sh.data;if(b!==sh.b||!d.u||d.u.k==='v'||d.u.k==='d')return;d.objs.forEach(o=>J.drop(sh,o));place(sh)},
  tick(sh,dt){const d=sh.data;if(d.wait>0){d.wait-=dt;return}const u=d.u;
   if(!u){if(!inside(sh)){if(!sh.task||sh.task.tx!==sh.b.dx||sh.task.ty!==sh.b.dy)back(sh);return}next(sh);return}
   if(u.k==='v'||u.k==='d')return;
   if(!inside(sh)){if(sh.task.tx==null)J.task(sh,{label:'Return to '+bName(sh.b)+' – '+u.n,tx:sh.b.dx,ty:sh.b.dy});return}
   if(sh.task.tx!=null)J.task(sh,{label:u.n});
   if(u.k==='c'&&state==='play'&&(d.patience-=dt)<=0){d.objs.forEach(o=>J.drop(sh,o));d.u=null;d.wait=4;Career.bump(sh.id,'s',0);toast('They got tired of waiting and left.')}}};
 for(const id in CAR)JT[id]=generic;
 /* street targets are not part of a save: put them back after loading */
 Career.restore=()=>{const sh=Jobs.shift,d=sh&&CAR[sh.id]&&sh.data,u=d&&d.u;if(!u||(u.k!=='v'&&u.k!=='d'))return;for(const o of(sh.objs||[]))Dyn.remove(o);sh.objs=[];d.objs=[];outdoor(sh,sh.task)}}
/* ================= wiring the existing job system ================= */
{const J=Jobs;
 J.lvl=function(id){if(id==='owner')return Career.xpLevel(id);return(CRS.S&&CRS.S.rank[id])||1};
 J.lmul=function(id){const r=CRS.S&&CRS.S.rec[id];return(1+.18*(this.lvl(id)-1))*(1+((r&&r.raise)||0)/100)};
 /* experience no longer promotes by itself: the employer does, once you have also shown up and done it well */
 J.addXp=function(id,x){const l0=Career.xpLevel(id);this.xp[id]=(this.xp[id]|0)+x;const S=Career.S();if(S.rank[id]==null)S.rank[id]=1;if(id==='owner'&&Career.xpLevel(id)>l0){toast('⭐ Promoted: '+this.title(id)+'!');PD.rep=Math.min(100,PD.rep+2)}};
 const ow=J.wage;J.wage=function(id){return CAR[id]?'$'+Career.rate(id)+'/h + task pay, paid '+(CAR[id].week?'weekly':'each shift'):ow.apply(this,arguments)};
 const or=J.reqs;J.reqs=function(id){const out=or.call(this,id),C=CAR[id],S=Career.S();if(!C)return out;const r=C.req;
  if(r.cert&&!S.certs[r.cert])out.push('the '+CERTS[r.cert].n+' (train from the Jobs screen)');
  if(r.any&&!Object.keys(r.any).some(k=>this.lvl(k)>=r.any[k]&&(this.xp[k]|0)>0))out.push('experience as '+Object.keys(r.any).map(k=>JB[k].n+' rank '+r.any[k]).join(' or '));
  if(r.rep!=null&&PD.rep<r.rep)out.push('reputation of at least '+r.rep);if(r.clean&&(PD.heat>0||(typeof Record!=='undefined'&&Record.lvl()>0)))out.push('a clean record');return out};
 const oa=J.applyNode;J.applyNode=function(b,id){const u=Career.S().block[Career.bk(id,b)];if(u>Ev.day)return N('"You left us too recently. Ask again in '+(u-Ev.day)+' day'+(u-Ev.day>1?'s':'')+'."',['OK',()=>null]);
  if(!FLEX.has(id)&&this.slotFor(id)&&Career.held().length&&Career.fitSlot(id)<0)return N('"Those hours clash with your other job."',['OK',()=>null]);return oa.apply(this,arguments)};
 const oh=J.hire;J.hire=function(id,b,slot){const fit=Math.max(0,Career.fitSlot(id));const r=oh.apply(this,arguments),S=Career.S(),c=Career.rec(id);if(S.rank[id]==null)S.rank[id]=1;
  c.flex=FLEX.has(id)?1:0;c.wasFlex=c.flex;c.slot=fit;c.att=Ev.day;c.miss=[];c.warn=0;delete S.told[id];Career.log(id,b,'Started as '+this.title(id));
  if(!c.flex)Career.tell('Your shifts at '+bName(b)+': '+Career.days(this[slot]).map(d=>WDAY[d]).join(', ')+', '+Career.slotTxt(Career.slotOf(id))+'.');return r};
 const oq=J.quit;J.quit=function(slot){const j=this[slot];if(!j)return;const S=Career.S(),dis=S.told.left===j.id;delete S.told.left;if(!dis){S.block[Career.bk(j.id,j.b)]=Ev.day+2;Career.log(j.id,j.b,'Resigned as '+this.title(j.id))}return oq.apply(this,arguments)};
 const os=J.start;J.start=function(slot){const before=this.shift,r=os.apply(this,arguments),sh=this.shift;if(sh&&sh!==before){const j=this[slot],c=Career.rec(sh.id);
   if(Career.rotaDay(j,Ev.day)&&c.att!==Ev.day){const s=Career.slotOf(sh.id);if(Env.t>s[0]+1&&Env.t<s[1]){c.r=Math.max(0,c.r-4);toast('🕒 Clocked in late.')}else{Career.bump(sh.id,'r',100);toast('🕒 Clocked in on time.')}}c.att=Ev.day}return r};
 const op=J.pay;J.pay=function(sh){const late=sh.task&&sh.task.late;const r=op.apply(this,arguments);const c=Career.rec(sh.id);c.tasks++;if(!CAR[sh.id]){Career.bump(sh.id,'q',late?55:88);Career.bump(sh.id,'s',late?55:85)}return r};
 const oe=J.end;J.end=function(why){const sh=this.shift;if(!sh)return;const id=sh.id,C=CAR[id],c=Career.rec(id),S=Career.S(),e=S.ev,slotj=this[sh.slot];
  let hrs=Math.max(0,(Env.t-sh.t0)+(Ev.day-sh.d0)*24);hrs=Math.min(hrs,12);const done=sh.done,quota=sh.quota;let week=0,hourly=0;
  if(C){const mul=e&&e.d===Ev.day&&e.id===id&&e.mul?e.mul:1;hourly=Math.round(Math.min(hrs,8)*Career.rate(id)*mul*Math.min(1,done/3));
   if(C.week){week=hourly+Math.round(sh.earn);sh.earn=0;S.owed+=week}else sh.earn+=hourly}
  const res=oe.apply(this,arguments);
  if(done>0){c.shifts++;S.shifts++;}c.hours+=hrs;S.hours+=hrs;
  if(done<Math.min(3,quota)&&hrs>1)Career.bump(id,'q',35);else if(done>=quota){Career.bump(id,'r',95);Career.bump(id,'q',95)}
  const p=Career.perf(id);if(p>=80&&done>0){if(++c.good>=5&&c.raise<15){c.good=0;c.raise+=3;Career.tell('Good work: you have earned a 3% raise as '+this.title(id)+'.')}}else c.good=0;
  if(C){const n=Career.needs(id);panel('Shift Report','💼 '+JB[id].n+' – '+why+'\nTasks completed: '+done+' / '+quota+' · Hours: '+hrs.toFixed(1)+'\n'+(C.week?'Added to your salary: $'+week+' (paid '+Career.nextPay()+')':'Pay: see your bank account (hourly $'+hourly+' plus tasks).')+'\nPerformance: '+p+'/100 ('+Career.perfWord(p)+')'+(n?'\nNext rank: '+n.to+(n.ok?' – you are ready!':''):''))}
  if(p<35&&c.shifts>=2&&slotj){if(c.warn>=2)Career.dismiss(slotj,'poor performance');else{c.warn=(c.warn|0)+2;Career.tell('Warning: your work as '+this.title(id)+' is not good enough. Improve or lose the job.')}}
  this.chk();return res};
 const oup=J.update;J.update=function(dt){const r=oup.apply(this,arguments);try{Career.update(dt)}catch(e){console.warn('career',e)}return r}}
/* a record of what you have been paid */
{const oe=Eco.earn;Eco.earn=function(n,label){if(typeof label==='string'&&/^(Salary|Wages|Tips):/.test(label)&&n>0)Career.record(label.replace(/ – .*/,''),Math.round(n));return oe.apply(this,arguments)}}
{const og=genWorld;genWorld=function(){CRS.S=Career.fresh();Career.actors=[];Career.tab='now';const r=og.apply(this,arguments);try{Career.gen()}catch(e){console.warn('career gen',e)}return r}}
Save.ROOTS.push(['Career',()=>CRS.S]);
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Career.afterLoad();Career.restore()}catch(e){console.warn('career load',e)}return r}}
/* workplaces are not homes */
{const oi=Prop.isHome;Prop.isHome=function(b){return!(b&&b.work)&&oi.apply(this,arguments)}}
/* ================= interiors ================= */
function lWork(L){const{P,W,H,b}=L,t=b.work,desks=(n)=>{for(let i=0;i<n;i++){const x=16+(i%3)*56,y=i<3?44:H-52;if(x+28<W-8){P('desk',x,y,28,12,{pc:1});P('chair',x+10,y+13,8,8)}}};
 P('cab',W-24,32,14,20);P('plant',12,32,8,14);
 if(t==='office'){desks(5);P('table',W-72,H-50,40,18);P('cab',W-40,32,14,20)}
 else if(t==='hotel'){P('cnt',20,48,64,12);P('desk',96,44,28,12,{pc:1});P('bed',W-30,56,20,32,{c:'#7a3a4a'});P('bed',W-30,H-42,20,32,{c:'#3a5a7a'});P('sofa',24,H-30,32,14,{c:'#8a5a4a'});P('cab',132,32,14,20)}
 else if(t==='fire'){P('ftruck',W-84,42,72,26);P('locker',24,32,14,20);P('locker',40,32,14,20);P('desk',16,H-44,28,12,{pc:1});P('desk',56,H-44,28,12,{pc:1});P('wbench',W-44,H-30,28,12)}
 else if(t==='news'){desks(5);P('table',W-60,H-50,36,18);P('camst',W-26,58,12,18)}
 else if(t==='gym'){for(const[x,y]of[[24,44],[64,44],[104,44],[24,H-44],[64,H-44]])P('gymkit',x,y,26,16);P('desk',W-44,H-46,28,12,{pc:1});P('cooler',W-42,32,12,14)}
 else if(t==='depot'){desks(2);P('wbench',W-60,H-40,28,12);P('tire',W-24,H-30,10,10);P('tire',W-24,H-44,10,10);P('locker',128,32,14,20)}
 else{P('wbench',16,48,28,12);P('wbench',56,48,28,12);P('pallet',16,H-44,24,14);P('crates',48,H-44,24,14);P('desk',W-48,48,28,12,{pc:1});P('table',W-72,H-50,32,16)}}
{const og=Int.gen;Int.gen=function(b){let r;if(b.work&&!b.leg){const k='work_'+b.work;LSZ[k]=[14,11];LFL[k]=b.work==='office'||b.work==='hotel'||b.work==='news'?'carpet':b.work==='gym'||b.work==='fire'||b.work==='depot'||b.work==='yard'?'conc':'tile';LAY[k]=lWork;b.leg=k;try{r=og.apply(this,arguments)}finally{delete b.leg}}else r=og.apply(this,arguments);try{Career.populate(b)}catch(e){console.warn('career room',e)}return r}}
Object.assign(IO,{
 ftruck:(g,o,t)=>{BX(g,o,'#c8281e','#7a1410');Q(g,'#9fd3f0',o.x+o.w-16,o.y+3,12,8);Q(g,'#ddd',o.x+4,o.y+4,40,3);for(let i=0;i<5;i++)Q(g,'#ddd',o.x+8+i*8,o.y+2,2,7);Q(g,'#111',o.x+8,o.y+o.h-3,10,5);Q(g,'#111',o.x+o.w-20,o.y+o.h-3,10,5);Q(g,t*3%2<1?'#4af':'#fff',o.x+o.w-12,o.y-3,6,3)},
 gymkit:(g,o)=>{Q(g,'#2a2f3a',o.x,o.y+6,o.w,o.h-6);Q(g,'#888',o.x+3,o.y+2,o.w-6,2);Q(g,'#111',o.x+1,o.y,4,7);Q(g,'#111',o.x+o.w-5,o.y,4,7);Q(g,'#c33',o.x+8,o.y+9,o.w-16,4)},
 camst:(g,o)=>{Q(g,'#555',o.x+5,o.y+8,2,o.h-8);Q(g,'#222',o.x+1,o.y,10,9);Q(g,'#9fd3f0',o.x+4,o.y+2,4,4)},
 cact:(g,o,t)=>{const a=o.a,d=a.d;d.x=a.x;d.y=a.y;DR.npc(g,d,t);if(a.role==='boss'){g.fillStyle='#ffd23f';g.fillRect(Math.round(a.x)-1,Math.round(a.y)-9-(d.tall|0),2,4)}if(a.say)fBubble(g,a.x,a.y-24,a.say[0])}});
{const od=Int.draw;Int.draw=function(t){const n=this.o.length;for(const a of Career.actors)this.o.push({k:'cact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a});try{return od.apply(this,arguments)}finally{this.o.length=n}}}
{const os=Int.scan;Int.scan=function(){const n=this.o.length;for(const a of Career.actors)if(!a.path.length)this.o.push({k:'cact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a});try{return os.apply(this,arguments)}finally{this.o.length=n}}}
const bossPanel=()=>{const n=Career.bossNode(Pl.in);panel('💼 '+bName(Pl.in),n.t,n.c)};
IA.cact=o=>({n:o.a.role==='boss'?Jobs.employer(Int.b).name+' · Manager':'Colleague',a:[E_('Talk',()=>{if(o.a.role==='boss')bossPanel();else panel('Colleague','"'+pickA(CSAY.chat)+'"',[['Goodbye',()=>null]])})]});
{const oc=IA.cnt;IA.cnt=o=>Int.b.work?{n:'Front Desk',a:[E_('Ask for the manager',()=>bossPanel())]}:oc(o)}
/* shopkeepers and restaurant keepers are the employers where there is no separate manager */
{const ot=topNode;topNode=function(d){const n=ot.apply(this,arguments);const b=Pl.in;if(n&&n.c&&b&&b.kp===d&&b.jobs&&!b.ab)n.c.splice(Math.max(0,n.c.length-1),0,['About working here',()=>Career.bossNode(b)]);
  else if(n&&n.c&&d&&d.type==='civ'&&!d.story)n.c.splice(Math.max(0,n.c.length-1),0,['What do you do for work?',()=>{const ids=Object.keys(CAR),id=ids[(d.id*7)%ids.length],w=Career.where(id);return N('"'+pickA(['I work as a '+JB[id].n.toLowerCase()+'.','I am a '+JB[id].n.toLowerCase()+', for my sins.','These days? '+JB[id].n+'.'])+(w?' '+bName(w)+' takes people on, if you are looking.':'')+'"',['Good to know',()=>null])}]);return n}}
/* ---- outside: a sign on the roof edge ---- */
{const ob=DR.b;DR.b=function(g,o,t){ob.apply(this,arguments);if(!o.work)return;const w=WPL.find(w=>w.n===o.hn);if(w)roofSign(g,o,o.hn,w.col)}}
UIP.LEG.splice(3,0,['work','Workplaces','#b0e050']);
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);for(const b of World.blds)if(b.work)UIP.M.st.push({k:'work',x:b.dx/TS,y:b.dy/TS,n:bName(b)})}}
/* ================= the Jobs screen ================= */
Career.draw=function(el,btn,row){const J=Jobs,S=this.S(),tabs=el('div','catabs',null);
 for(const[k,n]of[['now','My job'],['find','Vacancies'],['rise','Progress'],['train','Training'],['pay','Pay'],['past','History']])btn((this.tab===k?'● ':'')+n,()=>{this.tab=k},tabs);
 const small=t=>el('p','sm',t),h=t=>el('h3',null,t);
 if(this.tab==='now'){const L=this.held();if(!L.length)small('Unemployed. Look under Vacancies, use a job board 📋, or talk to an employer.');
  for(const j of L){const id=j.id,d=JB[id],c=this.rec(id),p=this.perf(id),sh=J.shift&&J.shift.slot===j.slot,n=this.needs(id),up=this.upcoming(j);
   h((j.slot==='main'?'Main job':'Side job')+': '+d.ic+' '+J.title(id));
   row('<small>'+CAT[catOf(id)]+' career · rank '+J.lvl(id)+' of 5 · '+d.n+'<br>'+bName(j.b)+' · employer '+J.employer(j.b).name+'<br>'+J.wage(id)+' · hours '+J.htxt(J.hours(id,j.b))+'<br>'+(c.flex?'Flexible: no set days':this.slotTxt(this.slotOf(id))+' on '+this.days(j).map(d=>WDAY[d]).join(', '))+(up.length?'<br>Next: '+up.join(' · '):'')+'</small>',r=>{btn(sh?'Clock out':'Clock in',()=>sh?J.end('You ended your shift.'):J.start(j.slot),r);btn('📍',()=>this.mark(j.b),r);btn('Resign',()=>J.quit(j.slot),r)});
   row('<small>Performance <b>'+p+'/100 '+this.perfWord(p)+'</b> · quality '+Math.round(c.q)+' · customers '+Math.round(c.s)+' · reliability '+Math.round(c.r)+(c.warn?' · <b>⚠ warning</b>':'')+'<br>'+(n?'Next: '+n.to+'<br>'+this.needTxt(n):'Top rank reached.')+'</small>',r=>{if(n&&n.ok)btn('Accept promotion',()=>this.promote(id),r)})}
  if(J.shift){const sh=J.shift;row('<b>Active task:</b> '+(sh.task?sh.task.label:'–'),sh.done+' / '+sh.quota)}}
 else if(this.tab==='find'){const c=el('div','catabs',null);for(const k in CAT)btn((this.cat===k?'● ':'')+CAT[k],()=>{this.cat=k},c);
  for(const id in JB){if(catOf(id)!==this.cat)continue;const d=JB[id],rq=J.reqs(id),has=J.holds(id),b=this.where(id);
   row(d.ic+' <b>'+d.n+'</b>'+(d.side?' <small>(can be a side job)</small>':'')+'<br><small>'+d.d+'<br>'+J.wage(id)+' · '+J.htxt(d.hrs)+' · '+['','Easy','Medium','Hard'][d.diff]+'<br>'+(has?'You hold this job.':rq.length?'Needs: '+rq.join(', '):b?'You qualify. Nearest: '+bName(b)+' ('+World.sites[b.site].n+')':id==='owner'?'Buy a business.':'No employer in this city.')+'</small>',r=>{if(b&&!has){btn('📍 Mark',()=>this.mark(b),r);if(!rq.length)btn('Apply',()=>this.apply(id,b),r)}})}}
 else if(this.tab==='rise'){row('Career level',String(J.career()));row('Career XP',J.cxp()+' XP');row('Shifts / tasks / hours',S.shifts+' / '+J.st.tasks+' / '+S.hours.toFixed(1));row('Promotions earned',String(S.promos));row('Total career earnings','$'+S.earned);
  h('Your careers');const ids=Object.keys(J.xp);if(!ids.length)small('No experience yet.');for(const id of ids)if(JB[id]){const n=this.needs(id);row(JB[id].ic+' <b>'+J.title(id)+'</b><br><small>'+JB[id].t.map((t,i)=>i+1===J.lvl(id)?'<b>['+t+']</b>':t).join(' → ')+(n?'<br>'+this.needTxt(n):'')+'</small>','rank '+J.lvl(id))}}
 else if(this.tab==='train'){small('Courses take two hours. Get 2 of 3 questions right to qualify.');for(const k in CERTS){const C=CERTS[k],own=S.certs[k],for_=Object.keys(CAR).filter(i=>CAR[i].req.cert===k).map(i=>JB[i].n);
   row('🎓 <b>'+C.n+'</b><br><small>For: '+(for_.join(', ')||'general')+'</small>',own?'Held':r=>btn('Train $'+this.fee(k),()=>this.train(k),r,PD.money<this.fee(k)))}}
 else if(this.tab==='pay'){row('Salary waiting to be paid','$'+S.owed);row('Next weekly payday',this.nextPay());row('Total career earnings','$'+S.earned);for(const j of this.held())row(JB[j.id].ic+' '+J.title(j.id),'<b></b>'),row('<small>'+J.wage(j.id)+'</small>','');
  h('Salary history');if(!S.pay.length)small('Nothing paid yet.');for(const x of S.pay)row('<small>D'+(x.d+1)+'</small> '+x.l,'+$'+x.a)}
 else{h('Employment history');if(!S.hist.length)small('No history yet.');for(const x of S.hist)row('<small>D'+(x.d+1)+'</small> '+(JB[x.id]?JB[x.id].ic+' ':'')+x.what+' <small>at '+x.at+'</small>','');h('Recent work');for(const l of J.log.slice(0,8))if(JB[l.job])row(JB[l.job].ic+' '+l.label,'+$'+l.pay)}};
{const od=Eco.ui.draw;Eco.ui.draw=function(){od.apply(this,arguments);if(this.tab!=='jobs')return;const R=$('ecob');while(R.children.length>1)R.removeChild(R.lastChild);
  const el=(tag,cls,html,p)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(html!=null)x.innerHTML=html;(p||R).appendChild(x);return x};
  const btn=(t,f,p,dis)=>{const x=document.createElement('button');x.className='bsm';x.textContent=t;x.onclick=()=>{f();if(state==='eco')this.draw()};if(dis)x.disabled=true;p.appendChild(x);return x};
  const row=(l,r)=>{const d=el('div','row',null);d.style.width='560px';d.innerHTML='<span>'+l+'</span>';if(typeof r==='string'){if(r)d.innerHTML+='<b>'+r+'</b>'}else if(r)r(d);return d};
  Career.draw(el,btn,row)}}
/* ================= the phone app ================= */
Career.phone=function(ui){const{el,btn,title,body}=ui,J=Jobs,S=this.S(),card=()=>el('div','padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px'),tx=(t,p,css)=>el('div','font-size:10px;opacity:.8;white-space:pre-line;'+(css||''),t,p),bold=(t,p)=>el('div','font-size:12px;font-weight:bold',t,p),wide='width:100%';
 title('Work');const v=this.pv||'me';const bar=el('div','display:flex;gap:4px');for(const[k,n]of[['me','My work'],['list','Listings']])btn((v===k?'● ':'')+n,()=>{this.pv=k},'flex:1',bar);
 if(v==='me'){const L=this.held();if(!L.length)tx('No job yet. Try the listings.');
  for(const j of L){const c=card(),n=this.needs(j.id),up=this.upcoming(j);bold(JB[j.id].ic+' '+J.title(j.id),c);tx(bName(j.b)+' · '+J.employer(j.b).name+'\nPerformance '+this.perf(j.id)+'/100'+(n?'\nNext: '+n.to+(n.ok?' (ready)':''):'')+'\n'+(up.length?'Shifts: '+up.join(', '):'Flexible hours'),c);
   if(n&&n.ok)btn('Accept promotion',()=>this.promote(j.id),wide,c);btn('Workplace directions',()=>this.mark(j.b),wide,c)}
  const c=card();tx('Salary waiting: $'+S.owed+'\nPayday: '+this.nextPay()+(S.pay[0]?'\nLast paid: $'+S.pay[0].a+' on day '+(S.pay[0].d+1):''),c)}
 else{for(const k in CAT)btn((this.cat===k?'● ':'')+CAT[k],()=>{this.cat=k},'width:100%;text-align:left;padding:3px 8px');
  for(const id in JB){if(catOf(id)!==this.cat||id==='owner')continue;const b=this.where(id);if(!b)continue;const rq=J.reqs(id),c=card();bold(JB[id].ic+' '+JB[id].n,c);tx(bName(b)+' · '+J.wage(id)+(rq.length?'\nNeeds: '+rq.join(', '):''),c);
   if(!J.holds(id)){btn('Directions',()=>this.mark(b),'',c);if(!rq.length)btn('Apply',()=>{Ph.close();this.apply(id,b)},'margin-left:4px',c)}}}};
/* ================= achievements ================= */
{const add=()=>{const S=()=>Career.S(),A=(id,tier,n,d,prog,rw)=>{if(!Ach.list.some(a=>a.id===id))Ach.list.push({id,cat:'work',tier,n,d,prog,rw,secret:false})};
  A('cr_10',1,'Ten Shifts In','Complete 10 work shifts',()=>[S().shifts,10],{cash:150});A('cr_50',3,'Dedicated Employee','Complete 50 work shifts',()=>[S().shifts,50],{cash:900});
  A('cr_promo',0,'First Promotion','Earn your first promotion',()=>[S().promos,1],{cash:100});A('cr_senior',2,'Senior Position','Reach rank 4 in any career',()=>[Math.max(0,...Object.keys(Jobs.xp).map(k=>Jobs.lvl(k))),4],{cash:400});
  A('cr_three',1,'Experienced Worker','Work in three different career paths',()=>[new Set(Object.keys(Jobs.st.kinds||{}).map(catOf)).size,3],{cash:200});
  A('cr_office',4,'Business Professional','Reach the top of an office career',()=>[['officeasst','officemgr','bizmgr','director'].some(i=>Jobs.lvl(i)>=5)?1:0,1],{cash:2000,title:'Business Professional'})};
 const ob=Ach.build;Ach.build=function(){const r=ob.apply(this,arguments);add();return r};if(Ach.list)add()}
