// Where everyone and everything can be. A run picks from these, so no two houses are alike.
const P = Math.PI;
export const SPOTS = {
  walter: [{ z: 'house', at: [3.75, 12.75, 2.5], hint: 'Something rocking, near a fireplace' }, { z: 'house', at: [3.75, 6.85, 2.2], hint: 'Something rocking, in a bedroom' }, { z: 'up', at: [23.1, 6.1, 2.5], hint: 'Something rocking, at the top of the house' }, { z: 'down', at: [30.1, 20.6, 2.3], hint: 'Something rocking, under the house' }],
  edith: [{ z: 'house', at: [15.66, 11.5, -P / 2], hint: 'Someone humming, at a laid table' }, { z: 'house', at: [13.6, 6.37, .15], hint: 'Someone humming, in a kitchen' }, { z: 'up', at: [23.2, 4.5, -P / 2], hint: 'Someone humming, over her sewing' }],
  june: [{ z: 'house', at: [2.42, 3.62, -.6], hint: 'A music box, in the nursery' }, { z: 'up', at: [24.1, 10.9, P], hint: 'A music box, among the boxes' }, { z: 'down', at: [23.1, 28.9, 2.4], hint: 'A music box, down in the dark' }],
  ada: [{ z: 'house', at: [7.3, 2.02, 0], hint: 'Dripping water, by a mirror' }, { z: 'up', at: [32.9, 2.5, P], hint: 'Dripping water, in a red room' }, { z: 'down', at: [33.9, 20.4, P], hint: 'Dripping water, by the boiler' }],
  thomas: [{ z: 'house', at: [15.2, 2, -P / 2], hint: 'A clock, behind a lock', study: true }, { z: 'up', at: [33.3, 8.4, -P / 2], hint: 'A clock, by a lodger\'s window' }, { z: 'down', at: [34.9, 27.8, -P / 2], hint: 'A clock, where something burned' }] };
export const CODES = [['kitchen', 15.3, 1.95, 8.905, P], ['bedroom', 7, 2, 3.095, 0], ['bathroom', 5.095, 1.95, 1.2, P / 2], ['dining room', 12.35, 1.9, 13.905, P], ['piano', 6.9, 1.85, 8.095, 0], ['nursery', 2.25, 1.9, 7.905, P]];
export const HOOKS = [{ at: [14.62, 1.5, 3.9, P], study: true }, { at: [9.1, 1.5, 6.55, P / 2] }, { at: [5.35, 1.5, 7.9, P] }];
export const OLDHOUSE = [[6.6, 1.24, 8.35], [2.25, 1.25, 11.35], [15.6, 0, 10.45], [8.3, 0, 7], [1.75, .74, 3.34], [10.76, .81, 9.62], [16.6, .9, 7.65], [6.5, 0, 2.2]];
export const OLD = [
  { zone: 'house', cam: [10, 1.5, 16.9, 0, -.04], figs: [['thomas', 9.5, 14.7, .1], ['ada', 10.5, 14.6, -.1], ['june', 10.05, 15.05, 0]], cap: 'the week we moved in', text: 'Mr Crane took this one. He was already lodging here when we bought the place. He came with the house, the agent said.' },
  { zone: 'house', cam: [12.1, 1.55, 11.9, -P / 2 + .06, -.1], figs: [['edith', 15.66, 11.5, -P / 2], ['walter', 13.25, 10.74, 0], ['june', 14.1, 12.75, 2.6], ['thomas', 15.1, 10.2, -1]], cap: 'Sunday, four o\'clock', text: 'Every Sunday at four he gets the camera out and lines us up. He will not take any money for it.' },
  { zone: 'house', cam: [.2, 1.35, 6.2, -.75, -.08], figs: [['june', 1.9, 4.6, -2.4]], cap: 'June, in her room', text: 'June asked him why he is never in the pictures himself. He said nobody had ever asked him to be.' },
  { zone: 'up', cam: [30.5, 1.6, 5.4, -.62, -.12], figs: [], cap: 'his darkroom', text: 'He has put a darkroom in upstairs. Thomas does not remember saying yes to it. There are a great many pictures of us in there.' },
  { zone: 'down', cam: [30, 1.5, 25.2, -2.35, -.16], figs: [], cap: 'after the fire', text: 'There was a fire in the cellar on the Saturday. We all smelled it. We told each other it was the boiler. Nobody went down to look.' },
  { zone: 'out', cam: [52.2, 1.5, 21.35, 0, -.08], figs: [['thomas', 51.2, 18.2, .1], ['ada', 52.9, 18.9, -.1], ['june', 51.7, 18.95, 0]], him: ['stand', 52.1, 17.5, 0], cap: 'the Sunday after', text: 'Nobody was holding the camera. He is in this one. I do not think he means us harm. I think he only ever wanted what we had.' }];
const pick = (a, n = 1) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).slice(0, n).map(v => v[1]), ix = a => a.map((_, i) => i);
export function shuffle(W) {
  let fam, zs; do { fam = {}; for (const k in SPOTS) fam[k] = Math.floor(Math.random() * SPOTS[k].length); zs = Object.keys(fam).map(k => SPOTS[k][fam[k]].z); } while (!['house', 'up', 'down'].every(z => zs.filter(q => q === z).length >= 1) || zs.filter(z => z === 'house').length > 3 || zs.filter(z => z === 'down').length > 2);
  const study = SPOTS.thomas[fam.thomas].study, hook = study ? pick([1, 2])[0] : 0; // something worth having is always behind the padlock
  return { fam, hook, codes: pick(ix(CODES), 3), code: [0, 0, 0].map(() => 1 + Math.floor(Math.random() * 9)).join(''), film: { house: [0, ...pick(ix(W.house.spots.film).slice(1), 5)], up: pick(ix(W.up.spots.film), 3), down: pick(ix(W.down.spots.film), 3), out: pick(ix(W.out.spots.film), 2) }, old: [...pick(ix(OLDHOUSE), 3), ...pick(ix(W.up.spots.old), 2), ...pick(ix(W.down.spots.old), 1)] };
}
