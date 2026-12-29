'use strict';
/* ===== CONVERSATIONS (1.1.8): voices, topics that fit the moment, reply tones, memory, NPC-to-NPC chatter,
   and extra talk for the main characters and faction people.
   Extends the existing dialogue (npc.js, story, factions, parks, vendors): their nodes and choices are kept.
   Saved: TKS.S (what each person remembers about talking with you). ===== */
const TKS={S:null};

/* ---------- voices: the personality an NPC speaks in (d.pers itself is not changed) ---------- */
const TK_VOICE={friendly:['friendly','friendly','funny'],shy:['nervous','nervous','serious'],aggressive:['rude','rude','confident'],nervous:['nervous'],
 brave:['confident','confident','serious'],lazy:['funny','funny','friendly'],helpful:['friendly','serious'],greedy:['confident','funny','rude'],suspicious:['suspicious','suspicious','serious']};
const TK_HI={
 friendly:['Oh, hi! Good timing, I was getting bored.','Hello there. How is your day treating you?','Hey! Nice to see a face that is not rushing past.','Hi! You look like you have been busy.','Afternoon, morning, whatever it is. Hello!'],
 serious:['Yes? I have a minute.','Hello. What is on your mind?','Go ahead, I am listening.','Good day. Something you need?'],
 nervous:['Oh! Sorry. I did not see you there.','Um, hi. Is everything alright?','Hello... you are not here to cause trouble, are you?','H-hey. You gave me a jump.'],
 confident:['Hey. You found the right person.','What is up? Make it interesting.','Alright, talk to me.','Hello. I have seen you about.'],
 rude:['What now?','I am busy. Sort of.','Do you mind? ...Fine. What?','You lost or something?'],
 funny:['Stop! Before you ask: no, I do not have change.','Ah, my favourite stranger. Top ten, anyway.','Hello! I was just practising looking busy.','If you are selling something, I am already broke.'],
 suspicious:['Who sent you?','Hm. What are you after?','I do not usually talk to people who walk straight up to me.','Yes? I am watching you, by the way.']};
const TK_HI2={
 friendly:['Good to see you again!','Hey, it is you! How have things been?','There you are. I wondered if you would come by.'],
 serious:['Back again. What is it this time?','Hello again. All well?','I remember you. Go on.'],
 nervous:['Oh, it is you. Good. I can relax.','Hi again. Still alright, are we?','Oh! Hello again. I nearly did not recognise you.'],
 confident:['Look who is back.','You again. Good choice.','Hey, regular. What do you need?'],
 rude:['You again?','Do you not have anyone else to bother?','Great. You are back.'],
 funny:['We have to stop meeting like this. People will talk.','My number one fan returns.','You again! Are you following me, or am I just popular?'],
 suspicious:['You keep turning up. Why is that?','Back again. I have been keeping count.','You. Alright, but stand where I can see you.']};
const TK_ELSE={friendly:['Anything else?','What else can I do for you?'],serious:['Was there anything else?','Go on.'],nervous:['Um, anything else?','Is that everything?'],
 confident:['What else?','Next?'],rude:['Are we done?','What else, then?'],funny:['Encore? Alright.','You want more of this? Fair.'],suspicious:['What else do you want to know?','And?']};
/* how each voice takes a friendly, funny or serious reply */
const TK_RE={
 friendly:{f:['Aw, that is kind of you.','You are easy to talk to, you know that?','That brightened my day a bit.'],j:['Ha! I am stealing that one.','Okay, that got me.','You are daft. I like it.'],s:['Yes, I think about that too.','Fair point. It is worth taking seriously.','True enough.']},
 serious:{f:['Thank you. That is decent of you.','I appreciate that.','Good manners. Rare lately.'],j:['...I see.','Not really a joking matter, but alright.','Hm. Very amusing.'],s:['Exactly. People should pay more attention.','Agreed. Glad someone gets it.','You have given it some thought. Good.']},
 nervous:{f:['Oh, thank you. That helps, honestly.','You seem nice. Good.','Phew. I was worried you were cross.'],j:['Heh... heh. Good one.','I never know if I am meant to laugh. Ha?','That actually calmed me down.'],s:['I know, right? It keeps me up.','Do you think it will be alright?','Yes... that is what worries me.']},
 confident:{f:['I like you. Good attitude.','Nice. Keep that up.','Appreciated.'],j:['Ha! Not bad. Not as good as mine.','You have got jokes. Respect.','Alright, that one landed.'],s:['Now you are talking sense.','Straight to it. I respect that.','Somebody has to sort it. Might be me.']},
 rude:{f:['Alright, no need to be all sweet about it.','Hm. You are less annoying than most.','Whatever. Thanks, I suppose.'],j:['Is that supposed to be funny?','Do not quit your day job.','Wow. Comedy.'],s:['Finally, someone not talking rubbish.','Yeah. That is about right.','Hmph. You are not wrong.']},
 funny:{f:['Stop it, I will blush, and it is not a good look.','Compliments! Keep them coming.','Lovely. I will add it to my collection of one.'],j:['Ha! Right, we are a double act now.','Oh that is terrible. Tell me another.','I wish I had thought of that. I will pretend I did.'],s:['Whoa, deep. Let me put my serious face on. ...Done.','You are right. Annoyingly.','Okay, no jokes. Yes, I agree.']},
 suspicious:{f:['Why are you being nice?','Hm. Alright. Thanks. I think.','Friendly, are we? We will see.'],j:['What is that supposed to mean?','Laughing is how people get close to your wallet.','Funny. Too funny.'],s:['So you noticed it too.','Good. Keep your eyes open, then.','That is what I have been saying.']}};
const TK_BYE={friendly:['Take care of yourself!','Lovely chatting. See you about.','Bye! Come by again.'],serious:['Look after yourself.','Good day.','Until next time.'],
 nervous:['Okay, bye. Stay safe!','Right, I should go... I think.','Bye. Careful crossing the road.'],confident:['Later.','Stay sharp.','Catch you around.'],
 rude:['Finally.','Yeah, bye.','Do not trip on the way out.'],funny:['Bye! Tell your friends I was brilliant.','Off you go. I will try to cope.','Farewell, brave stranger.'],
 suspicious:['I will be watching which way you go.','Fine. Go.','Do not mention you spoke to me.']};

/* ---------- topics. c: when it fits, o: openers, f/j/s: what you can say back, q/a: your question and their answers,
   m: a further answer, back: their question to you [text,[your answer, their reply, note to remember]] ---------- */
