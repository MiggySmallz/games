// What people say and do. g is whoever is running the scene: the game, or the test bot.
const STARTERS = ['tindrel', 'dribblet', 'pottle'];
const beats = { tindrel: 'dribblet', dribblet: 'pottle', pottle: 'tindrel' };
const grown = { tindrel: 'kettlewren', dribblet: 'ewerfin', pottle: 'thistlepot' };
const pimTeam = (s, lv, extra) => [...extra, [lv >= 14 ? grown[beats[s.starter]] : beats[s.starter], lv]];

async function master(g, n, { name, intro, team, coins, win, perk, again }) {
  if (g.s.flags['mark' + n]) return g.say(name, again);
  await g.say(name, ...intro);
  if (await g.ask('Challenge ' + name.split(' ')[1] + '?', ['Yes', 'Not yet'])) return;
  if (!await g.duel({ name, team, coins, master: 1 })) return;
  g.set('mark' + n); g.sfx('mark');
  await g.say(name, ...win); await g.note(`You earned a maker's mark. ${perk}`); g.save();
}
async function legend(g, n, sp, lv, before, caught, beaten) {
  await g.note(...before);
  if (await g.ask('Step closer?', ['Step closer', 'Back away'])) return;
  const r = await g.legend(sp, lv); if (r === 'lost') return;
  g.set('leg' + n); g.set(r === 'caught' ? 'has_' + sp : 'missed_' + sp);
  await g.note(...(r === 'caught' ? caught : beaten)); g.save();
}

