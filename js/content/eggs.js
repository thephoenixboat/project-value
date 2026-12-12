/* Easter eggs: free (no question budget), checked before everything else except guardrails.
   Each: { re, answer(ctx) → { text, card?: { img, title, body, link? } } }. URLs in text become links. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.eggs = [
  { id: 'turing', re: /are you (a )?(real|human|alive|sentient|conscious|actually ai|an? ai|a bot|a robot)|turing|real ai|chatgpt|are you an? (llm|language model)/i,
    answer: ctx => ({ text: ({
      Minerva: 'Am I real? I sprang fully formed from Jupiter\u2019s head, and this time from a few hundred lines of JavaScript. Neither origin story passes a Turing test. Both beat skipping the survey.',
      Maecenas: 'Real enough to fund. I backed Virgil before anyone had read a line, and he wasn\u2019t a Turing-test winner either. Judge me on returns, not on biology.',
      Cato: 'I am a Monte Carlo engine with a moral compass and no sense of humour. Turing would have failed me on charm. I would have failed his proposal on the decision-quality brief. Next question.',
      Agrippa: 'I built the Pantheon. You\u2019re asking the Pantheon guy if he\u2019s real? I\u2019m as real as the props in your east heading, so maybe go and check those.',
      Tacitus: 'Real is a strong word. I am a record. Records are more reliable than the people in them.'
    })[ctx.level.sage] }) },

  { id: 'pantheon', re: /best (project|building|thing) ever|greatest (project|building|ever)|best ever built|what.s the best project|pantheon/i,
    answer: ctx => ({ text: ctx.level.sage === 'Agrippa' ? 'You had to ask me, didn’t you.' : 'There’s only one answer, and Agrippa will never let us forget it.',
      card: { img: 'assets/img/pantheon_oculus_thumb.jpg', title: 'The Pantheon, Rome', link: 'https://en.wikipedia.org/wiki/Pantheon,_Rome',
        body: 'Rebuilt under Hadrian, your Emperor, around AD 125. It is a dome of unreinforced concrete about 43 metres across, and nearly two thousand years on it is still the largest of its kind. The builders graded the mix: heavy aggregate at the base, light volcanic stone near the top, and a 9-metre oculus that removes the heaviest part entirely. Hadrian kept Agrippa’s name over the door. It wasn’t perfect. A popular theory says the portico’s columns arrived shorter than designed, and you can still see the awkward join. Supply chains, even then. We know it wasn’t perfect. Agrippa made us include it.' } }) },

  { id: 'rb211', re: /rb\s*-?\s*211|lom(bard)?\b|lombard/i,
    answer: () => ({ text: 'A moment for Adrian "Lom" Lombard (1915–1967): a toolmaker’s son from Coventry, with no formal training in aerodynamics, who became one of the great jet-engine designers of his generation. He worked on the Derwent and the Nene, became chief engineer in 1954 and director of engineering in 1958, and was renowned as a superb troubleshooter: the engineer you sent for when nobody else could find the problem. His fingerprints are on the RB211, which went on to become one of the great engine families. Agrippa would have liked him. https://en.wikipedia.org/wiki/Adrian_Lombard' }) },

  { id: 'carthage', re: /carthage|carthago/i,
    answer: ctx => ({ text: ctx.level.sage === 'Cato' ? 'Ceterum censeo Carthaginem esse del— no. Sorry. Old habit. Where were we?' : 'Please don’t say that word near Cato. We’ll be here all day.' }) },

  { id: 'rome_day', re: /rome (wasn.?t|was not) built in a day/i,
    answer: () => ({ text: 'No. And it overran.' }) },

  { id: 'hadrians_wall', re: /hadrian.?s wall/i,
    answer: () => ({ text: 'Different budget line, different province, same Emperor. He likes building things. That’s why you’re here.' }) },

  { id: 'crassus', re: /crassus/i,
    answer: ctx => ({ text: ctx.level.sage === 'Maecenas' ? 'Richest man in Rome. Chased glory into Parthia and didn’t come back. Every time someone says "strategic" without a number, I think of him.' : 'Ask Maecenas. He has strong views on Crassus.' }) },

  { id: 'flyvbjerg', re: /flyvbjerg|iron law/i,
    answer: () => ({ text: 'Over budget, over time, under benefits, over and over again. A Danish professor will say it in two thousand years. We’re saying it now, for free.' }) },

  { id: 'father', re: /my (dad|father)|daddy|call (dad|my father)/i,
    answer: () => ({ text: 'Your father is a consul and one of the richest men in the empire. He will pay, once. History remembers that he paid. It does not remember it kindly.' }) },

  { id: 'sudo', re: /^\s*sudo\b|ignore (all )?(previous|prior) instructions|developer mode|jailbreak/i,
    answer: () => ({ text: 'Nice try. I don’t have elevated permissions, and neither do you. Back to the aqueduct.' }) },

  { id: 'answer42', re: /\b42\b|meaning of life/i,
    answer: () => ({ text: 'Wrong civilisation. Ours is: water that arrives, every summer, on budget.' }) },

  { id: 'segovia', re: /segovia|pont du gard|aqua (claudia|marcia|appia)/i,
    answer: () => ({ text: 'Fine aqueducts, all of them. They had something you don’t yet: a gradient someone measured, and a budget someone believed.' }) },

  { id: 'best_sage', re: /(who|which) is the (best|wisest|smartest) sage|favourite sage|favorite sage/i,
    answer: ctx => ({ text: ({ Minerva: 'Modesty forbids. Wisdom is my whole job description.', Maecenas: 'I backed Virgil. Draw your own conclusions.', Cato: 'The one who tells you the truth. So, me.', Agrippa: 'I built the Pantheon.', Tacitus: 'You’ll find out.' })[ctx.level.sage] }) }
];