const TK_T=[
 {id:'rain',w:3,c:x=>x.rain,l:'the rain',o:['This rain does not know when to stop.','I left the washing out. Of course I did.','Watch the puddles, the drivers will not.'],
  f:'Hope you stay dry.',j:'Free shower. Very generous of the sky.',s:'The roads get dangerous in this.',q:'Does it flood round here?',a:['Low corners fill up first. Stick to the pavement.','Not badly. The docks get the worst of it.'],m:'Fog after rain is the bad one. You cannot see the cars until they are on you.'},
 {id:'fog',w:3,c:x=>x.fog,l:'the fog',o:['Cannot see past the end of the street.','Fog like this, anyone could walk up on you.'],f:'Take it slow out there.',j:'Great day for hiding from the landlord.',s:'Drivers should slow right down.',q:'Seen anything odd in the fog?',a:['A van idling with no lights. It left when I looked.','Only my own feet, and barely.']},
 {id:'sun',w:2,c:x=>!x.rain&&!x.fog&&x.h>=9&&x.h<18,l:'the weather',o:['Nice day, for once.','If this sun holds I might sit out all afternoon.','Good walking weather.'],
  f:'You should enjoy it while you can.',j:'Careful, too much sun and you might cheer up.',s:'Better than working through a storm.',q:'Where do you go on a day like this?',a:['One of the parks. Grab a bench before they are taken.','Nowhere. I stand about and pretend it is a holiday.'],m:'The parks get busy when the weather is good. Music sometimes, too.'},
 {id:'morn',w:2,c:x=>x.h>=5&&x.h<11,l:'mornings',o:['Too early for conversations, but here we are.','First thing and the streets are already filling up.','Have you had breakfast? I keep forgetting mine.'],
  f:'Hope the rest of your day goes well.',j:'Morning is a rumour. I do not believe it.',s:'Early is the only time to get things done.',q:'Are you always up this early?',a:['Every day. Body will not let me lie in.','No. Something woke me and it was probably a bin lorry.']},
 {id:'eve',w:2,c:x=>x.h>=17&&x.h<21,l:'the evening',o:['Nearly done for the day.','Shops will be shutting soon, if you need anything.','Evening rush. Everyone wants to be home at once.'],
  f:'Have a good evening.',j:'Home time: the best time.',s:'It gets less safe once it is dark.',q:'Any plans tonight?',a:['Food, feet up, bed. Living the dream.','Meeting a friend, if they remember.'],m:'Most shops close at eight. Do not leave it late.'},
 {id:'night',w:4,c:x=>x.h>=21||x.h<5,l:'late nights',o:['You are out late.','Night changes this place. Different people about.','I should not be out here at this hour, really.'],
  f:'Get home safe.',j:'I am nocturnal. Do not tell the others.',s:'This is when trouble starts.',q:'Is it safe at night?',a:['Keep to the lit streets and do not flash money.','Depends who sees you first.'],m:'The ones who mug people like the dark. Twenty dollars seems to be the going rate.'},
 {id:'police',w:6,c:x=>x.police,l:'the police',o:['Did you see all the police? Something has happened.','Sirens again. I counted three.','Someone is in bother. The officers are jumpy.'],
  f:'Stay clear and you will be fine.',j:'Do not look at me, I have an alibi.',s:'Hope nobody was badly hurt.',q:'What happened?',a:['A fight, a theft, both. Stories change every five minutes.','They are after someone. I did not ask who.'],m:'If they are looking for you, the front desk at the station takes fines.',
  back:['You did not see anything, did you?',[['Not a thing.','Sensible answer.','you said you saw nothing that time the police were about'],['I would rather not say.','...Right. I did not hear that.','you would not say what you saw']]]},
 {id:'news',w:4,c:x=>!!x.news,l:'the local news',o:['Did you hear? {news}','Word going round: {news}','Somebody told me this: {news}'],
  f:'Thanks for keeping me posted.',j:'And here I thought nothing happened here.',s:'That could affect a lot of people.',q:'Who told you that?',a:['Half the street is saying it.','I saw part of it. The rest is guesswork.']},
 {id:'hero',w:4,c:x=>x.rep>=25,l:'your reputation',o:['People speak well of you round here.','I heard you helped somebody out. That was you, was it not?'],
  f:'Just doing what I can.',j:'Autographs are five dollars.',s:'The city needs more people pitching in.',q:'What are people saying?',a:['That you do not walk past trouble.','That you are alright. Around here that is high praise.']},
 {id:'villain',w:5,c:x=>x.rep<=-25,l:'your reputation',o:['I have heard your name, and not in a good way.','People cross the road when they see you, you know.'],
  f:'I am trying to do better.',j:'All lies. Mostly.',s:'Some of it was not my choice.',q:'What have you heard?',a:['Fights. Police. Enough that I am keeping my distance.','That you take what you want. Is it true?'],m:'People forget, if you give them long enough with nothing new to talk about.'},
 {id:'armed',w:8,c:x=>x.armed,l:'what you carry',o:['Is that a weapon? Put it away, would you?','I would feel better if your hands were empty.'],f:'Sorry, I mean you no harm.',j:'What, this old thing?',s:'It is only for protection.',q:'Has there been violence here?',a:['Enough that people notice who is carrying.','Not on this street, and I would like it to stay that way.']},
 {id:'car',w:2,c:x=>x.car,l:'vehicles',o:['Was that your ride? Not bad.','Parking round here is a sport.','Half the cars on this street want a wash.'],f:'Thanks, I am fond of it.',j:'It runs on hope and a little petrol.',s:'Keeping one running costs more every month.',q:'Know a good garage?',a:['The repair shops will sort it. Do not leave it until it smokes.','There are car washes about if it is just dirt.']},
 {id:'prices',w:2,c:()=>true,l:'prices',o:['Prices went up again. Did you notice?','My shopping costs more every month and weighs less.','Rent, bills, food. All climbing.'],
  f:'Hang in there.',j:'I have started eating with my eyes.',s:'Wages are not keeping up.',q:'Where is cheapest?',a:['Watch for shop offers. Buy two get one, that sort of thing.','Street vendors do well enough if you are not fussy.'],m:'Ask a shopkeeper if they have any offers. Some do not shout about it.',
  back:['How are you managing?',[['Getting by.','That is all any of us can do.','you said you were getting by'],['Struggling, honestly.','Ask the shop owners about odd jobs. Somebody always needs a hand.','you said money was tight'],['Doing very well.','Lucky you. Do not say it too loudly.','you told me you were doing very well']]]},
 {id:'new',w:6,c:x=>x.n===0&&!x.known,l:'being new here',o:['I do not think I have seen you before.','New face. Just arrived?'],f:'Yes, nice to meet you.',j:'I have been here all along. In disguise.',s:'I am trying to get settled.',q:'Any advice for someone new?',a:['Find a bank, find somewhere cheap to eat, and sleep when you are tired.','Learn which streets are whose. It saves bruises.'],
  back:['So, are you staying?',[['I am here to stay.','Good. We could use people who stick around.','you said you were here to stay'],['Just passing through.','Everyone says that. Then ten years go by.','you told me you were only passing through']]]},
 {id:'family',w:2,c:x=>x.fam,l:'family',o:['My lot are driving me up the wall today.','I promised family I would be home on time. Ha.'],f:'It is nice to have people.',j:'Want to swap? Mine are worse.',s:'Family comes first.',q:'Do you have family close by?',a:['Close enough to drop in without asking.','A few. We see each other more than we plan to.'],
  back:['What about you, anyone at home?',[['Just me.','Then come and chat now and then. Does no harm.','you said you live on your own'],['It is complicated.','It usually is.','you said things were complicated at home']]]},
 {id:'area',w:2,c:()=>true,l:'the neighbourhood',o:['You get used to {area} after a while.','{area} is not what it was.','I have been round {area} for years.'],
  f:'It seems a decent spot.',j:'I love what they have done with the potholes.',s:'A neighbourhood needs looking after.',q:'What is it like living here?',a:['{kind}','Depends on the day. Mostly it is fine.']},
 {id:'joke',w:2,c:x=>x.voice==='funny'||x.voice==='friendly',l:'bad jokes',o:['Want to hear a joke? Why did the taxi driver quit? People kept talking behind their back.','I tried running for a bus once. It won.','I named my wallet Atlantis. Nobody has seen anything in it for years.','My doctor told me to watch my food. So now I watch it very closely while I eat it.'],
  f:'You should do this for money.',j:'I have heard better from a parking meter.',s:'Does laughing help, do you think?',q:'Got another one?',a:['A man walks into a lamp post. That is it. That was me, on Tuesday.','What do you call a sleeping police officer? Retired, if the chief sees.']},
 {id:'nothing',w:2,c:x=>x.n>0,l:'nothing much',o:['Not much to tell, to be honest.','Quiet one today. Nothing happening at all.','I have got nothing. Same as yesterday.'],f:'Quiet is nice sometimes.',j:'Riveting. Tell me more.',s:'Better nothing than bad news.',q:'Really nothing at all?',a:['I found a coin. That was the highlight.','Really. Come back when something explodes. Actually, do not.']},
 /* jobs and daily lives */
 {id:'j_shop',w:5,c:x=>x.T==='shop'||x.T==='owner',l:'business',o:['Takings are up and down. Mostly down before lunch.','I had a customer argue the price of a single item for ten minutes.','Stock came in late again.'],f:'Hope business picks up.',j:'Have you tried charging less and smiling more?',s:'Small businesses hold a street together.',q:'How is business really?',a:['Surviving. The rent is the thing.','Good on paydays, thin the rest of the week.'],m:'Offers bring people in, so I run them when I can afford to.'},
 {id:'j_work',w:5,c:x=>x.T==='work',l:'work',o:['Back is killing me. Double shift.','Foreman wants it finished yesterday.','On my break, so talk quickly.'],f:'You deserve a rest.',j:'Have you tried looking busy with a clipboard?',s:'Hard work ought to pay better.',q:'Are they hiring?',a:['Workplaces take people on. Ask about work at the door.','Always. People do not last.']},
 {id:'j_police',w:5,c:x=>x.T==='police',l:'the job',o:['Twelve hours on my feet and the paperwork is still waiting.','Mostly it is lost property and loud neighbours.'],f:'Thank you for keeping people safe.',j:'Is it true about the doughnuts?',s:'It cannot be an easy job.',q:'Any trouble lately?',a:['Break-ins to vehicles. Lock yours.','Fights after dark. Walk away from them.']},
 {id:'j_guard',w:5,c:x=>x.T==='guard',l:'guarding',o:['I have looked at the same door for six hours.','Nothing gets past me. Nothing has tried.'],f:'Somebody has to do it.',j:'Is the door winning?',s:'It only takes one quiet night to go wrong.',q:'Ever caught anyone?',a:['One lad with a crowbar and a very bad story.','Caught a cold. Does that count?']},
 {id:'j_medic',w:5,c:x=>x.T==='medic',l:'the clinic',o:['Third sprained ankle this week.','Half my patients just need sleep and water.'],f:'You do good work.',j:'My only symptom is being broke.',s:'People should look after themselves more.',q:'Any health advice?',a:['Eat before you are starving and sleep before you fall over.','Do not fight people. Cheapest treatment there is.']},
 {id:'j_road',w:5,c:x=>x.T==='deliv'||x.T==='driver',l:'the roads',o:['Traffic has been a nightmare all day.','Wrong address, again. Not mine, the sender.','I have driven this district so long I could do it asleep. I will not.'],f:'Safe driving out there.',j:'Do you accept tips in advice form?',s:'Some people drive like nobody else exists.',q:'Best way across town?',a:['The bus, if you are not in a hurry. It runs to a timetable, nearly.','Main roads by day, back streets when they jam.']},
 {id:'j_crim',w:5,c:x=>x.T==='crim',l:'staying out of sight',o:['You did not see me here.','Everybody is watching everybody these days.'],f:'Your business is your own.',j:'See who? I am talking to a lamp post.',s:'This life catches up with people.',q:'Anything going on I should know about?',a:['Keep your money out of sight after dark. Free advice.','Some streets have owners. Learn which.']},
 {id:'j_civ',w:3,c:x=>x.T==='civ',l:'daily life',o:['Just doing my rounds. Shop, home, shop again.','I walk this way every day and still find something new.','Trying to remember what I came out for.'],f:'Hope you remember it.',j:'Retrace your steps. All six thousand of them.',s:'Routine keeps a person steady.',q:'What do you do all day?',a:['Errands, mostly. They breed.','A bit of this, a bit of that, a lot of sitting.']}];

