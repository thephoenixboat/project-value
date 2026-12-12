/* Pliny's Letters: content.
   Bithynia, AD 110–112. You are Pliny the Younger, sent by Trajan to sort out a province whose cities have been
   spending badly. Three letters arrive. For each, you consult whichever sages you like (limited time), then choose
   one of five courses and write to the Emperor. 5 × 5 × 5 = 125 outcomes.
   Grounded in Pliny, Letters, Book 10 (to and from Trajan): 10.37 (Nicomedia aqueduct, HS 3,318,000 spent, left
   unfinished and pulled down; a second attempt abandoned), 10.39 (Nicaea theatre, more than HS 10m, sinking and
   cracking; donors' promises conditional on completion; gymnasium; Claudiopolis baths in a hollow), 10.40 (Trajan:
   you're on the spot, decide; architects come from Greece), 10.33–34 (fire at Nicomedia; brigade of 150 refused),
   10.41–42 (canal from the lake to the sea; Trajan wary of draining the lake). Dramatised where noted in HISTORY. */
window.PL = window.PL || {};

PL.SAGES = {
  Minerva:  { img: '../assets/img/sage_minerva.jpg',  lens: 'Shape it',    role: 'Reframes the problem. What is it actually for?' },
  Maecenas: { img: '../assets/img/sage_maecenas.jpg', lens: 'Fund it',     role: 'Money, patrons and where the cash really is.' },
  Cato:     { img: '../assets/img/sage_cato.jpg',     lens: 'Judge it',    role: 'Evidence, gates and the Emperor’s rules.' },
  Agrippa:  { img: '../assets/img/sage_agrippa.jpg',  lens: 'Build it',    role: 'Reads every site report. What the stones say.' },
  Tacitus:  { img: '../assets/img/sage_tacitus.jpg',  lens: 'Remember it', role: 'Precedent, the record, and how Trajan thinks.' }
};
PL.SAGE_ORDER = ['Minerva', 'Maecenas', 'Cato', 'Agrippa', 'Tacitus'];
PL.NUM = ['I', 'II', 'III', 'IV', 'V'];
PL.HOURS = 4; // questions to the council per letter, shared across all five sages

/* The portfolio board: what the cities report, and what a sage (or an audit) can tell you is true. */
PL.PROJECTS = [
  { id: 'aqueduct', name: 'Nicomedia aqueduct', reported: 'Abandoned, twice', truth: 'The first line’s arches still stand. Recoverable.' },
  { id: 'theatre', name: 'Nicaea theatre', reported: 'Nearly complete', truth: 'Sinking on soft, wet ground. Cracking.' },
  { id: 'gym', name: 'Nicaea gymnasium', reported: 'Rising handsomely', truth: 'Thick walls, unbound rubble core. Won’t carry the roof.' },
  { id: 'baths', name: 'Claudiopolis baths', reported: 'On schedule', truth: 'Sited in a hollow under a hill.' },
  { id: 'canal', name: 'Nicomedia canal', reported: 'A proposal', truth: 'Nobody has levelled the lake against the sea.' }
];

const has = (s, f) => !!s.f[f];