export const SCRIPTS = {
  async maud(g) {
    const s = g.s, say = (...l) => g.say('Aunt Maud', ...l);
    if (!s.starter) {
      await say('There you are. Did you hear it last night? Like a dinner service falling down a well.', 'That was the Almanac. The great floor under the hills, with the four Weathers fired into it.', 'It has cracked. They are out. It is raining sideways in Saltmarket and I have had to bring in the good chairs.', 'Somebody has to go and look, and my knees have resigned. You will need a kilnfolk.');
      const names = ['Tindrel, the teapot wren (Ember)', 'Dribblet, the jug newt (Brine)', 'Pottle, the potted hedgehog (Moss)'];
      let i = 0; for (;;) { i = await g.pick('Who will you take?', STARTERS, names); if (!await g.ask(`Take ${names[i].split(',')[0]}?`, ['Yes', 'Let me look again'])) break; }
      s.starter = STARTERS[i]; await g.join(STARTERS[i], 5); g.give('tile', 6); g.give('slip', 3); g.set('starter');
      await say('Good choice. They were all good choices. Here are six blank tiles and some healing slip.', 'Go east along the Reedwalk to Cinder Row and find Kilnmaster Odalys. And if you see any bits of painted tile with a gold edge, bring them home to me.');
      return g.save();
    }
    const got = s.shards.length, total = g.shardTotal;
    if (got >= total && !s.flags.oddment) {
      await say('Is that all of them? Put them on the bench. Mind the cat.', 'These never belonged to the Almanac. They are offcuts. Seconds. What the old potters swept off the floor when they were done.', 'You do not throw away a thing for being broken. You mend it with gold, so that everyone can see where.');
      g.sfx('mark'); g.set('oddment'); await g.join('oddment', Math.max(20, ...s.team.map((m) => m.lv))); await g.note('The shards sat up, looked at you, and decided to stay.'); return g.save();
    }
    if (s.flags.ending) return say(s.flags.ending === 'free' ? 'Snow on Tuesday, sun on Wednesday, frogs this morning. I have bought a hat. I rather like it.' : 'Rain at four, as printed. Sensible weather. I do miss the surprise, a bit.', ...(s.flags.oddment ? [] : [`You have ${got} of ${total} gold-edged shards. Bring me the rest.`]));
    if (got && !s.flags.oddment) return say(`${got} shard${got > 1 ? 's' : ''}! I think there are ${total} altogether. One on each road, if the old stories are right.`);
    return say('Rest them at the kiln, feed them slip, and write to me.', 'You will not write to me. Nobody does. Off you go.');
  },
  async pimTown(g) {
    if (!g.s.starter) return g.say('Pim', 'Your aunt is looking for you. She has the face on.');
    await g.say('Pim', 'She let you pick? She just handed me one and shut the door!', 'I am going to find those Weathers first. I have already told everyone, so I have to.', 'See you on the Reedwalk. I will be the one winning.'); g.set('metPim');
  },
  async pim1(g) {
    await g.say('Pim', 'Finally! I have been standing here looking casual for an hour.', 'Come on. Best of one.');
    if (!await g.duel({ name: 'Pim', team: pimTeam(g.s, 6, [['whistlet', 5]]), coins: 90 })) return;
    g.set('pim1'); g.give('tile', 3); await g.say('Pim', 'Right. That was practice. For both of us.', 'Take these tiles, I packed too many. Cinder Row is just past here.'); g.save();
  },
  master1: (g) => master(g, 1, {
    name: 'Kilnmaster Odalys', coins: 300, team: [['charkid', 7], ['smudgeon', 7], ['tindrel', 9]],
    intro: ['You are from Slipwater. I can tell, you are damp.', 'You want Ashfield. The Weather of high noon is sitting on it, and it has cooked better people than you.', 'Show me you can stand in front of a fire, and I will open the road.'],
    win: ['Hm. You did not even blink. You sweated a great deal, but you did not blink.', 'The road is open. When you find it, remember: it did not ask to be put in a floor.'], perk: 'You now draw one more card every turn.', again: ['A good pot goes through the fire twice. Come back when you have been through once.'],
  }),
  leg1: (g) => legend(g, 1, 'noonmoth', 14, ['It is as wide as the road, and very bright. Its wings are plates, painted with a hundred little suns.', 'It does not seem angry. It seems not to know where the evening went.'], ['Noonmoth folds itself into the tile. Behind you, for the first time in days, a shadow gets longer.'], ['Noonmoth lifts away over the ridge. The light goes gold, and then pink. Somebody in the distance cheers.']),
  master2: (g) => master(g, 2, {
    name: 'Kilnmaster Teodor', coins: 500, team: [['saucerab', 17], ['ewerfin', 17], ['chimeling', 17], ['tureenaw', 18]],
    intro: ['Ah. You are the one who gave us back our sunset. Sit. No? Straight to it, then.', 'Keeper Lorne passed through here before the crack, you know. Before. With crates. I have been turning that over.', 'The sluice key is yours if you can take it.'],
    win: ['Well poured.', 'Before the crack, he came. A man who buys crates before the flood knows about the flood. Ask him about it, if you catch him.'], perk: 'Creatures are now easier to press into tiles.', again: ['The tide always comes back in. So should you, now and then.'],
  }),
  async pim2(g) {
    await g.say('Pim', 'I tried to catch it. The toad. It rained inside my hat.', 'I need to win one thing today. Please hold still.');
    if (!await g.duel({ name: 'Pim', team: pimTeam(g.s, 19, [['ocarowl', 18], ['charkid', 18]]), coins: 260 })) return;
    g.set('pim2'); g.give('glazed', 2); await g.say('Pim', 'Fine. You go. But take these good tiles, and tell it I said it was rude.'); g.save();
  },
  leg2: (g) => legend(g, 2, 'thundercrock', 21, ['A toad the size of a cottage, in a crock the size of a slightly bigger cottage. Something inside it goes boom.', 'Every time it hiccups, it rains harder. It looks mortified.'], ['Thundercrock settles into the tile with one last, enormous hiccup. The clouds come apart like wet paper.'], ['Thundercrock heaves itself up and wades out to sea, rumbling. The rain goes with it.']),
  master3: (g) => master(g, 3, {
    name: 'Kilnmaster Wren', coins: 700, team: [['vasp', 25], ['ocarowl', 26], ['brazibuck', 26], ['carillume', 27]],
    intro: ['Shout! I cannot hear a thing up here! What? CREATURES? Yes!', 'Lorne went down through the Stair! I asked him what had cracked the floor, and he said "time"!', 'Nobody says "time" unless it was them! Ready?'],
    win: ['HA! Oh, that was lovely!', 'Go on up! Hold on to your hat! If you have no hat, hold on to your head!'], perk: 'You now start every battle with one extra heat.', again: ['WHAT? Oh, it is you! The wind has dropped. I keep shouting anyway.'],
  }),
  leg3: (g) => legend(g, 3, 'vanehare', 30, ['A hare stands on its hind legs across the path. Its ears are weathervanes, and both are pointing at you.', 'All the wind on the mountain is holding its breath.'], ['Vanehare is in the tile before you have thrown it. You get the feeling it was the hare\'s idea.'], ['Vanehare is gone before you see it go. The wind drops to a breeze, and somewhere below, forty kites come down at once.']),
  leg4: (g) => legend(g, 4, 'rimestag', 35, ['A stag made of night and thin white porcelain. Snow falls up from its back.', 'There are old chisel marks around its feet. Someone cut it out of the floor, and took great care over it.'], ['Rimestag bows its head and steps into the tile. The last snowflake thinks about it, then lands.'], ['Rimestag turns and walks into the wall as though it were fog. The cave begins, very slowly, to drip.']),
  async pim3(g) {
    await g.say('Pim', 'I got here first. By about a minute. I want that written down.', 'Lorne is in there. I heard him talking to the floor. I think he has been crying.', 'If you are going to face him, face me first. I need to know you are ready.');
    if (!await g.duel({ name: 'Pim', team: pimTeam(g.s, 32, [['candelabat', 31], ['tesselion', 31], ['tureenaw', 31]]), coins: 500 })) return;
    g.set('pim3'); g.give('slip', 4); await g.say('Pim', 'You are ready. Annoyingly.', 'I will hold the door. It is a very important job and I am not at all scared.'); g.save();
  },
  master4: (g) => master(g, 4, {
    name: 'Kilnmaster Isolde', coins: 900, team: [['quillmole', 35], ['urnest', 36], ['tesselion', 36], ['candelabat', 38]],
    intro: ['Lower your voice. The floor is listening.', 'Lorne cut the Weathers out himself. The Almanac has been failing for years. He told no one, because he was ashamed.', 'Now he means to seal it again, with every kilnfolk in the country ground into the glaze. I will open the door for someone who can stop him.'],
    win: ['Good. The door is open.', 'He is not a wicked man. He is a frightened one, holding something heavy. Try to get him to put it down.'], perk: 'Healing slip now works twice as well.', again: ['It is quiet now. I find I do not mind the dripping.'],
  }),
  async lorne(g) {
    const s = g.s, say = (...l) => g.say('Keeper Lorne', ...l);
    if (s.flags.ending) return say(s.flags.ending === 'free' ? 'I write the weather down each morning, now, instead of the night before. I am nearly always wrong. It is wonderful.' : 'It holds. And this time there is a rota.');
    if (!s.flags.lorneMet) { await say('Mind the edge. It is still sharp.', 'My mother kept this floor, and hers. Four hundred years without a flood. And it cracked under me.', 'I thought if I lifted them out, gently, before it broke, I could mend it and put them back, and nobody need know.', 'They did not wait. Would you?', 'I can still seal it. I only need more clay. I am so sorry about where it has to come from.'); g.set('lorneMet'); }
    else await say('You came back. I had hoped you would not. I had also hoped you would.');
    if (await g.ask('Stop him?', ['Stop him', 'Step back'])) return;
    if (!await g.duel({ name: 'Keeper Lorne', team: [['bricklebrock', 39], ['carillume', 39], ['terrasnail', 40], ['kettlewren', 40], ['tesselion', 42]], coins: 2000, master: 1, final: 1 })) return;
    await say('Oh, thank goodness.', 'I have been holding it up on my own for so long.', 'Then you decide. We could mend it properly, all the Halls together, with nobody ground up, and ask the Weathers to come home. It would be calm again.', 'Or we could leave it open, and find out what a Tuesday is like.');
    const i = await g.ask('What should become of the Almanac?', ['Mend the floor, together', 'Leave it open']);
    g.set('ending', i ? 'free' : 'mend'); await g.ending(i ? 'free' : 'mend'); g.save();
  },
};
export const ENDINGS = {
  mend: ['It took eleven weeks, four Halls and nine hundred pots of tea.', 'The Weathers came when they were asked, which nobody had ever tried before. Each of them left one corner of its tile unglazed, so it could step out for a walk.', 'It rains at four now, mostly. If it is late, people assume it met someone.', 'Pim tells everyone it was a team effort. Pim was holding the door.'],
  free: ['They swept the hall, and planted something in the crack.', 'It hailed on Monday. On Tuesday there was a fog so thick that two brothers who had not spoken in years walked straight into each other.', 'The Weathers go where they like. Now and then one goes to Slipwater, and sits by the pond, and is given a biscuit.', 'Pim sells umbrellas. Pim is doing extremely well.'],
};
