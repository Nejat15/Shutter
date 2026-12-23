g.begin(); g.frame(.01); at(6.75,1.2,2.9,0); fl();
//SHOT mirror
at(7.4,1.4,1.35,.08); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT digit3
g.keys.look=false; at(7,6.4,0,.05); fl(); for(let i=0;i<200;i++)g.update(1/30); g.keys.look=true; fr(30);
//SHOT digit2
g.keys.look=false; g.G.look=0; at(13,11.6,-1.62,-.06); fl(); for(let i=0;i<170;i++)g.update(1/30); g.keys.look=true; fr(40);
//SHOT edith
g.keys.look=false; at(8.9,16.1,1.3,-.35); fr(90); g.scan(); fr(5); return g.focus&&g.focus.label;
//SHOT note_item
g.open('note');
//SHOT note
g.open('lock');
//SHOT lock
g.open('pause');
//SHOT pause
