// Demo mode: the public version of OneThing, with made-up tasks built into
// the page. It never calls Notion or Anthropic; Done and Skip only change
// this browser tab, and a reload starts fresh.
//
// Turned on at build time: VITE_ONETHING_DEMO=1 npm run build
// (see the deploy:demo script). The real app is built without it.
export const DEMO = import.meta.env.VITE_ONETHING_DEMO === '1';

// Each task carries the reason the AI would give, so the cards read the
// way they do in the real app.
const TASKS = [
	['Send the printer the final book PDF', 'Now', 'the press slot closes Friday'],
	['Reply to the gallery about install dates', 'Now', 'they’re holding the room for you'],
	['Grade the week 6 critiques', 'Now', 'students are waiting on feedback'],
	['Order more linocut ink', 'Next', 'two minutes, unblocks Saturday’s printing'],
	['Draft the workshop description', 'Next', 'the call for proposals is due soon'],
	['Back up the laptop', 'Next', 'quick, and it protects everything else'],
	['Sketch three cover ideas for the zine', 'Next', 'small start on a big job'],
	['Return the borrowed tripod', 'Next', 'one errand, done in passing'],
	['Update the portfolio with the new chair', 'Next', 'photos are already shot'],
	['Email the printer about paper samples', 'Next', 'their answer shapes the budget'],
	['Clean out the studio flat files', null, 'one drawer is enough for today'],
	['Read the chapter for Thursday’s reading group', null, 'an hour, and you’ll enjoy it'],
	['Water the seed trays', null, 'two minutes, and they’ll thank you'],
	['Write the thank-you note to the visiting artist', null, 'short, and it matters to them']
];

export const DEMO_TASKS = TASKS.map(([name, stage, reason], i) => ({
	id: `demo-${i + 1}`,
	name,
	stage,
	reason,
	important: false,
	urgent: false,
	dueDate: null
}));