/* ---------- faction people ---------- */
const TK_FAC={
 kings:['The foundry blocks raised me. The Kings fed me.','Velvet think a nice suit makes them tough.'],velvet:['In our line, a quiet evening is a profitable one.','The Kings shout. We remember.'],
 watch:['I walked the block twice today. Somebody left a gate open.','We are adding another name to the rota. It could be yours.'],halcyon:['Quarterly figures are due. Do not ask me to smile.','Every empty shop is an opportunity, we are told.'],
 ironclad:['Client pays, we guard. Simple.','Police take an hour. We take four minutes.'],police:['We are short three officers and long on reports.','Every quiet street is one somebody worked for.'],
 hearth:['The soup is on if you are hungry.','We fed forty people yesterday. More tomorrow, probably.'],riders:['Bike is running rough. Carburettor, I reckon.','Road at night is the only quiet place in this city.'],
 undertow:['Everything passes through somebody. Often us.','No names, no receipts, no problems.']};
const TK_FACLV=[['You have some cheek, talking to us.','Your name is mud with our people.'],['We have our eye on you.','You are not exactly popular with us.'],['You are nobody to us yet. That can change.','We do not know you well enough either way.'],['Our people speak decently of you.','You have done right by us so far.'],['You are one of the good ones. Everyone here knows it.','For you, the door is open any time.']];