PL.LETTERS = [
  /* ---------------- Letter I ---------------- */
  { id: 'L1', date: 'Autumn, AD 110', from: 'The council of Nicomedia', img: '../assets/img/temple_ruins.jpg',
    title: 'Three million for a ruin',
    text: 'Most excellent Governor. The city has spent HS 3,318,000 on an aqueduct, which was left unfinished and has since been partly pulled down. A further HS 200,000 went on a second line, also abandoned. Nicomedia still has no water but its wells. The council asks your guidance on how to proceed. (There is also talk of a canal from the lake to the sea, which many think would make the city’s fortune.)',
    note: 'Real figures, from Pliny’s own letter to Trajan.',
    options: [
      { label: 'Restart on the first line: reuse the surviving arches, level it properly, pay on milestones.', kw: /restart|first line|arch|reuse|milestone|aqueduct|water/i },
      { label: 'Freeze spending in every city for a season and audit every project in the province.', kw: /audit|freeze|every project|inspect|all the projects/i },
      { label: 'Write to Trajan for an engineer from Rome before anyone lifts a stone.', kw: /rome|engineer|architect|ask trajan|write to trajan|send for/i },
      { label: 'Find out whose fault it was. Open an inquiry into the contractors and the council.', kw: /fault|blame|prosecut|court|culprit|inquiry|fraud|stole|who.?s responsible/i },
      { label: 'Back the canal instead: a bold new project for a city that needs a win.', kw: /canal|lake|sea|bold|new project/i }
    ],
    apply: [
      s => ({ d: { value: 4, trust: 4, temper: 8 }, f: { aq: true },
        text: 'Work restarts on the first line. Agrippa’s levels hold, the old arches take the new channel, and contractors are paid only for what’s built.',
        trajan: 'Water for Nicomedia is worth doing. See that it’s done properly this time, and find out whose fault the last two attempts were.' }),
      s => ({ d: { value: 2, trust: 8, temper: -10 }, f: { audit: true }, reveal: ['aqueduct', 'theatre', 'gym', 'baths', 'canal'],
        text: 'Every city stops paying contractors for a season. The councils are furious. Your inspectors come back with a list that makes your blood run cold: a sinking theatre, a gymnasium that can’t carry its roof, and baths in a hollow.',
        trajan: 'You have done exactly what I sent you to do. The cities will complain. Let them.' }),
      s => ({ d: { value: 0, trust: -3, temper: 0 }, f: { asked: true },
        text: 'The courier takes a month each way. The council waits. Nothing is built.',
        trajan: 'There are engineers in every province, Pliny. Don’t expect them from Rome; we usually get ours from Greece. You’re on the spot. Look into it yourself.' }),
      s => ({ d: { value: 1, trust: 4, temper: -14 }, f: { prosecute: true },
        text: 'The inquiry drags on through the winter. It finds incompetence, advance payments for work never done, and very little money. The council closes ranks against you.',
        trajan: 'Quite right to ask whose fault it was. Don’t let it become the only thing you do.' }),
      s => ({ d: { value: -2, trust: -4, temper: 6 }, f: { canal: true },
        text: 'Nicomedia loves the canal. Surveyors are hired. The aqueduct’s arches stay where they are, holding up nothing.',
        trajan: 'A canal may be worth having. Be very sure the lake won’t simply drain into the sea.' })
    ],
    council: {
      Minerva: {
        see: s => 'Everyone is asking how to finish the aqueduct. Nobody has asked what Nicomedia needs: clean water, reliably, soon. Two failed starts usually mean the problem was never defined: which spring, which line, which levels.',
        fear: s => 'The canal. A city that has failed twice at a modest project is being offered a grander one. That isn’t ambition. It’s escape.',
        would: s => 'If it were my call: restart, but only once someone has defined the job. I lean towards I.',
        takes: ['Right instinct, if the line is defined first.', 'An audit answers “what went wrong”, not “what does the city need”. Useful, but slow.', 'Asking Rome for an engineer is asking someone else to define your problem.', 'Blame is about the past. The city’s thirst is about the future.', 'A bold idea in a city that can’t finish a modest one.']
      },
      Maecenas: {
        see: s => 'I’ve read the accounts, such as they are. HS 3.3m on the first line, 200,000 on the second, most of it paid to contractors in advance. It’s sloppy, not stolen. You’ll find incompetence. You won’t find much money to recover.',
        fear: s => 'The inquiry. You’ll spend a winter in court, recover a few hundred thousand, and turn the council against everything else you need from it.',
        would: s => 'Audit. Nicomedia isn’t the only city paying contractors in advance. Find the leaks before you pour more in. I lean towards II.',
        takes: ['Fine, if contractors are paid on milestones this time, not in advance.', 'The money is leaking across the whole province. Find out where.', 'Costs nothing but a letter, and a little of Trajan’s patience.', 'Low return, high cost in goodwill.', 'The canal has no budget at all. It isn’t a project yet. It’s a wish.']
      },
      Cato: {
        see: s => 'Two failures in a row, and they want to start a third. Nobody lifts a stone until there’s a plan someone is willing to sign. Sunk cost isn’t a reason to continue. Nor is it a reason to stop.',
        fear: s => 'Restarting with no gate. That’s how they lost the first three million.',
        would: s => 'Evidence first, then decide. I lean towards II.',
        takes: ['Only with a gate: a survey, a costed plan and your signature on it.', 'This is what you were sent here to do.', 'Reasonable. But you’re the man on the spot. The Emperor sent you so he doesn’t have to decide.', 'Accountability matters. Fix the water first, then find the culprits.', 'No. Not until this city can finish something.']
      },
      Agrippa: {
        see: s => 'I’ve read the site reports and the surveyor’s notes. The first line’s arches still stand, and much of the second line’s stone can be reused. Water from the clear spring can reach the city along the first line, if the levels are checked. This is recoverable.',
        reveal: ['aqueduct'], key: true,
        fear: s => 'The canal. Nobody has levelled the lake against the sea. If the lake sits higher, you’ll drain it.',
        fearReveal: ['canal'],
        would: s => 'Restart on the first line, levelled properly, with milestone payments. I lean towards I.',
        takes: ['The stones say yes. Use the surviving arches.', 'An audit won’t move a single block. A season of nothing, here at least.', 'Rome will tell you to use local engineers. There are good ones in Bithynia. I’ve read their work.', 'Doesn’t change the arches.', 'Unlevelled. I won’t sign off on what I can’t measure.']
      },
      Tacitus: {
        see: s => 'I’ve read every reply Trajan has sent a governor. He likes water, and he likes thrift. He dislikes being asked to do a governor’s job, and he loathes anything that looks like a political club. Write accordingly.',
        fear: s => 'Asking for an engineer. He’ll answer, but he’ll say there are engineers in every province. You’ll have spent some of his patience on a question you could have answered yourself.',
        would: s => 'History remembers the governor who brought water, not the one who found the culprit. I lean towards I.',
        takes: ['Trajan approves of aqueducts. It’s in every reply.', 'He’ll like the thrift. The cities won’t like the freeze.', 'It’s what the real Pliny did. Read Trajan’s reply before you copy him.', 'He’ll tell you to find whose fault it was. He won’t thank you for a year-long trial.', 'He’ll be cautious. He knows canals can drain lakes.']
      }
    }
  },

  /* ---------------- Letter II ---------------- */
  { id: 'L2', date: 'Spring, AD 111', from: 'The architect of Nicaea', img: '../assets/img/corinthian_capital.jpg',
    title: 'The theatre that is sinking',
    text: 'Honoured Governor. The theatre is mostly built, and has cost more than HS 10 million, though I confess the accounts have never been made up. There are cracks. Wide ones. Some say the ground is soft; some say the stone is poor. Several citizens have promised colonnades and galleries above the seating, but only once the theatre is finished. The council asks: shall we go on?',
    note: 'Real situation, from Pliny’s letter 10.39. Trajan’s actual answer: you’re on the spot, you decide.',
    options: [
      { label: 'Finish it as designed. The donors are waiting and the city wants its theatre.', kw: /finish|complete|as designed|carry on|go on/i },
      { label: 'Abandon it. Write off the ten million and stop the bleeding.', kw: /abandon|write.?off|stop|kill|cancel|walk away/i },
      { label: 'Stop work and underpin it. Find out what’s wrong before another sesterce.', kw: /underpin|pause|stop work|stabil|find out|investigat/i },
      { label: 'Reshape it: a smaller house on the sound half of the site.', kw: /reshape|smaller|sound half|odeon|redesign|scale|repurpose/i },
      { label: 'Move the money to where it will do more good in the province.', kw: /move|redirect|realloc|elsewhere|transfer|portfolio|nicomedia|baths/i }
    ],
    apply: [
      s => has(s, 'audit')
        ? { d: { value: 6 - (has(s, 'prosecute') ? 2 : 0), trust: 2, temper: 10 - (has(s, 'prosecute') ? 4 : 0) },
          text: 'Your audit surveyed the ground last season. The east side gets deep footings, the rest is finished, and the donors build their colonnades.' + (has(s, 'prosecute') ? ' Some of them, anyway. A few are still sore about the inquiry.' : ''),
          trajan: 'Good. The people of Nicaea will have their theatre, and you knew what you were finishing.' }
        : { d: { value: -5 - (has(s, 'prosecute') ? 2 : 0), trust: -6, temper: 4 },
          text: 'It opens to applause. By autumn the cracks are back, wider. By winter it’s closed. The donors’ colonnades sit on a building nobody may enter.',
          trajan: 'You finished a building you hadn’t inspected. I would have expected better of you.' },
      s => ({ d: { value: 3, trust: 5, temper: -14 },
        text: 'Ten million written off. The donors withdraw. Nicaea’s council sends a delegation to Rome to complain about you.',
        trajan: 'Thrift is no vice. The council of Nicaea has written to me. I have not replied.' }),
      s => ({ d: { value: has(s, 'audit') ? 5 : 2, trust: 3, temper: -4 }, f: { underpin: true },
        text: has(s, 'audit') ? 'Your audit had already found the soft ground, so the underpinning goes in quickly. Work resumes by summer on firm footings.' : 'Work stops. An architect finds the soft ground on the east side. Underpinning takes the rest of the year, but the cracks stop growing.',
        trajan: 'Sensible. You’re on the spot; you’re the best judge. Decide on the evidence.' }),
      s => ({ d: { value: 4, trust: 2, temper: 4 - (has(s, 'prosecute') ? 4 : 0) }, f: { reshape: true },
        text: 'A smaller house rises on the western half, on rock. The donors are persuaded that elegance is the new grandeur.' + (has(s, 'prosecute') ? ' They take some persuading, after the inquiry.' : ''),
        trajan: 'An economical solution. Nicaea will grumble, then forget it ever wanted the larger one.' }),
      s => has(s, 'aq')
        ? { d: { value: 5, trust: 5, temper: -8 }, f: { aqFunded: true },
          text: 'Nicaea’s money finishes Nicomedia’s aqueduct ahead of time. Nicomedia is delighted. Nicaea, its oldest rival, is not.',
          trajan: 'The right priority. Be careful how you explain it to Nicaea.' }
        : has(s, 'canal')
          ? { d: { value: -1, trust: -3, temper: -7 }, f: { canalFunded: true, levelled: true }, reveal: ['canal'],
            text: 'Nicaea’s theatre money pays for a proper levelling of the lake against the sea. Nicaea is outraged. The answer comes back: the lake sits just above the sea. With a sluice, it can work.',
            trajan: 'You have taken money from one city to measure a ditch for another. At least you measured it.' }
          : has(s, 'audit')
            ? { d: { value: 3, trust: 4, temper: -8 }, f: { aq: true, aqFunded: true },
              text: 'Your audit found the first aqueduct line recoverable. Nicaea’s money restarts it, properly levelled, paid on milestones. Nicomedia cheers. Nicaea, its oldest rival, does not.',
              trajan: 'You found the waste, then put the money where it would work. That is the whole job.' }
            : { d: { value: -3, trust: -2, temper: -8 },
              text: 'The money goes to the baths at Claudiopolis, which turn out to be sited in a hollow under a hill. Good money after bad.',
              trajan: 'Before you move money, Pliny, look at where you’re moving it to.' }
    ],
    council: {
      Minerva: {
        see: s => 'The question isn’t finish or abandon. It’s what Nicaea needs a theatre for. Half this building stands on good ground. A smaller house on the sound half would serve the city, keep the donors and stop the sinking end swallowing money.',
        fear: s => 'Finishing or abandoning. Both treat this as yes or no, when the best answer is often a different building.',
        would: s => 'Reshape it. I lean towards IV.',
        takes: ['The original design is the problem.', 'Writing off the sound half too is waste of a different kind.', 'Buys time. Time is useful only if you use it to choose.', 'Smaller, sooner, on rock.', 'Possibly right for the province. Nicaea will never forgive you.']
      },
      Maecenas: {
        see: s => 'The donors’ promises (colonnades, galleries) are conditional on completion. Abandon it and that money vanishes, along with the goodwill of every rich family in Nicaea.' + (has(s, 'prosecute') ? ' After your inquiry in Nicomedia, they’re already nervous.' : ''),
        key: true,
        fear: s => 'Abandoning it. You’d save the next million and lose the donors’ five.',
        would: s => 'Keep the donors in the room: reshape or underpin. I lean towards IV.',
        takes: ['The donors would cheer, until it cracks.', 'Saves money, loses patrons.', 'Donors will wait, for a while.', 'Donors can be persuaded that a smaller house is the elegant one.',
          s => has(s, 'aq') ? 'Moving it to Nicomedia’s water is the best return in the province. Nicaea will hate it.' : has(s, 'canal') ? 'Into the canal? Only if it buys a survey of the lake, not a spade.' : has(s, 'audit') ? 'Your audit says the aqueduct is recoverable. That’s where I’d put it.' : 'Move it where? Nothing is ready to take it.']
      },
      Cato: {
        see: s => 'More than ten million spent and no accounts. You don’t know what you’ve bought. Sunk cost isn’t an argument. What matters is the cost to finish against the value of finishing.',
        fear: s => 'Finishing a sinking building because you’ve paid for most of it. The oldest mistake there is.',
        would: s => has(s, 'audit') ? 'You have the evidence from your audit, so decide on it. Finishing is now defensible. I lean towards I or III.' : 'Stop and find out. I lean towards III.',
        takes: [s => has(s, 'audit') ? 'You audited. You know the ground. Defensible.' : 'You don’t know the ground. Indefensible.', 'Defensible on the numbers. Ugly on everything else.', 'Evidence before money.', 'Acceptable, if the sound half really is sound.', 'Portfolio thinking. Correct in principle; check what you’re funding.']
      },
      Agrippa: {
        see: s => has(s, 'audit') ? 'Your audit had the ground surveyed last season. I know exactly where the soft ground ends. Finish it with deep footings on the east side and it will stand.' : 'The cracks are subsidence: soft, wet ground on the east side, and stone too weak for the load. It will keep moving. Finish it as designed and it opens, then closes within a year.',
        reveal: ['theatre'], key: true,
        fear: s => has(s, 'audit') ? 'Moving money anywhere I haven’t surveyed.' : 'Finishing it as designed.',
        would: s => has(s, 'audit') ? 'With your survey, finish it on proper footings. I lean towards I.' : 'Underpin it, or build on the sound half. I lean towards III.',
        takes: [s => has(s, 'audit') ? 'With the survey, yes.' : 'No. It will crack.', 'The western half is good work. A pity to waste it.', 'Underpinning will hold it.', 'The western half stands on rock. Build there.',
          s => has(s, 'aq') ? 'Nicomedia’s line can take the money this year and finish early.' : has(s, 'audit') ? 'The audit proved the first aqueduct line. Put it there.' : has(s, 'canal') ? 'If it pays to level the lake, yes. That’s the one thing the canal lacks.' : 'If it goes to Claudiopolis: those baths are in a hollow under a hill. Don’t.']
      },
      Tacitus: {
        see: s => 'Trajan’s answer to the real Pliny on this was blunt: you’re on the spot, you decide. He won’t take it off your hands.' + (has(s, 'asked') ? ' And you’ve already asked him once this year.' : ''),
        fear: s => 'Moving money between cities. Nicaea and Nicomedia are old rivals, and that’s how governors make enemies who write to Rome.',
        would: s => 'The record is kind to the governor who didn’t finish a building that later fell down. I lean towards III.',
        takes: ['If it falls, it falls with your name on it.', 'Thrift reads well in Rome.', 'Prudent. History rarely praises it and rarely condemns it.', 'Rome will like it more than Nicaea at first, and Nicaea more than Rome later.', 'You’ll be taking a side in an old rivalry.']
      }
    }
  },

  /* ---------------- Letter III ---------------- */
  { id: 'L3', date: 'Summer, AD 112', from: 'The night watch of Nicomedia', img: '../assets/img/black_marble_gold_frame.jpg',
    title: 'Nicomedia burns',
    text: 'Governor. While you were touring the province a great fire broke out. A strong wind drove it across the city. It took many houses, the old men’s home and the temple of Isis, though a road ran between them. The people stood and watched. There are no pumps, no buckets, nothing to fight a fire with. The council asks what is to be done. And the Emperor will expect your account of the year.',
    note: 'Real event, from Pliny’s letter 10.33. He asked to form a fire brigade of 150 men. Trajan refused.',
    options: [
      { label: 'Form a fire brigade of 150 men now, without waiting for permission.', kw: /brigade without|now|without (asking|permission)|form (a|the) brigade|just do/i },
      { label: 'Ask Trajan’s permission to form a fire brigade of 150 men.', kw: /permission|ask (trajan|the emperor)|request/i },
      { label: 'Buy pumps, buckets and hooks, and make every householder responsible.', kw: /pump|bucket|hook|equipment|householder|kit/i },
      { label: 'Finish the aqueduct, with water to every quarter of the city.', kw: /aqueduct|water|hydrant|finish the/i },
      { label: 'Rebuild grandly: make the canal the city’s new artery.', kw: /canal|rebuild|grand|lake|artery/i }
    ],
    apply: [
      s => ({ d: { value: 2, trust: -16, temper: 10 },
        text: 'The brigade is drilling within a month. The city loves it. Rome hears that the governor of Bithynia has formed an association of 150 men without permission.',
        trajan: 'You know my view on associations in your province. Whatever name they’re given, they become political clubs. Disband it.' }),
      s => ({ d: { value: 1, trust: has(s, 'asked') ? -6 : 2, temper: -4 },
        text: 'You ask. A month later the answer comes back: no. The city waits through the dry season with nothing.',
        trajan: (has(s, 'asked') ? 'Again, Pliny? ' : '') + 'No brigade. Clubs in your province become political, whatever their purpose. Provide equipment and make the owners of property put out fires themselves.' }),
      s => ({ d: { value: 3, trust: 6, temper: 2 },
        text: 'Pumps, buckets and hooks are in every quarter by autumn. The next fire is out in an hour.',
        trajan: 'Exactly right. Equipment, and the people made responsible. No clubs required.' }),
      s => has(s, 'aq')
        ? { d: { value: 8 + (has(s, 'aqFunded') ? 3 : 0), trust: 5, temper: 12 },
          text: (has(s, 'aqFunded') ? 'With Nicaea’s money, the line was already at the walls. ' : '') + 'Water reaches every quarter of Nicomedia. The next fire meets fountains, cisterns and full buckets.',
          trajan: 'Nicomedia has water at last. That is what I sent you for.' }
        : has(s, 'audit')
          ? { d: { value: 2, trust: 1, temper: 2 },
            text: 'Your audit had surveyed the old line, so work starts fast. But an aqueduct takes years, and this one won’t help with this summer’s fires.',
            trajan: 'Good that you have begun. Late, but begun.' }
          : { d: { value: -4, trust: -2, temper: -8 },
            text: 'You announce the aqueduct, again. Nobody has surveyed it, again. The city burns again in autumn, and laughs at the third aqueduct.',
            trajan: 'A third start on an aqueduct nobody has surveyed. Did you learn nothing from the first two?' },
      s => has(s, 'canal')
        ? ((has(s, 'audit') || has(s, 'levelled'))
          ? { d: { value: 10 + (has(s, 'canalFunded') ? 3 : 0), trust: 3, temper: 10 },
            text: 'The lake was levelled: it sits just above the sea, and with a sluice the canal works. Barges bring timber and stone for the rebuild, and Nicomedia becomes a port.',
            trajan: 'A canal and a rebuilt city. Ambitious. Keep the sluice watched.' }
          : { d: { value: -8 + (has(s, 'canalFunded') ? -2 : 0), trust: -10, temper: -6 },
            text: 'Nobody levelled the lake. When the cut opens, the lake drops two feet in a week. The farms around it go dry.',
            trajan: 'I warned you about the lake.' })
        : { d: { value: -3, trust: -5, temper: 5 },
          text: 'The canal is announced as the city’s rebirth. There is no survey, no budget and no plan. The crowds cheer anyway.',
          trajan: 'A grand scheme announced in the ashes. Send me the survey before you send me the speech.' }
    ],
    council: {
      Minerva: {
        see: s => 'A fire brigade fixes the last fire. Water and equipment fix every fire. The deeper fix is infrastructure: with running water in every quarter, this is a different problem.',
        fear: s => 'A grand rebuild. Cities overreach most after a disaster.',
        would: s => has(s, 'aq') ? 'Finish the aqueduct. That’s the systemic fix. I lean towards IV.' : 'Equipment and drills, now. I lean towards III.',
        takes: ['Treats the symptom, with something Trajan fears.', 'Correct process, predictable answer.', 'Modest, fast and effective.', s => has(s, 'aq') ? 'This is the systemic fix.' : 'There’s no aqueduct to finish. Too late for this fire.', s => has(s, 'canal') ? 'Possible, if the levels are right.' : 'No. Not now.']
      },
      Maecenas: {
        see: s => 'Pumps and buckets cost almost nothing. A brigade costs wages forever. A canal costs a fortune.' + (has(s, 'aqFunded') ? ' And Nicomedia’s water is already paid for from Nicaea’s money. Finishing it this year is cheap.' : ''),
        fear: s => has(s, 'canal') && !has(s, 'audit') && !has(s, 'levelled') ? 'The canal. You’d be spending on a cut nobody has measured.' : 'A brigade. Wages forever, for men who mostly wait.',
        would: s => has(s, 'aqFunded') ? 'Finish the water. It’s already funded. I lean towards IV.' : 'Cheap, quick and nobody can object. I lean towards III.',
        takes: ['Wages forever.', 'Costs a letter and a summer.', 'Cheapest real protection in the province.', s => has(s, 'aq') ? 'The best return you’ll ever get on stone.' : 'An unfunded promise.', s => has(s, 'canal') && (has(s, 'audit') || has(s, 'levelled')) ? 'Expensive, but the survey de-risked it.' : 'A fortune, on a guess.']
      },
      Cato: {
        see: s => 'Trajan has a standing rule in this province: no associations, however harmless they look. Breaking the rule to save a city is still breaking the rule.',
        fear: s => 'Defying the Emperor’s instruction because you’re sure you’re right.',
        would: s => 'Stay within your authority. I lean towards III.',
        takes: ['Insubordinate, however right.', s => has(s, 'asked') ? 'You’ve already asked him to do your job once. Twice is a pattern.' : 'Correct process.', 'Within your authority.', s => has(s, 'aq') ? 'Defensible: the work is real.' : 'An announcement isn’t a plan.', s => has(s, 'canal') && (has(s, 'audit') || has(s, 'levelled')) ? 'You surveyed. Defensible.' : 'No evidence the lake will hold.']
      },
      Agrippa: {
        see: s => 'The fire spread because there was nothing to fight it with: no pumps, no buckets, no hooks, no water at hand.' + (has(s, 'aq') ? ' The restarted aqueduct is at the city walls. A few more months and there’s water in every quarter.' : ' And no aqueduct coming soon.') + (has(s, 'canal') ? ((has(s, 'audit') || has(s, 'levelled')) ? ' The survey levelled the lake: it sits just above the sea, so with a sluice the canal works.' : ' Nobody has levelled the lake. If it sits higher than the sea, the canal drains it.') : ''),
        reveal: ['aqueduct', 'canal'], key: true,
        fear: s => has(s, 'canal') && !has(s, 'audit') && !has(s, 'levelled') ? 'The canal, unmeasured.' : 'A brigade of 150 with no water is 150 men watching.',
        would: s => has(s, 'aq') ? 'Finish the aqueduct. I lean towards IV.' : 'Equipment, now. I lean towards III.',
        takes: ['Men without water.', 'Men without permission, or water.', 'Works this summer.', s => has(s, 'aq') ? 'Months, not years. Do it.' : 'Years, unsurveyed. Not for this fire.', s => has(s, 'canal') ? ((has(s, 'audit') || has(s, 'levelled')) ? 'Levelled. It works with a sluice.' : 'Unlevelled. It may drain the lake.') : 'Nothing surveyed. No.']
      },
      Tacitus: {
        see: s => 'Trajan’s real reply: he refused the brigade. Clubs in this province turn political, whatever their purpose. Give householders the equipment and make them responsible. He isn’t wrong.',
        key: true,
        fear: s => 'The brigade without permission. He’ll read it as a governor building his own following.',
        would: s => 'The record favours III. Unless you have water to give them, in which case it favours IV.',
        takes: ['He’ll disband it, and remember your name.', 'He’ll say no. The real Pliny asked, and was refused.', 'It’s what Trajan himself ordered.', s => has(s, 'aq') ? 'Water is the line history remembers.' : 'A promise history will check.', 'Emperors distrust speeches made in ashes.']
      }
    }
  }
];

