import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {categories,orderIdeas,columnsFor,type Idea} from '../src/model.ts';
const data=JSON.parse(readFileSync('src/ideas.json','utf8')) as Idea[];
test('exactly 100 unique ideas across 10 categories',()=>{
 assert.equal(data.length,100);
 assert.deepEqual(data.map(i=>i.id).sort(),Array.from({length:100},(_,i)=>String(i+1).padStart(3,'0')));
 for(const cat of Object.keys(categories))assert.equal(data.filter(i=>i.category===cat).length,10,cat);
 for(const lang of ['zh','en'] as const){assert.equal(new Set(data.map(i=>i.title[lang])).size,100);assert.equal(new Set(data.map(i=>i.summary[lang])).size,100);}
});
test('all ideas contain real localized title, description, three steps and a reality check',()=>{
 for(const i of data)for(const lang of ['zh','en'] as const){
  for(const v of [i.title[lang],i.summary[lang],i.reality[lang],...i.steps[lang]])assert.ok(typeof v==='string'&&v.trim().length>=3,i.id+' '+lang);
  assert.equal(i.steps[lang].length,3,i.id);
 }
});
test('discovery spreads across topics and no idea disappears in adaptive feed',()=>{
 assert.equal(new Set(orderIdeas(data).slice(0,10).map(i=>i.category)).size,10);
 for(const count of [2,3])for(const lang of ['zh','en'] as const)assert.deepEqual(columnsFor(orderIdeas(data),count,lang).flat().map(i=>i.id).sort(),data.map(i=>i.id).sort());
});
