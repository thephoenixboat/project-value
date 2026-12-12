/* Dispatches: random events between levels, so no two games are the same. Three per game, drawn by seed from this pool.
   Some help, some hurt. Effects use the normal engine effects schema. Keep them short; they're flavour with teeth. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};
AQ.CONTENT.dispatches = [
  { id: 'quake', title: 'The Troad shakes', img: 'temple_ruins', text: 'A night tremor cracks walls in Troas and rattles the hills along your route. The ground just got less certain.',
    effects: { eng: -6, risks: { mod: [{ id: 'tunnel_ground', pMul: 1.25 }, { id: 'siphon_burst', pMul: 1.2 }] } }, tone: 'bad' },
  { id: 'visit_early', title: 'Hadrian is coming sooner', img: 'pantheon_oculus', text: 'The Emperor’s itinerary moves up a year. The court is thrilled to hear of your project, and it will want marble to look at.',
    effects: { pc: 6, risks: { mod: [{ id: 'prestige_scope', pMul: 1.15 }] } }, tone: 'mixed' },
  { id: 'dry_winter', title: 'A dry winter', img: 'temple_ruins', text: 'Barely any snow on the Çığrıdağ this year. The springs will feel it in August.',
    effects: { risks: { mod: [{ id: 'spring_yield', pMul: 1.3 }] } }, tone: 'bad' },
  { id: 'smyrna_done', title: 'Smyrna finishes its baths', img: 'aqueduct_sunset', text: 'Smyrna’s great baths are done early. Masons and lime are suddenly looking for work.',
    effects: { risks: { mod: [{ id: 'materials_labour', pMul: 0.75 }] } }, tone: 'good' },
  { id: 'stickler', title: 'A new procurator arrives', img: 'temple_ruins', text: 'The new procurator of Asia reads every account twice and smiles at no one.',
    effects: { pc: -4, risks: { mod: [{ id: 'procurators', pMul: 1.25 }] } }, tone: 'bad' },
  { id: 'council_vote', title: 'The council finds some money', img: 'aqueduct_sunset', text: 'The Troas council votes its own funds towards the public baths. Goodwill all round, for now.',
    effects: { benefit: 300, pc: 4 }, tone: 'good' },
  { id: 'surveyors_recalled', title: 'Surveyors recalled to the frontier', img: 'steel_truss', text: 'Half the legion’s surveyors are sent east. Whoever is left is stretched thin.',
    effects: { eng: -5, risks: { mod: [{ id: 'survey_gradient', pMul: 1.15 }] } }, tone: 'bad' },
  { id: 'merchant', title: 'A merchant’s gift', img: 'aqueduct_sunset', text: 'A wealthy grain merchant endows the fountain house, on condition his name goes on it. Small print, big letters.',
    effects: { costEstimate: -150, pc: 2 }, tone: 'good' },
  { id: 'labour_scare', title: 'Fever in Ephesus', img: 'temple_ruins', text: 'A fever runs through Ephesus and the coastal gangs thin out. Labour is short and tempers are shorter.',
    effects: { risks: { mod: [{ id: 'materials_labour', pMul: 1.2 }, { id: 'local_rivals', pMul: 1.15 }] } }, tone: 'bad' }
];
