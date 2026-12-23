// What people say. Only words here: sim/trade.js decides who says which and when.
//
// Each customer has: hi (first meeting), order (starts a text), join (sample worked), no (sample didn't), love, ok and hate
// (what they think of what you sold them), over (price too high), silly (price ridiculous), late (you never turned up).

export const VOICE = {
  norbert: {
    hi: ['You\'ve got your gran\'s eyes. Not literally, I hope. Got anything of hers going spare?'],
    order: ['Norbert here. The fish are being smug again.', 'It\'s Norbert. Sea\'s flat, mood\'s flat.', 'Norbert. From the jetty. You know. The jetty.', 'Caught a boot today. Let it go. It had a family.'],
    join: ['Heh. Heh heh. Oh, that\'s the stuff. That\'s just how she made it.', 'I\'ve not laughed since the boat sank. Put me down for more.'],
    no: ['Hm. Reminds me of bait.', 'Not for me. The gulls might have it. Don\'t let the gulls have it.'],
    love: ['Oh, your gran would be proud. Loudly, and in public.', 'That\'s put the wind back in my wellies.'],
    ok: ['It\'ll do. I once ate a buoy, mind.', 'Fair enough. Better than haddock.'],
    hate: ['I feel worse, and I live on a boat.', 'That\'s given me a funny turn. The wrong funny.'],
    over: ['I\'m a fisherman, not a lord. Come down a bit.', 'For that I\'d want it filleted.'],
    silly: ['I\'ve sold boats for less. I\'ve sold good boats for less.'],
    late: ['Stood on that spot till my beard got cold. Nothing.', 'Forty years I\'ve waited for fish. At least they\'ve got an excuse.'],
  },
  dot: {
    hi: ['You\'re the new one from the farm. You look like you need chips. Everyone does.'],
    order: ['Dot from the chippy. Dead in here. Send help.', 'It\'s Dot. Fryer\'s hot, I\'m not laughing.', 'Dot here, love. I\'ve battered everything I own.', 'Dot. A warden just asked me if vinegar is a stimulant.'],
    join: ['Ha! Oh, that\'s lovely. That\'s got a kick like a cheap deep fryer.', 'I\'ll have that regular, please. No, I\'m not giving you free chips.'],
    no: ['Needs salt. Needs something.', 'No, love. I\'d not serve that to a tourist.'],
    love: ['Oh, that\'s hit the spot. I\'m going to sing at the mushy peas.', 'Beautiful. If you were a cod I\'d put you in the window.'],
    ok: ['It\'s fine, love. It\'s a Tuesday sort of fine.', 'Not bad. Bit under-seasoned.'],
    hate: ['Oh, that\'s cold, that is. That\'s a cold thing to do to a person.', 'I\'ve scraped better off the fryer.'],
    over: ['You\'re having a laugh, and I\'m not, which is the whole problem.', 'I do a cod supper for less than that, and it comes with a fork.'],
    silly: ['How much? Do you want my shop with that?'],
    late: ['Left the fryer on for you, I did. We\'ve lost a haddock.', 'I waited. I don\'t wait. I\'ve a business that catches fire.'],
  },
  ozzy: {
    hi: ['Oh hey. You\'re farm person. I\'m hut person. We\'re like, both people.'],
    order: ['yo its ozzy. from the hut. by the other huts', 'ozzy here. the sea looked at me weird', 'hey its oz. been lying down all day, need a rest', 'mate. no waves. again. thinking about sand a lot'],
    join: ['Whoa. My knees just introduced themselves.', 'Yes. Yeah. Whatever that was, I\'m subscribed.'],
    no: ['Nah, that one made me want to do a tax return.', 'It\'s cool, it\'s cool. It\'s not cool.'],
    love: ['I can feel the tide in my legs, mate.', 'That\'s it. That\'s the wave. It was inside the vegetable.'],
    ok: ['Yeah, nice. Nice-ish. The -ish is doing a lot.', 'Solid. Like sand. Wet sand.'],
    hate: ['Mate. I was already sleepy.', 'That\'s a real low tide of a feeling.'],
    over: ['I get paid in deckchairs, mate. Meet me in the middle?', 'That\'s, like, eleven ice creams.'],
    silly: ['I don\'t know what a number that big is for.'],
    late: ['i waited, or i fell asleep. either way you weren\'t there', 'you missed it mate. i watched a crab instead. good crab'],
  },
  ivy: {
    hi: ['If it\'s a rash, no. If it\'s a cough, no. If it\'s something else, go on.'],
    order: ['Ivy. Between shifts. There is no between.', 'It\'s Ivy from the clinic. This is not medical advice.', 'Ivy here. I just took my own temperature for something to do.', 'Ivy. I\'ve drunk so much coffee I can hear Thursday.'],
    join: ['Oh. My shoulders have come down. I\'d forgotten they did that.', 'I\'m prescribing myself more of this. I\'ll forge the note.'],
    no: ['I\'ve had vaccines that were more fun.', 'No. And as a professional, also no.'],
    love: ['That\'s the best I\'ve felt since the vending machine broke in my favour.', 'Side effects include not hating Mondays. Excellent.'],
    ok: ['Patient reports it was fine.', 'Mild relief. I\'ll take mild relief.'],
    hate: ['My ears are ringing. I have to work with these ears.', 'I\'m writing that down as an incident.'],
    over: ['I\'m a nurse. Think about that number again, with that in mind.', 'That would hurt my wallet, and I\'m not insured for it.'],
    silly: ['I need you to sit down and tell me what year it is.'],
    late: ['I gave up my one nap for that. My one nap.', 'I waited. Then somebody fainted, so I at least had company.'],
  },
  barry: {
    hi: ['You\'ll have heard me coming. Most people have. Some have moved.'],
    order: ['Barry here. All of us. Drum says hello.', 'It\'s Barry Bassoon. I\'ve been told to stop, so I have time.', 'Barry. My left cymbal has gone solo.', 'Barry again. Played to nine people. Eight were pigeons.'],
    join: ['Hear that? That\'s my knees applauding.', 'That goes straight into the second verse. More, please.'],
    no: ['Bit flat. I know flat.', 'It\'s got no chorus, has it?'],
    love: ['Magnificent. I\'ve just heard a colour, and it was in tune.', 'Encore. I mean it. Encore.'],
    ok: ['Decent support act.', 'Nice tempo. Not sure about the lyrics.'],
    hate: ['That\'s shrunk my whole sound.', 'I\'ve been booed by swans, and that was still better.'],
    over: ['I busk, friend. That\'s about four hundred coins, and mostly buttons.', 'Bring it down an octave.'],
    silly: ['For that price I\'d want the Albert Hall and somebody to carry the drum.'],
    late: ['Played the waiting song twice. It has nine verses.', 'You left me hanging on the intro.'],
  },
  mabel: {
    hi: ['So you\'re the one who took the farm. I had you down as taller. I\'ve told people taller.'],
    order: ['This is Mabel Crisp of Crisp\'s B&B. Delete this afterwards.', 'Mabel Crisp here. The walls have ears. I put them there.', 'It\'s Mabel. My guest has left. He used the word "escaped".', 'Mrs Crisp here. This is purely a neighbourly text.'],
    join: ['Well. Hm. That is not entirely dreadful, and nobody need know.', 'I shall require a regular delivery. Round the back. In a hat.'],
    no: ['I\'ve had livelier toast.', 'No, thank you. I\'ll be telling everyone it was your potatoes.'],
    love: ['I haven\'t felt like this since the coach party of \'84.', 'Splendid. I may offer someone a second towel.'],
    ok: ['Adequate. Three stars.', 'It will do for a weekday.'],
    hate: ['I could see my own slippers through my feet. Never again.', 'One star. I shall be leaving a review. Verbally. Everywhere.'],
    over: ['I charge for butter, dear, and even I am shocked.', 'That is a sea-view price for a car-park vegetable.'],
    silly: ['I have thrown men out of my dining room for smaller numbers than that.'],
    late: ['I stood there like a spare teaspoon.', 'People saw me waiting. I had to invent a cousin.'],
  },
  wren: {
    hi: ['Post! No, wait, you\'re a person. Hello. Quick, what do you want?'],
    order: ['Wren. Quick one. On a hill.', 'wren here, typing at a run, mind the spelling, bin', 'It\'s Wren. I\'ve done the round twice. By accident.', 'Wren! Your catalogue\'s here. The naughty one. With the turnips.'],
    join: ['That\'s first class, that is. Signed for. Sign me up.', 'I\'ve just seen the back of my own head. More, please.'],
    no: ['Return to sender.', 'Didn\'t deliver, that. Sorry. Occupational joke.'],
    love: ['I\'ve done Church Lane in four seconds, there and back.', 'That\'s next-day-guaranteed good.'],
    ok: ['Standard delivery. Got there in the end.', 'Fine, fine, got to go.'],
    hate: ['My legs! I need those. They\'re most of the job.', 'That arrived damaged.'],
    over: ['I could post myself to Portugal for that.', 'Too steep, and I know steep, I do the lighthouse.'],
    silly: ['Insufficient postage on earth for that.'],
    late: ['I left a card. "Sorry we missed you." I was being sarcastic.', 'I\'ve never waited for anything before. I didn\'t care for it.'],
  },
  colin: {
    hi: ['Big Colin. That\'s the name and also the warning. Nice to meet you.'],
    order: ['Colin here. Big one.', 'It\'s Colin. The claw machine bit someone. Rough day.', 'Colin. I turned one light on. Just the one. For morale.', 'Big Colin. Somebody won a prize. We\'re all shaken.'],
    join: ['Oh, that\'s a jackpot, that is. That\'s three cherries.', 'You and me are going to be friends. I\'ve a very small friends list.'],
    no: ['Nah. That\'s two lemons and a bell.', 'Lost my coin there, didn\'t I.'],
    love: ['Look at the state of me. I\'m magnificent.', 'High score. Put your initials in.'],
    ok: ['Won a keyring. Happy with a keyring.', 'Decent. Not flashing lights decent.'],
    hate: ['Do I look like a man who wants to be small?', 'Tilt. That\'s a tilt.'],
    over: ['I run rigged machines, pal. I know a rigged price.', 'Cheeky. I respect it. No.'],
    silly: ['I laughed so hard my hat fell off, and it was glued.'],
    late: ['Nobody stands Colin up. There\'s a lot of Colin to stand up.', 'I waited. I wore the good suit.'],
  },
  una: {
    hi: ['You may speak, but in lower case.'],
    order: ['this is una. i am texting quietly.', 'una quill, library. please read this under your breath.', 'una here. a man coughed today. i am still not over it.', 'una. i have finished the encyclopedia. spoilers: zebras.'],
    join: ['...oh. That was a very good chapter.', 'I should like to renew that. Indefinitely.'],
    no: ['I found the middle weak and the ending weaker.', 'Not for me. Try the bin. Under B.'],
    love: ['Exquisite. I read the whole evening twice.', 'Five stars, and I once gave Dickens three.'],
    ok: ['Readable.', 'A pleasant pamphlet of an experience.'],
    hate: ['It was LOUD. You have made me say it in capitals.', 'I have banned books for less than that.'],
    over: ['That figure belongs in fiction.', 'I fine people twopence a day. Consider my means.'],
    silly: ['Shh. No. Stop talking. Numbers like that are for telescopes.'],
    late: ['You are overdue. I have started a card for you.', 'I waited two hours and one novella.'],
  },
  cuthbert: {
    hi: ['Welcome, welcome. Your grandmother came to every service. She slept through them beautifully.'],
    order: ['Bless you, it\'s Cuthbert. The vicar one.', 'Reverend Cuthbert here. The candles are looking at me again.', 'Cuthbert. Eleven people in church. It was a funeral, but still.', 'It is I, Cuthbert. I have been practising my jumping.'],
    join: ['Oh my. Oh, I can hear the choir, and we don\'t have a choir.', 'I believe that counts as a calling. I shall call again.'],
    no: ['I forgive you. It took a moment.', 'We are told to be grateful for all things. I\'m working on it.'],
    love: ['I touched the rafters. There\'s a frisbee up there.', 'Glory be. I shall do the bells myself tonight.'],
    ok: ['Perfectly pleasant, like a well-meant hymn.', 'It moved me. Slightly to the left.'],
    hate: ['I set fire to the hymn sheets. With a hiccup.', 'I saw the other place. It had your vegetable in it.'],
    over: ['The roof fund could not possibly bear it.', 'Charity, my child. Meet me some way down.'],
    silly: ['I shall pray for you. And for whoever does your sums.'],
    late: ['I waited, as one does in my line of work.', 'No matter. I sang to a gull. He left before the collection.'],
  },
  gwen: {
    hi: ['Gwen. Lifeboat. If you\'re drowning, wave. If you\'re waving, stop it.'],
    order: ['Gwen here. Over.', 'Captain Tackle. No emergency. That\'s the emergency. Over.', 'Gwen. Pulled a man off a sandbank. Same man. Same sandbank.', 'Gwen. All quiet on deck, and I can\'t stand it. Over.'],
    join: ['That\'s bracing. That\'s a proper wave in the face. I\'ll take more.', 'Permission to come aboard. Granted. By me.'],
    no: ['I\'ve had livelier seawater.', 'Abandon that one.'],
    love: ['I just swam to France and back. In my head. Good time, too.', 'That\'d raise a wreck. Well done.'],
    ok: ['Steady as she goes.', 'Seaworthy. Just.'],
    hate: ['I don\'t get seasick. I got seasick. On a bench.', 'Man overboard. The man is my lunch.'],
    over: ['We\'re a charity. We rattle buckets. Try again.', 'You\'re drifting. Come back to shore on that price.'],
    silly: ['Mayday. I\'m calling mayday on that number.'],
    late: ['I launched for that. There were flares.', 'Ten minutes late I\'d send a search party. You I just left.'],
  },
  hollis: {
    hi: ['Is that soil on your boots? Clay loam? Don\'t tell me. Don\'t tell anyone.'],
    order: ['Fig here! I have named a moss after you. It\'s a small moss.', 'Professor Fig. I\'m in a hedge. Can\'t talk. Can type.', 'It\'s Fig. My results are inconclusive and delicious.', 'Fig. For science. Mostly for science.'],
    join: ['Remarkable! I must repeat the experiment. Repeatedly.', 'Extraordinary. Everything has edges, and the edges are friendly.'],
    no: ['A null result. Still, worth publishing.', 'Curious. I felt nothing, but botanically.'],
    love: ['I have understood ferns. All of them. They\'re furious.', 'My hypothesis was "wheee" and it held up.'],
    ok: ['Statistically significant. Barely.', 'A fair specimen. B plus.'],
    hate: ['I came out in lines, like a graph. A bad graph.', 'I shall be writing to a journal. Which one is none of your business.'],
    over: ['My grant is eleven pounds and a trowel.', 'I\'ve checked your working, and it\'s greed.'],
    silly: ['That number is not found in nature.'],
    late: ['I waited so long that something took root on me. Lovely specimen.', 'I observed the spot for two hours. No subject appeared.'],
  },
  grimshaw: {
    hi: ['Lovely to meet you. Lovely molars. Do keep talking, I can see the back ones.'],
    order: ['Mr Grimshaw. It is time for your appointment. With me. To buy.', 'Grimshaw here. I have been flossing. For hours.', 'This is your dentist. You haven\'t registered, but I know.', 'Grimshaw. My last patient ran. They come back. Teeth do.'],
    join: ['Marvellous. I can feel it in every one of my teeth, and I have extra.', 'Yes. Oh yes. Book me in every week.'],
    no: ['A disappointing extraction.', 'Rinse. Spit. No.'],
    love: ['I smiled so widely a child applauded. Then left.', 'Exquisite. You may skip your next check-up.'],
    ok: ['A satisfactory filling.', 'Mm. No cavities. No fireworks.'],
    hate: ['There were bubbles in my molars. I could hear them popping.', 'I would rather floss with rope.'],
    over: ['And they say that I\'m painful.', 'That will need to come down. I have tools for that.'],
    silly: ['Open wide. Let me see what else is wrong in there.'],
    late: ['You missed your appointment. There is a fee. The fee is my opinion of you.', 'I waited in the dark with my teeth. It was fine. I was fine.'],
  },
  philippa: {
    hi: ['Oh, how rustic. Do you live like that, or is it a phase?'],
    order: ['Lady Philippa Snood. The dog is typing this.', 'Philippa Snood, darling. I am simply rotting.', 'Lady P here. I\'ve sold a painting. Not mine. Doesn\'t matter.', 'Darling. It\'s Philippa. The butler has resigned again. He\'s a lamp, but still.'],
    join: ['Darling. DARLING. One is practically solvent again.', 'At last. Something in this town with a bit of breeding.'],
    no: ['The dog wouldn\'t touch it, and he eats candles.', 'How brave of you to offer that to people.'],
    love: ['Divine. I felt like the good silver.', 'I waved at a peasant. He waved back. It was heaven.'],
    ok: ['Passable. I served worse at my wedding.', 'It\'s giving minor baronet.'],
    hate: ['There was a GULL. On my HAIR. It has put down roots.', 'I have been let down by three husbands and now a vegetable.'],
    over: ['Money is vulgar, darling, and that is an awful lot of vulgar.', 'I\'m rich, not foolish. I\'m not even rich.'],
    silly: ['Do you know, I nearly paid it, out of sheer admiration.'],
    late: ['One does not wait. One waited. One is livid.', 'I stood outdoors, darling. In weather.'],
  },
  pip: {
    hi: ['Halt! Sorry. Hi. They make me say halt first.'],
    order: ['hi its pip. not warden pip. just pip. (its warden pip)', 'Hello, this is an anonymous text from Pip.', 'pip here. i\'m on patrol. i\'m patrolling a bench', 'is this a secure line? its pip. what is a secure line'],
    join: ['Oh wow. Is this what people are doing when they run away from me?', 'I didn\'t see anything. I\'m very much seeing things.'],
    no: ['I might have to report that. For being bad.', 'Um. No thank you. Is that allowed? Can I say no?'],
    love: ['I arrested a bollard and let it off with a warning. Best night ever.', 'I feel like the hat fits. The hat finally fits.'],
    ok: ['That was nice, I think. I\'m not trained for nice.', 'I\'ll put "nothing to report". It was quite good though.'],
    hate: ['Everyone could see me. I\'m supposed to be undercover. In my uniform.', 'I glowed in the station. I said it was a rash.'],
    over: ['I get paid in badges.', 'I think that might be an actual crime. Do you have anything lower?'],
    silly: ['I\'d have to look that up in the big book of fines.'],
    late: ['i waited and then i had to move myself along', 'I stood there so long a real warden asked if I was lost.'],
  },
  prudence: {
    hi: ['I do not know you. I have a folder on you, but I do not know you.'],
    order: ['This is not the Mayor.', 'The Mayor did not send this. She is in a meeting about spoons.', 'You will find this message deletes itself. If it does not, delete it.', 'A concerned citizen writes. The citizen is concerned about dinner.'],
    join: ['That is... hm. My face is doing something. Is this what it\'s for?', 'I am extending your licence. You do not have a licence. I am extending it.'],
    no: ['I felt nothing. I felt it very efficiently.', 'I banned the wrong things. I should have banned that.'],
    love: ['I giggled in a budget meeting. They have had to call a doctor.', 'Nobody will believe you. That was exceptional.'],
    ok: ['Within acceptable limits.', 'I shall allow it. I shall not enjoy it. I enjoyed it slightly.'],
    hate: ['I nodded off during my own speech. As did everyone, but I am meant to be giving it.', 'This is why there are rules.'],
    over: ['I set the taxes in this town. I know a liberty when I see one.', 'Resubmit that figure. In triplicate. Lower.'],
    silly: ['Guards. No. Wait. I cannot call the guards. Clever.'],
    late: ['You kept the Mayor waiting. You kept nobody waiting. She was never there.', 'Your absence has been minuted.'],
  },
};