/* ---------- main characters. o: openers by stage (1-5 = chapter, f = after the story), ask: [from chapter, question, answer] ---------- */
const TK_CH={
 maya:{voice:'friendly',o:{1:['Still finding your feet? Three routes in and you will know every shortcut.','My bike chain came off twice today. Ask me how calm I was.'],
    2:['I keep reading the same shop names in my head.','I have been taking different routes lately. Just in case.'],
    3:['I am alright. Angry is alright, is it not?','Eat something. You look worse than I do, and that takes effort.'],
    4:['We are close. I can feel it, and that scares me.','If this goes wrong, I want you to know I do not regret asking you.'],
    5:['No more circling it. Whatever happens, we finish.','I keep thinking about what comes after. Is that bad luck?'],
    f:['The city feels different. Or maybe I do.','I did a delivery today with nobody following me. Bliss.']},
   re:{f:['You always know what to say. Annoying.','Thank you. Really.'],j:['Ha! Do not make me laugh, I am trying to brood.','Terrible. I love it.'],s:['I know. I keep coming back to that.','Yes. And we do not look away from it.']},
   ask:[[1,'How is the courier work?','Legs like iron, pay like paper. But you see everything from a bike.'],[1,'Who should I get to know?','Shopkeepers. They hear it all and they remember who was polite.'],[3,'How are you holding up?','Better with company. Do not tell anyone I said that.'],['f','What will you do now?','Keep riding, keep asking questions. Somebody has to.']]},
 park:{voice:'serious',o:{2:['I write everything down. Memory changes, paper does not.','Off the record, I have slept about four hours.'],3:['There are people in my own building I no longer brief.','Evidence first. Opinions after. Yours included.'],
    4:['A case like this is won by patience, and I am running short of it.','If anyone asks, we are talking about parking.'],5:['One clean chain of evidence. That is all I am asking for.','Do not get clever tonight. Clever gets thrown out of court.'],f:['I still check mirrors. Habit.','Paperwork from the case would fill a small flat. It does fill mine.']},
   re:{f:['That is kind. I am not used to it at work.','Thank you. Noted, and not in a file.'],j:['I will allow one of those a day.','Was that a confession or a joke?'],s:['Agreed. Keep that attitude.','Good. You are learning how this works.']},
   ask:[[2,'Why did you join the force?','Someone lied about something that mattered to me, and nobody checked. I check.'],[2,'What should I be careful of?','Saying more than you saw. It is the fastest way to lose a true case.'],[3,'Do you trust the department?','I trust particular people in it. Fewer than I used to.'],['f','Any new cases?','Nothing I can share. Nothing as strange as that one.']]},
 noah:{voice:'funny',o:{3:['I have six theories and two of them are even printable.','Do you know how long it takes to get one person to say something on record?'],4:['If I vanish, check the bakery before you panic.','My editor says "careful". I say I spell it that way already.'],
    5:['This is the piece. I can feel it. Also I might be hungry.','Whatever I publish, it has to be true twice over.'],f:['People actually read it. Right to the end, some of them.','Now everyone has a story for me. Mostly about bins.']},
   re:{f:['Flattery. Quotable flattery.','I will take it. Reporters get so little.'],j:['Ha. That is going in my notebook, credited to nobody.','Do you write? You should not, but do you?'],s:['Yes. That is the line I keep trying to write.','Right. People deserve to know that much.']},
   ask:[[3,'What are you working on?','Who owns what, and why it keeps being the same few names.'],[3,'Do you ever get scared?','Constantly. I just type faster.'],[4,'What makes a story true?','Two people who do not like each other saying the same thing.'],['f','What is next?','Something small. A lost cat would be lovely.']]},
 cross:{voice:'confident',o:{3:['You have the look of someone deciding what they are worth.','A city is only buildings and the people who decide what happens to them.'],4:['Busy week. For both of us, I imagine.','People call it greed when they were not invited.'],
    5:['Everyone has a last move. Choose yours slowly.','I built something. Whatever you think of it, remember that.'],f:['Quieter now. I find I do not mind as much as I expected.','You look well. Winning agrees with some people.']},
   re:{f:['Courtesy. You would be surprised how rarely I meet it.','Kind of you. I will not ask what you want.'],j:['Amusing. Do not overuse it.','A sense of humour. It may serve you.'],s:['Precisely. Sentiment does not repair a roof.','You see it clearly. That is a useful quality.']},
   ask:[[3,'What do you actually want?','To finish something that outlasts me. Most ambitions are no more complicated.'],[3,'Do you care about the people here?','I care whether the lights stay on. You may decide whether that counts.'],[4,'Any regrets?','One or two. I do not discuss them in the street.'],['f','What now for you?','I am learning what an afternoon is for. It is slow work.']]}};

/* ---------- NPCs talking to each other: lines alternate between the two people ({a},{b} = first names) ---------- */
const TK_NN={
 work:[['Long shift?','Do not ask.','That long?','I have been here since before the sun.'],['Did the boss say anything about Friday?','Only that it is "under review".','So no.','So very no.'],['You taking your break?','In a minute.','You said that an hour ago.','It has been a long minute.'],['Can you cover me tomorrow?','Again?','Last time, promise.','You promised that last time.']],
 friend:[['{b}! Where have you been?','Around. Mostly asleep.','You owe me a coffee.','I owe everyone a coffee.'],['Did you eat?','Does a biscuit count?','No.','Then no.'],['You coming by later?','If the bus behaves.','So, tomorrow.','Probably tomorrow.'],['I have joined a walking club.','You? Walking?','I walked here.','From your front door. It is right there.']],
 greet:[['Morning, {b}!','Oh, hello {a}.','Keeping well?','Can not complain. Nobody listens.'],['Is that {b}?','The one and only.','Long time.','Too long. Say hi to everyone.'],['{b}! Nice jacket.','This? It is old.','Still nice.','Well. Thank you.']],
 small:[['Do you know the time?','Time you got a watch.','Charming.','I try.'],['Is the bus running?','Depends what you call running.','Late, then.','Fashionably.'],['Nice day.','Is it?','I was being polite.','Oh. Lovely day, then.']],
 argue:[['You parked right across me.','I parked near you.','I had to climb out the other side.','Good exercise.'],['You still owe me twenty.','I paid that.','In your dreams.','Then in my dreams we are square.'],['That was my spot.','Your name on it?','It should be.','Take it up with the council.']],
 rain:[['No umbrella?','I had one.','Where is it?','Living with a stranger on a bus.'],['Lovely weather.','For ducks.','Are you a duck?','Today I might be.']],
 night:[['You walking home?','Yes. You?','Same way. Stick together.','Good idea.'],['Late one.','Too late.','Did you lock up?','...I will be right back.']],
 police:[['What is all the noise?','Police. Someone did something.','Who?','I am not about to go and ask.'],['Did you see that?','I saw nothing.','You were looking right at it.','I was looking very near it.']],
 news:[['Heard the latest? {news}','No. Really?','That is what they are saying.','This city never sits still.'],['Did you catch this? {news}','Somebody mentioned it.','And?','And I am keeping out of it.']],
 crim:[['You bring it?','Not here.','Where, then?','Later. Too many ears.'],['Keep your voice down.','I am whispering.','You whisper like a foghorn.','Fine.']]};

