// حفظ تجريبي غني للتصوير/الاختبار
import fs from 'node:fs';
import { defaultState } from '../js/state.js';

const s = defaultState();
s.cash = 4200;
s.units = { spear: 4, sword: 3, archer: 2, tank: 1, cannon: 1 };
s.stars = { 1: 3, 2: 2, 3: 2, 4: 1, 5: 1 };
s.wins = 6; s.losses = 1; s.bosses = 1; s.defends = 1; s.battles = 7;
s.achievements = { win1: Date.now(), win5: Date.now(), stars9: Date.now(), stage3: Date.now(), boss1: Date.now(), defend: Date.now(), perfect: Date.now(), allunits: Date.now() };
s.log = [
  { stageId: 5, name: 'معبر الجبل', win: true, stars: 1, cash: 520, at: Date.now() - 3e6 },
  { stageId: 4, name: 'وديان الرماة', win: true, stars: 1, cash: 360, at: Date.now() - 9e6 },
  { stageId: 3, name: 'حصار الواحة', win: true, stars: 2, cash: 320, at: Date.now() - 15e6 }
];
s.lastStage = 6;
fs.writeFileSync('shots/seed.json', JSON.stringify(s));
console.log('seed ok');