// The facts of an order, after their opening line. {n} {thing} {where} {when} {pay}. Don't start a sentence with {where} or {thing}.
export const ASKS = [
  '{n} of {thing}, please. I\'ll be at {where}, {when}, with {pay}.', 'Can you do {n} of {thing}? I\'ll be at {where}, {when}. {pay}.', 'I\'m after {n} of {thing}. {pay} in cash, at {where}, {when}.',
  '{pay} for {n} of {thing}. Find me at {where}, {when}.', 'Bring {n} of {thing} to {where}, {when}. There\'s {pay} in it.',
];
export const NIGHT_ASKS = ['After dark, sorry. I\'ve put a bit extra in.', 'Yes, it\'s past curfew. I\'m paying for the nerves.', 'Mind the wardens. I\'ve rounded up.', 'Wear something boring. Extra for the trouble.'];
export const NEW_WANT = ['I\'ve only heard about it. Can you make that?', 'Somebody at the pub swears it exists.', 'I dreamt about it. Is it real?'];
export const SOFT = ['anything you\'ve got', 'whatever\'s good', 'the usual sort of thing', 'whatever you\'d have yourself']; // no particular effect wanted

// How they ask for each effect: "2 of something Floaty", "2 of something for the Giggles".
export const WANT = {
  dozy: 'something Dozy', dizzy: 'something to get Dizzy on', loud: 'something Very Loud', giggles: 'something for the Giggles', chilly: 'something Chilly', stripy: 'something Stripy', jelly: 'something for Jelly Legs', bubbly: 'something Bubbly',
  backwards: 'something that goes Backwards', moustache: 'something with an Instant Moustache in it', lovestruck: 'something to get Lovestruck on', honking: 'something Honking', gulls: 'something of the Gull Magnet sort', glowing: 'something Glowing',
  musical: 'something Musical', sparkly: 'something Sparkly', tiny: 'something to go Tiny on', floaty: 'something Floaty', bighead: 'something for a Big Head', zoomies: 'something with the Zoomies in it', hotbreath: 'something with Hot Breath', rainbow: 'something Rainbow',
  seethrough: 'something See-Through', golden: 'something Golden',
};
export const FUSSY = { 2: ['{q} or better, mind.', 'I\'ll know if it isn\'t {q}.'], 3: ['{q} only. I have standards, and little else.', 'It must be {q}. Nothing less will be spoken to.'] }; // for people with standards
export const YES = ['Lovely. See you there.', 'Good. Tell no one. Tell them I said tell no one.', 'Right you are.', 'Splendid. Act natural.', 'Perfect. I\'ll be the one pretending to look at the sea.', 'Good stuff. Bring a bag that isn\'t see-through.'];
export const NOPE = ['Fair enough. Another time.', 'Oh. Right. I\'ll have a biscuit.', 'Suit yourself. I\'ll sit here, being fine.', 'No bother. I\'ll look at a wall.', 'Understood. I\'ll go to bed at seven, then.'];
export const TOO_SLOW = ['Never mind, then. The moment\'s passed.', 'No answer. I\'ve gone off the idea. And you, a bit.', 'Forget I asked. I\'ve started a jigsaw.'];
export const HERE = ['I\'m here. Trying to look like a bollard.', 'I\'m at the spot. Whistling. Is whistling allowed?', 'I\'m here. There\'s a gull looking at me.', 'In position. I\'ve always wanted to say that.'];
export const WALKED_OFF = ['No. I\'m off. We\'ll say no more about it.', 'That\'s enough haggling for me. I\'ve got a bus to not catch.', 'You\'ve worn me out. Keep it.'];
export const TIPS = ['Here, keep the change.', 'And a little extra. Buy yourself a hat.', 'Take the rest. I\'d only spend it on sense.', 'There\'s a tip in there. The other tip is: run.'];
export const WRONG = ['It\'s not what I asked for, but go on.', 'That isn\'t quite what I had in mind. My mind\'s flexible.', 'I said something else, didn\'t I? Never mind. Hand it over.'];
export const POOR = ['It\'s a bit past it, isn\'t it?', 'I\'ve seen healthier compost.', 'Did you drop it? On the way? Down a cliff?', 'Bit scruffy, this. I\'m scruffy, but I\'m not charging.'];
export const SPLENDID = ['Look at the size of that. That should have a rosette.', 'You could enter that in a show. Not an indoors show. Not with wardens.', 'That\'s a beauty. I feel underdressed.'];
export const PARTIAL = ['Is that all of it? Right. Well. Better than none.', 'I did ask for more, but I\'ll cope.'];
export const TWICE = ['One free taste a day. I have my dignity.', 'I\'ve had today\'s already. Ask me tomorrow.', 'Again? Tomorrow. My ears need to settle.'];
export const TOO_SOON = ['I don\'t know you well enough for vegetables.', 'Not from you. Not yet. Get yourself a reputation first.', 'I\'ve heard nothing about you, which in this town is suspicious.', 'Sorry, do I look like the sort? Come back when you\'re the sort.'];
export const ENOUGH = ['I\'ve had my lot for today.', 'Ask me tomorrow. I\'ve only just got down off the last wall.', 'Not again today. My eyebrows need a rest.'];
export const NERVES = ['Keep your voice down. I nearly shouted for a warden.', 'I ought to report that. I\'ve a good mind to. I\'ve half a mind to.'];