/* ---------- keeping a chat going: about five things said on each side ----------
   TK_MORE: what they add next on the same subject. TK_ME: what you can say back after each of their replies.
   TK_BACK: questions they put to you. TK_OUT: your ways of wrapping up. */
const TK_MORE={
 first:['I have been round here a long while. You see all sorts.','Most days are much the same, which suits me.','Anyway, it is nice when somebody stops to talk.'],
 rain:['My shoes gave up an hour ago.','I like the sound of it, when I am indoors.','At least it washes the pavements.'],
 fog:['Sounds carry strangely in it, have you noticed?','I nearly walked into a post earlier.','It usually lifts after a while. Usually.'],
 sun:['I might treat myself to something cold later.','Everyone seems in a better mood when it is like this.','Give it an hour and it will change, knowing this place.'],
 morn:['I am not really awake until the second cup.','The early buses are quiet, at least.','I like it before the noise starts.'],
 eve:['My feet have been complaining since lunch.','The lights coming on is the best bit.','I keep saying I will get an early night.'],
 night:['I could not sleep, so I came out. Not my best idea.','You hear things at night that you do not in the day.','I will head in soon.'],
 police:['It is never quiet for long round here.','I keep my head down when they are about.','I hope it is sorted before dark.'],
 news:['Things move fast round here lately.','I will believe it properly when I see it.','My neighbour will have a theory. They always do.'],
 hero:['Nice to have a good story going round for once.','Just do not let it go to your head.','People remember who turned up.'],
 villain:['I am only telling you what gets said.','You could prove them wrong, you know.','Talking to you is not doing my reputation any favours.'],
 armed:['I have seen arguments go badly with less.','The police will take an interest if they spot it.','Just keep it put away round me.'],
 car:['I used to have one. It mostly sat there looking broken.','Fuel is not getting any cheaper.','The way some people park, I despair.'],
 prices:['I have started making lists, and then ignoring them.','The cheap stuff goes first now.','Payday feels further away every month.'],
 new:['It takes a few weeks to find your way about.','Folk are friendlier than they look. Some of them.','Get to know a shopkeeper. It helps.'],
 family:['They mean well, which is the worst part.','Sunday dinners are compulsory, apparently.','I would miss the noise if it stopped.'],
 area:['I know which paving slabs wobble. That is commitment.','Some shops have come and gone three times over.','I could move, but then who would complain about it?'],
 joke:['I have been working on that one for weeks.','My audience is mostly pigeons.','I do birthdays, if anyone is desperate.'],
 nothing:['I did reorganise a drawer. Big day.','Sometimes standing about is the whole plan.','Ask me tomorrow, something might have occurred.'],
 park:['I come here when the streets get too much.','The pigeons know me by now.','You should see it when there is music on.'],
 j_shop:['Saturdays keep the lights on.','I know my regulars by what they buy.','I keep meaning to redo the window display.'],
 j_work:['The new starter lasted two days.','My lunch is the only thing I look forward to.','Pays the bills. Most of them.'],
 j_police:['Half the job is calming people down.','My notebook has seen better days.','I would not swap it, though. Do not tell anyone.'],
 j_guard:['I have started naming the pigeons.','Night shifts are the long ones.','Somebody left a gate open and you would think the world had ended.'],
 j_medic:['I have run out of plasters twice this month.','People wait far too long before coming in.','A good shift is a boring one.'],
 j_road:['The sat nav and I are not speaking.','You learn which lights take forever.','I eat lunch behind the wheel more often than not.'],
 j_crim:['Let us just say business is complicated.','A person has to eat.','You did not hear any of that.'],
 j_civ:['I stop for a chat and forget the errand entirely.','There is always one more thing to pick up.','Still, it gets me out of the house.'],
 gus:['Thirty years I have watched this block. It talks, if you listen.','Keep your receipts. Nobody else will keep them for you.','I make a fine stew, though nobody believes it.'],
 faction:['We look after our own. That is the whole point of it.','There is always something that needs doing.','You hear a lot, moving with our people.','Not everyone in this city likes us. Fine by me.']};
const TK_CHMORE={
 maya:['I still take the long way past the bakery for the smell.','My bike and I have an understanding. It squeaks, I ignore it.','Talking helps. I forget that until I do it.','Remind me to eat something that is not from a packet.'],
 park:['I keep a spare notebook in every coat.','My coffee has been cold since this morning.','I am not good at small talk. I am practising on you.','When this is quiet again, I might take a holiday. Might.'],
 noah:['I have interviewed a man about one fence for an hour. Riveting fence.','My desk is mostly crumbs and deadlines.','Every good lead starts with someone saying "I should not tell you this".','You would make a decent source. Do not look so worried.'],
 cross:['People mistake patience for weakness. It is useful when they do.','I walk these streets more than you would think.','Everything you see was somebody\'s ambition once.','I rarely have conversations that are not negotiations. This is novel.']};
const TK_ME=[null,
 {f:['I know what you mean.','That makes sense.'],j:['Sounds thrilling.','You should write a book.'],s:['How long has it been like that?','Does that worry you?']},
 {f:['Good for you.','I am glad you told me.','You are good company.','I enjoyed hearing that.'],j:['Now you are just showing off.','I will alert the newspapers.','You could talk for the whole city.','Do you charge by the sentence?'],s:['That says a lot.','What would you change?','I will keep that in mind.','Thanks for being straight with me.']}];
const TK_BACK=[
 ['How has your day been, then?',[['Pretty good.','Glad somebody is having one.','you were having a good day'],['Long.','Sit down when you can. Nobody gives medals for standing.','you had a long day'],['Eventful.','In this city? I will not ask.','your day had been eventful']]],
 ['What do you do with yourself, anyway?',[['Bit of work, here and there.','Honest enough. Keeps you out of mischief.','you picked up work here and there'],['Exploring, mostly.','Plenty to find, if you look behind things.','you liked exploring'],['Rather not say.','Mysterious. Suit yourself.','you would not say what you do']]],
 ['Do you like it round here?',[['I do.','Me too, on the good days.','you liked it round here'],['It is growing on me.','Give it a year. It grows like mould.','the place was growing on you'],['Not much.','Can not say I blame you.','you were not keen on the place']]],
 ['Have you eaten today?',[['Yes, thanks.','Look at you, organised.','you remember to eat'],['Not yet.','Go and get something. You will be no use to anyone otherwise.','you were going without food'],['Does coffee count?','It does not. I have checked.','you live on coffee']]],
 ['What would you do if you had a week off?',[['Sleep.','The only correct answer.','you wanted to sleep for a week'],['Take a drive.','Out past the farms is nice, if the car holds up.','you wanted to take a drive'],['Find more work.','You need help.','you cannot sit still']]]];