/* Free-text answers that don't depend on the letter */
PL.TURING = {
  Minerva: 'Am I real? I’m a few hundred lines of JavaScript with opinions about problem definition. Pliny had a council of local worthies. I’d back the JavaScript.',
  Maecenas: 'Real enough to have read every account in Bithynia, which is more than the councils have.',
  Cato: 'Real? I have no feelings to hurt, and no reason to flatter you. In this province, that makes me unique.',
  Agrippa: 'Real or not, I’ve read every site report in the province this morning. Have you?',
  Tacitus: 'Whether I am real will be decided by the record. So will whether you were any good.'
};

/* What the real Pliny did, as best the letters show: asked for an engineer; deferred the theatre for advice; asked permission for the brigade. */
PL.HISTORY_PATH = [2, 2, 1];

PL.ENDINGS = [
  { id: 'recalled', test: s => s.trust < 30, title: 'Recalled to Rome', grade: 'Recalled',
    line: 'Trajan’s patience ran out before the province’s problems did. A new governor is on his way.' },
  { id: 'riots', test: s => s.temper < 30, title: 'Stones through the governor’s window', grade: 'Riots',
    line: 'You were right about a great many things. The cities stopped listening some time ago.' },
  { id: 'builder', test: s => s.value >= 15 && s.trust >= 58 && s.temper >= 58, title: 'Trajan’s builder', grade: 'Laurels',
    line: 'Water in Nicomedia, a theatre that stands, and an Emperor who reads your letters with pleasure. This is the job, done.' },
  { id: 'fixer', test: s => s.value >= 10, title: 'The corrector who fixed things', grade: 'Commended',
    line: 'Not everyone liked how you did it. The stone doesn’t care.' },
  { id: 'loved', test: s => s.temper >= 66 && s.trust < 50, title: 'Loved in Bithynia, doubted in Rome', grade: 'Mixed',
    line: 'The cities would carry you through the streets. Rome is less sure whose side you’re on.' },
  { id: 'scribe', test: s => s.trust >= 64 && s.value < 6, title: 'The perfect correspondent', grade: 'Mixed',
    line: 'Your letters were impeccable. The province is much as you found it.' },
  { id: 'spent', test: s => s.value < 0, title: 'The governor who spent more', grade: 'Censured',
    line: 'You were sent to stop the waste. The accounts say you joined in.' },
  { id: 'honest', test: s => true, title: 'Honest, and halfway there', grade: 'Pass',
    line: 'Some things fixed, some things stopped, some things still cracking. Most governors would take it.' }
];