// While something is still working on them.
export const UNDER = {
  dozy: ['Mmf. Is it bedtime? It feels like bedtime.', 'I\'m not asleep. I\'m just resting my whole self.', 'Five more minutes. Then five more.'],
  dizzy: ['Can you hold the ground still for me?', 'I\'ve walked past you four times, and I haven\'t moved.', 'There are two of you, and I like the one on the left.'],
  loud: ['HELLO. IS THIS LOUD? I CAN\'T TELL.', 'I AM WHISPERING. THIS IS ME WHISPERING.', 'DON\'T TELL ANYONE ABOUT THE VEGETABLES.'],
  giggles: ['Hee. That bin. Look at it. Hee hee.', 'I read a parking notice and had to sit down.', 'Say "turnip" again. Go on. Heh.'],
  chilly: ['B-b-bracing, isn\'t it?', 'I\'ve got an icicle on my nose. I\'ve named it Keith.', 'I licked a lamp post. We were together an hour.'],
  stripy: ['A deckchair tried to fold me up.', 'Somebody scanned me at the grocer\'s. I\'m two for a pound.', 'I can\'t tell where I stop and the awning starts.'],
  jelly: ['My knees have resigned.', 'I sat down four minutes ago, and bits of me are still arriving.', 'Don\'t bump me, I\'ll go for hours.'],
  bubbly: ['Pop. Sorry. That was my left ear. Pop.', 'I hiccuped and washed a window.', 'If I sneeze, stand back and close your eyes.'],
  backwards: ['Goodbye. Lovely to have met you. Hello.', 'I\'ve been to where I\'m going. It was nice.', 'I can see where I\'ve been, and I\'ve got regrets.'],
  moustache: ['It came with its own comb.', 'I feel I should be running a railway.', 'Don\'t touch it. It doesn\'t know you.'],
  lovestruck: ['Have you met this lamp post? She\'s a very good listener.', 'I\'ve written a poem for the postbox. It opened up to me.', 'Look at that bollard. Look how it just stands there for us.'],
  honking: ['Honk.', 'Honk honk. Honk? Honk.', 'HONK. Sorry. Honk.'],
  gulls: ['They follow me. They have opinions.', 'I\'m their king now. I didn\'t ask.', 'Don\'t rustle anything. Do not rustle.'],
  glowing: ['I read in bed last night by my own elbows.', 'A ship just changed course for me.', 'Moths. So many moths. They\'re lovely, really.'],
  musical: ['Listen. Every step. I\'m a jingle.', 'I went upstairs and it was a scale.', 'I can\'t sneak anywhere. I tried. It was a waltz.'],
  sparkly: ['I\'ll be finding this in the carpet for years.', 'I shook hands with the vicar. He\'s got it now.', 'I coughed, and it was like a wedding.'],
  tiny: ['Up here. No. Down here. Yes.', 'A crab squared up to me. I backed off.', 'Everything\'s a cathedral. Even the bin.'],
  floaty: ['Would you mind holding my sleeve?', 'I can see the top of the bus shelter. It\'s filthy.', 'I haven\'t touched the floor since lunch.'],
  bighead: ['It\'s fine. I just have to go through doors sideways.', 'My hat\'s in next door\'s garden. It pinged.', 'I\'ve had a big idea. There was room.'],
  zoomies: ['Can\'tstophellobye.', 'I\'ve been to the pier six times. Nothing\'s changed.', 'I ran so fast I overheard myself.'],
  hotbreath: ['Pardon me. Was that your hedge?', 'I toasted a teacake by sighing at it.', 'Don\'t make me laugh. Honestly. The curtains.'],
  rainbow: ['I\'m between purple and green. How do I look? Now how do I look?', 'The traffic stopped for me. All of it. All my colours.', 'I leaned on a white wall. We\'ll say nothing.'],
  seethrough: ['You can see me? Oh. I\'ve been standing in the ladies\' knitting circle for an hour.', 'Somebody hung a coat on me.', 'Wave your hand through me. Go on. Tickles.'],
  golden: ['Don\'t let the bank see me.', 'A man bit my elbow to check.', 'I\'m worth more than my house at the moment.'],
};