const TK_OUT={f:['I had better get going. Nice talking.','I should head off. Look after yourself.'],j:['Stay any longer and you will start charging me rent.','I have run out of clever things to say.'],s:['Thanks for your time.','I will leave you to it.']};

/* neighbours who will pass the time with you; strangers, extras and antagonists in missions keep to their lines */
const TK_KNOWN=['gus','rosa','dev','theo','lena','okoye','priya','nia','imani','whit'];

const Talk={recent:[],conv:[],tm:0,
 S(){return TKS.S||(TKS.S={m:{}})},
 pick(a){const f=a.filter(s=>!this.recent.includes(s)),s=(f.length?f:a)[Math.random()*(f.length||a.length)|0];this.recent.push(s);if(this.recent.length>60)this.recent.shift();return s},
 first(d){return String(d.name||'there').replace(/^(Det\.|Officer|Mr\.|Mrs\.|Sister|Brother|Chief|Captain|Colonel|Sergeant|Commissioner|Abuela) /,'').split(' ')[0]},
 who(d){const k=d.story||'';if(TK_CH[k])return k;const s={sq32_giver:'park',sq33_giver:'noah',sq34_giver:'cross'};return s[k]||null},
 voice(d){const c=this.who(d);if(c)return TK_CH[c].voice;const a=TK_VOICE[d.pers]||['friendly'];return a[hash(d.id,7,World.seed)*a.length|0]},
 key(d){return this.who(d)||'n'+d.id},
 peek(d){return this.S().m[this.key(d)]||null},
 mem(d){const m=this.S().m,k=this.key(d);if(!m[k]){const ks=Object.keys(m);if(ks.length>=300){ks.sort((a,b)=>m[a].day-m[b].day);for(const o of ks.slice(0,60))delete m[o]}m[k]={n:0,day:Ev.day,seen:[],got:-1,tone:'',last:'',note:''}}return m[k]},
 /* some people remember what you talked about; the important ones always do */
 remembers(d){return !!(this.who(d)||d.leader||d.fac&&d.mb||hash(d.id,11,World.seed)<.65)},
 /* friendship moves at most once a day per person, so it cannot be farmed by repeating a line */
 like(d,m,v){if(!v||m.got===Ev.day)return;m.got=Ev.day;d.lik=Math.max(-100,Math.min(100,d.lik+v))},
 ctx(d,m){const h=Env.t,px=plx(),py=ply();let s=null;try{s=World.sites[World.region[Math.min(H-1,py/TS|0)*W+Math.min(W-1,px/TS|0)]]}catch(e){}
  return{known:!!d.story,h,rain:Env.rain>.2,fog:Env.fog>.25,police:PD.heat>0||NPC.clock-NPC.lastCrime<60,news:this.news(),rep:PD.rep,armed:!!NPC.armed(),car:!!(Pl.veh||typeof Own!=='undefined'&&Own.list().length),
   n:m.n,fam:d.fam.length>0,T:d.type,voice:this.voice(d),area:s?s.n:'this part of town',kind:s?this.kind(s.t):'Alright, most days.'}},
 kind(t){return['Busy, loud, never dull. You get used to the sirens.','Quiet lawns and everyone knows your business.','Trees, mud and peace. Mostly peace.','Early starts and the smell of fields.','Grey walls and shift changes. Honest work, though.','Small-town stuff. Say hello or be talked about.'][t]||'Alright, most days.'},
 news(){const e=typeof Sim!=='undefined'&&Sim.log&&Sim.log.find(x=>x.d>=Ev.day-1&&x.t&&!/^You\b/.test(x.t));return e?String(e.t).replace(/ \(far away\)$/,'').replace(/^[^A-Za-z0-9]+/,''):''},
 fill(s,x){return s.replace('{news}',x.news).replace('{area}',x.area).replace('{kind}',x.kind)},
 end(d,v){return['End the conversation',()=>N('"'+this.pick(TK_BYE[v])+'"',['Leave',()=>null])]},
 q(s){return'"'+s+'"'},

 /* ----- entry: replaces what "Chat" leads to ----- */
 start(d,orig){const m=this.mem(d),v=this.voice(d),c=this.who(d);let old='';if(orig){const n=orig();if(n&&n.t)old=n.t.replace(/^"|"$/g,'')}
  if(d.lik<-20)return N(this.q(this.pick(['I would rather not chat with you.','After how you have been? No.','Say what you need and leave me be.'])),['Friendly: "No hard feelings."',()=>{this.like(d,m,4);return N(this.q('...We will see.'),['Leave',()=>null])}],this.end(d,v));
  const first=m.n===0;m.n++;m.day=Ev.day;
  if(c)return this.charNode(d,m,c);
  if(first&&old&&!d.fac)return this.node(d,m,{id:'first',l:'',o:[old],f:'Nice talking with you.',j:'Do you say that to everyone?',s:'I will bear that in mind.'},this.ctx(d,m),old);
  if(d.fac&&(d.leader||d.mb)&&typeof Fac!=='undefined'&&Fac.on&&Math.random()<(m.n%2?.85:.3))return this.facNode(d,m);
  return this.topic(d,m,old,'')},
 topic(d,m,old,lead){const x=this.ctx(d,m),ok=TK_T.filter(t=>t.c(x));
  if(old&&d.park)ok.push({id:'park',w:6,l:'the park',o:[old.replace(/^"|"$/g,'')],f:'It is a nice place for it.',j:'Watch out for the pigeons.',s:'The city needs places like this.'});
  let pool=ok.filter(t=>!m.seen.includes(t.id));if(!pool.length){m.seen.length=0;pool=ok}
  let r=Math.random()*pool.reduce((a,t)=>a+(t.w||1),0),T=pool[0];for(const t of pool){r-=t.w||1;if(r<=0){T=t;break}}
  if(!lead&&m.n>1&&this.remembers(d))lead=this.callback(m);
  return this.node(d,m,T,x,null,lead)},
 callback(m){const a=[];if(m.note)a.push('I remember: '+m.note+'.');if(m.last)a.push('Last time we got talking about '+m.last+'.');if(m.tone==='j')a.push('You made me laugh last time.');if(m.tone==='f')a.push('You were kind last time. I noticed.');if(m.tone==='s')a.push('I have been thinking about what you said.');
  return a.length&&Math.random()<.6?this.pick(a):''},
 node(d,m,T,x,fixed,lead){const v=x.voice,say=fixed||this.fill(this.pick(T.o),x);m.seen.push(T.id);if(m.seen.length>10)m.seen.shift();if(T.l)m.last=T.l;
  const th=this.thread(d,m,v,d.story==='gus'?TK_MORE.gus:TK_MORE[T.id],T.back,()=>this.topic(d,m,'',this.pick(['Alright, something else.','Fine by me.','Sure. Let me think.'])));
  if(T.q){th.ask=['Ask: "'+T.q+'"',()=>this.fill(this.pick(T.a),x)];if(T.m)th.deeper=T.m}
  return this.opening(th,(lead?lead+'\n':'')+this.q(say),[T.f,T.j,T.s])},

 /* ----- one chat: the opening, then replies both ways until about five each ----- */
 thread(d,m,v,more,back,change){return{d,m,v,turn:0,more:(more||[]).slice(),back:back||TK_BACK[Math.random()*TK_BACK.length|0],change,ask:null,deeper:''}},
 extra(th){return th.more.length?' '+th.more.splice(Math.random()*th.more.length|0,1)[0]:''},
 react(th,k){const{d,m,v}=th;m.tone=k;const sour=k==='j'&&(v==='rude'||v==='serious'||v==='suspicious'),c=this.who(d);
  this.like(d,m,k==='f'?3:k==='j'?(sour?-2:3):(v==='serious'||v==='suspicious'?3:1));return this.pick(c?TK_CH[c].re[k]:TK_RE[v][k])},
 says(th,k,line,after){return[{f:'Friendly',j:'Funny',s:'Serious'}[k]+': "'+line+'"',()=>this.next(th,after(k))]},
 opening(th,text,mine,extraChoices){const c=['f','j','s'].map((k,i)=>this.says(th,k,mine[i],k=>this.react(th,k)+this.extra(th)));
  if(extraChoices)c.push(...extraChoices);else if(th.ask)c.push(this.askChoice(th));
  c.push(['Change the subject',th.change],this.end(th.d,th.v));return N(text,...c)},
 askChoice(th){const[label,get]=th.ask;return[label,()=>{th.ask=null;const a=get();return this.next(th,a,1)}]},
 /* line is their answer to what you just said; what you can say next depends on how far in you are */
 next(th,line,asked){const{d,m,v}=th,t=++th.turn,c=[];
  if(t>=5)return N(this.q(this.pick(TK_BYE[v])),['Leave',()=>null]);
  if(t===2){const[q,ans]=th.back;for(const[mine,theirs,note]of ans)c.push([mine,()=>{if(this.remembers(d))m.note=note;return this.next(th,theirs+this.extra(th))}]);
   line+=' '+q}
  else if(t===4)for(const k of['f','j','s'])c.push(this.says(th,k,this.pick(TK_OUT[k]),()=>this.pick(TK_BYE[v])));
  else{for(const k of['f','j','s'])c.push(this.says(th,k,this.pick(TK_ME[t===1?1:2][k]),k=>this.react(th,k)+this.extra(th)));
   if(asked&&th.deeper){const dp=th.deeper;c.push(['Tell me more',()=>{th.deeper='';return this.next(th,dp)}])}else{if(th.fresh)th.ask=th.fresh();if(th.ask)c.push(this.askChoice(th))}}
  c.push(['Change the subject',th.change]);if(t<4)c.push(this.end(d,v));return N(this.q(line),...c)},

 /* ----- faction members and leaders ----- */
 facNode(d,m){const v=this.voice(d),id=d.fac,F=Fac.F[id].d,lv=Fac.lv(Fac.eff(id)),mine=Fac.S.mem[id],
   say=m.n%2?this.pick(TK_FAC[id]||['Busy times.']):this.pick(TK_FACLV[lv])+(mine?' And you are one of us now.':'');m.last='the '+F.n;
  const low=lv<=1,th=this.thread(d,m,v,TK_MORE.faction.concat(TK_FAC[id]||[]).filter(l=>l!==say),['So what brings you to our people?',[['Just curious.','Curious is fine. Nosy is not.','you were curious about the '+F.n],['Looking for work.','Ask whoever is in charge. Turn up, do it properly.','you were looking for work'],['Passing through.','Then pass carefully.','you were only passing']]],()=>this.topic(d,m,'',''));
  const where=['Ask: "Where do I stand with you?"',()=>this.next(th,this.pick(TK_FACLV[lv])+(lv<4?' Do right by us and that will improve.':''),1)];
  th.ask=['Ask: "What do the '+F.n+' want?"',()=>low?'Nothing you can help with.':F.goal];
  return this.opening(th,this.q(say),[low?'I am not looking for trouble.':'Good to see your people doing well.','Do you lot have a secret handshake?','What is it like, being one of you?'],[where,this.askChoice(th)])},

 /* ----- main characters ----- */
 stage(){const S=Story.S;if(!S||!S.on)return 1;if(S.f.freeRoam||S.f.ch5&&S.f.ch5.free)return'f';const c=Story.cur(),id=c?c.id:Math.max(1,...(S.done||[]));return id<14?1:id<27?2:id<40?3:id<53?4:5},
 closeTo(c,d){let r=0;try{r=(SQ.S.f.rel||{})[c==='park'?'lena':c]||0}catch(e){}return r>=3||d.lik>=30?1:r<=-3||d.lik<=-10?-1:0},
 charNode(d,m,c,lead){const C=TK_CH[c],st=this.stage(),n=st==='f'?6:st,keys=Object.keys(C.o).filter(k=>k==='f'?st==='f':+k<=n),k=C.o[st]?st:keys[keys.length-1]||Object.keys(C.o)[0],v=C.voice,near=this.closeTo(c,d);
  const say=this.pick(C.o[k]);if(!lead&&m.n>1)lead=this.callback(m);if(!lead&&m.n>1&&near>0)lead=this.pick(['Good, it is you.','I was hoping for a friendly face.']);if(!lead&&near<0)lead='You and I are not on the best terms, but go on.';
  const th=this.thread(d,m,v,TK_CHMORE[c],null,()=>this.charNode(d,m,c,'Alright.'));
  const qs=()=>{const open=C.ask.filter(a=>a[0]==='f'?st==='f':a[0]<=n);if(open.every(a=>m.seen.includes(a[1])))m.seen.length=0;return open.filter(a=>!m.seen.includes(a[1])).slice(-2)};
  const ch=qs().map(a=>['Ask: "'+a[1]+'"',()=>{m.seen.push(a[1]);return this.next(th,near<0?'Another time, maybe.':a[2],1)}]);
  th.fresh=()=>{const a=qs()[0];return a?['Ask: "'+a[1]+'"',()=>{m.seen.push(a[1]);return near<0?'Another time, maybe.':a[2]}]:null};
  return this.opening(th,(lead?lead+'\n':'')+this.q(say),['Glad to see you.','You look like you need a holiday.','Where do things stand, really?'],ch)},

 /* ----- add the conversation to whatever menu the game already built ----- */
 hook(d,n){if(!d||!n||!n.c||d.lik<-50)return;const chat=n.c.find(q=>q[0]==='Chat'),has=l=>n.c.some(q=>q[0]===l);
  if(d.story){/* only for people you know, and only on idle lines, never on a node that moves a mission forward */
   if((this.who(d)||TK_KNOWN.includes(d.story))&&!has('Just talk for a bit')&&(n.c.every(q=>q===lv||q===ok0)||has('Anything new?'))&&!(Story.S&&Story.S.m&&Story.S.m.ride))n.c.splice(n.c.length-1,0,['Just talk for a bit',()=>this.start(d)]);return}
  if(chat){const orig=chat[1];chat[1]=()=>this.start(d,orig)}else if(n.c.length>1&&(d.vendor||d.elec))n.c.splice(n.c.length-1,0,['Chat',()=>this.start(d)])},

 /* ----- NPC to NPC ----- */
 free(d){return d.on&&!Traf.road(d.x/TS|0,d.y/TS|0)&&d.mode==='norm'&&!d.fixed&&!d.story&&!d.vendor&&!d.elec&&!d.park&&!d.tkc&&NPC.clock>=(d.tkcd||0)},
 script(a,b){const rel=a.fam.includes(b)||a.fr.includes(b),col=a.col.includes(b)||a.work&&a.work===b.work,x=[];
  if(a.type==='crim'&&b.type==='crim')return this.pick(TK_NN.crim);
  if(PD.heat>0||NPC.clock-NPC.lastCrime<60)x.push('police','police');
  if(Env.rain>.2)x.push('rain','rain');if(Env.t>=21||Env.t<5)x.push('night');if(this.news())x.push('news');
  if(col)x.push('work','work','work');if(rel)x.push('friend','friend','greet');
  if(a.pers==='aggressive'||b.pers==='aggressive'||a.pers==='greedy')x.push('argue','argue');
  if(a.type==='work'||a.type==='shop')x.push('work');x.push('small');if(!rel&&!col&&Math.random()<.5)x.push('greet');
  return this.pick(TK_NN[x[Math.random()*x.length|0]])},
 begin(a,b){const lines=this.script(a,b),news=this.news(),sub=s=>s.replace('{a}',this.first(a)).replace('{b}',this.first(b)).replace('{news}',news.length>60?news.slice(0,57)+'...':news);
  const c={a,b,lines:lines.map(sub),i:0,t:2.8};this.conv.push(c);a.tkc=b.tkc=1;a.cc=b.cc=NPC.clock+40;this.hold(c);
  a.seen[b.id]=(a.seen[b.id]||0)+1;b.seen[a.id]=(b.seen[a.id]||0)+1;NPC.chats++;return c},
 hold(c){const{a,b}=c;a.wt=Math.max(a.wt,.6);b.wt=Math.max(b.wt,.6);a.face=NPC.fdir(b.x-a.x,b.y-a.y);b.face=NPC.fdir(a.x-b.x,a.y-b.y);a.em=b.em=null},
 stop(c){for(const d of[c.a,c.b]){d.tkc=0;d.tkcd=NPC.clock+35+Math.random()*30}this.conv.splice(this.conv.indexOf(c),1)},
 tick(dt){for(const c of this.conv.slice()){const{a,b}=c;if(!a.on||!b.on||a.mode!=='norm'||b.mode!=='norm'||Math.hypot(a.x-b.x,a.y-b.y)>70){this.stop(c);continue}this.hold(c);c.t-=dt;if(c.t<=0){c.t=2.8;if(++c.i>=c.lines.length)this.stop(c)}}
  this.tm-=dt;if(this.tm>0)return;this.tm=1.2;if(this.conv.length>=2)return;const px=plx(),py=ply();
  const near=NPC.act.filter(d=>Math.abs(d.x-px)<200&&Math.abs(d.y-py)<140&&this.free(d));
  for(let i=0;i<near.length;i++){const a=near[i];for(let j=i+1;j<near.length;j++){const b=near[j],q=Math.hypot(a.x-b.x,a.y-b.y);if(q>56||q<10)continue;
    if(this.conv.some(c=>Math.hypot(c.a.x-a.x,c.a.y-a.y)<60))continue;const known=a.fam.includes(b)||a.fr.includes(b)||a.col.includes(b);if(!known&&Math.random()>.6)continue;this.begin(a,b);return}}},
 draw(g){if(!this.conv.length)return;const z=ZM();g.save();g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));g.font='5px monospace';g.textAlign='center';
  for(const c of this.conv){const d=c.i%2?c.b:c.a,words=c.lines[c.i].split(' '),rows=[''];for(const w of words){const k=rows.length-1,t=rows[k]?rows[k]+' '+w:w;if(t.length>26&&rows[k])rows.push(w);else rows[k]=t}
   const wd=Math.max(...rows.map(r=>g.measureText(r).width))+6,ht=rows.length*6+3,x=Math.round(d.x),y=Math.round(d.y-(d.tall||0)-28-ht);
   g.fillStyle='rgba(16,22,31,.9)';g.fillRect(x-wd/2,y,wd,ht);g.fillRect(x-1,y+ht,2,2);g.fillStyle='#fff';rows.forEach((r,i)=>g.fillText(r,x,y+6+i*6))}
  g.restore()}};

/* ---------- wiring ---------- */
{const og=greeting;greeting=function(d){let r=og(d);try{const core=GR[d.pers][d.id%2];if(!d.mem.hit&&r.includes(core)){const v=Talk.voice(d),m=Talk.peek(d);
   if(state==='dlg')return Talk.pick(TK_ELSE[v]);
   const line=Talk.pick(m&&m.n>0||d.mem.met>1?TK_HI2[v]:TK_HI[v].concat(GR[d.pers]));
   r=r.replace(core,()=>line).replace('Back again? ','').replace('Good to see you again, friend! ','Always a pleasure, friend. ')}}catch(e){console.warn('talk',e)}return r}}
{const ot=topNode;topNode=function(d){const n=ot(d);try{Talk.hook(d,n)}catch(e){console.warn('talk',e)}return n}}
{const ou=NPC.update;NPC.update=function(dt){const r=ou.apply(this,arguments);try{Talk.tick(dt)}catch(e){console.warn('talk',e)}return r}}
/* people mid-chat do not break off just to wave at you; anything serious still interrupts them */
{const op=NPC.prox;NPC.prox=function(d){if(d.tkc&&!d.fac&&d.type!=='crim'&&d.type!=='police'&&PD.heat<=0&&d.lik>-20&&!this.armed())return;return op.apply(this,arguments)}}
{const of=Render.frame;Render.frame=function(t){const r=of.apply(this,arguments);if(!Pl.in)try{Talk.draw(ctx)}catch(e){console.warn('talk',e)}return r}}
{const og=genWorld;genWorld=function(){TKS.S={m:{}};Talk.conv.length=0;Talk.recent.length=0;return og.apply(this,arguments)}}
Save.ROOTS.push(['TK',()=>TKS]);