// Small talk that fits the moment.
export const CHAT = {
  rain: ['Lovely weather for ducks. The ducks are banned from the fountain.', 'It\'s only water. That\'s what they said about the flood.'],
  fog: ['Is that you? I\'ve been chatting to a postbox.', 'Good fog, this. You could lose a warden in it.'],
  storm: ['I just saw a deckchair go past at roof height.', 'Hold on to your hat. I\'m holding on to a fence.'],
  sun: ['Sun\'s out. Somebody will put a stop to that.', 'Not a cloud. I don\'t trust it.', 'Warm enough to take one glove off.'],
  spring: ['Spring in Mizzle Bay. The mud gets warmer.', 'The daffodils are up. They\'ve been spoken to.', 'I heard a lamb. It was a kettle.'], summer: ['Summer. We had a tourist. We took a photo of him.', 'The donkeys are back. Only two rides a day now, and no smiling.', 'Ice cream is allowed on Wednesdays. Vanilla.'],
  autumn: ['Autumn. The leaves are leaving. Sensible leaves.', 'They\'ve cancelled the fireworks. We\'re allowed one sparkler, unlit.', 'Conkers need a permit this year.'], winter: ['Winter. The sea has gone a deeper grey. We think it\'s the good grey.', 'They\'ve put the lights up. Light. They\'ve put the light up.', 'I\'ve been wearing the curtains. It\'s not a look. It\'s a plan.'],
  night: ['You\'re out late. So am I. Neither of us is here.', 'Past curfew, this. Look like a shadow.'],
  hot: ['The wardens have been asking about you. I said you were very dull.', 'There\'s a lot of talk about your garden. I\'d grow a hedge.'],
  fond: ['There\'s my favourite farmer.', 'You\'ve cheered this town up. Quietly. Like a leak.', 'I said something nice about you today. By mistake.'],
  cross: ['Oh. It\'s you.', 'I\'ve not forgotten, you know.'],
  waiting: ['Have you got it? Act casual. More casual. Too casual.', 'There you are. Quick, before someone has an opinion.'],
};
// A bit more for the people behind counters, who you talk to most.
export const KEEPERS = {
  hobb: ['I had a queue once. It was one man, but he was very long.', 'Your gran always paid in exact change. Suspicious, looking back.', 'A warden measured my cucumbers. He was in here an hour.', 'Legal veg is where the money isn\'t, dear. But it\'s honest.'],
  tansy: ['I invented a flavour called Tuesday. It tastes of nearly.', 'If it fizzes when it shouldn\'t, stand back. If it doesn\'t when it should, stand further back.', 'The order you stir things in matters. I say that about trifle. Only trifle.', 'The humbugs are older than me, and they\'ve had less work done.'],
  fergus: ['I\'ve a hammer for every occasion. This is a small hammer occasion.', 'Hedges are selling well. Nobody will say why. Everybody winks.', 'Barrel\'s just a bucket with ambition.', 'I fixed the town clock. They asked me to make it slower.'],
  barnacle: ['The crab\'s called Gerald. Don\'t look him in the eyes. He\'ll want to talk.', 'I\'ve been arrested by better wardens than these.', 'Grow it, mix it, sell it, and never write it down. Except in that book you\'ve got.', 'Your gran isn\'t dead, dear. She sends postcards. Eat this after reading. Oh, I haven\'t written it down.'],
  desmond: ['I like to call it compact. The surveyor called it a cupboard.', 'Location, location, and please don\'t look at the ceiling.', 'I\'d never lie to you. I\'ve other people for that.', 'Clean money only, friend. I\'ve got a very nosy bank.'],
};
export const REFUSED = { // the grocer, when you try to sell her the other sort of vegetable
  lines: ['That carrot just laughed at me. Put it away.', 'I\'m not buying anything that hums.', 'Is it meant to be looking at me? Take it out of my shop.', 'I didn\'t see that. I\'m a grocer. I see turnips.', 'You\'ll want to be more careful what you put on this counter, dear.'],
  tool: 'You\'ll be needing that, dear.', other: 'I only buy veg, and things you\'ve found on the beach.',
};
export const SHUT = { grocer: 'Shut. Come back between 8:00 and 19:00. The potatoes are asleep.', sweets: 'Closed, sweetheart. 9:00 till 20:00.', hardware: 'Closed. 8:00 till 18:00. The hammers need their rest.', smuggler: 'Not in daylight, dear. After 19:00.' };
export const SOLD = { // a word from behind the counter
  grocer: ['Mind how you go.', 'Pop it in your bag before someone inspects it.', 'Lovely. That\'s the busiest I\'ve been all week.'],
  sweets: ['I didn\'t ask, and you didn\'t say.', 'Making a trifle, are we? Of course we are.', 'That\'ll go nicely with whatever it is you\'re not doing.'],
  hardware: ['That\'ll outlast you. No offence.', 'Bit of oil and it\'s good as new. It is new. Oil it anyway.', 'You break it, you bring it back, I\'ll hit it.'],
  smuggler: ['Never saw you, dear.', 'Your gran used to haggle. I preferred it when she was busy.', 'Plant them deep and look innocent.'],
};
export const PLACES = { // for the spots data/places.js has no everyday name for
  grocer: 'the grocer\'s', sweets: 'the sweet shop', hardware: 'the ironmonger\'s', estates: 'the estate agent\'s', library: 'the library steps', clinic: 'the clinic', postoffice: 'the post office', station: 'the warden station',
  townhall: 'the town hall steps', church: 'the church door', pub: 'the pub', chippy: 'the chip shop', arcade: 'the arcade', bnb: 'the B&B', manor: 'the manor gate', smuggler: 'the old jetty',
};
