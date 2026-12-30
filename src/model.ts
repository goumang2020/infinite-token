export type Lang = 'zh' | 'en';
export type Localized<T> = {zh:T; en:T};
export const categories = {
  science:['科学探索','Science'], history:['历史考古','History'], learning:['知识学习','Learning'],
  software:['软件建造','Software'], creativity:['创意艺术','Creative'], work:['工作效率','Work'],
  life:['日常生活','Life'], society:['社会协作','Society'], games:['互动游戏','Games'], futures:['未来实验','Futures']
} as const;
export type Category = keyof typeof categories;
export type Idea = {id:string;category:Category;title:Localized<string>;summary:Localized<string>;steps:Localized<string[]>;reality:Localized<string>};
export type Vote = 'save'|'skip';
export type Votes = Record<string,Vote>;
export type Filter = 'all'|'saved'|'skipped';
export const categoryName=(c:Category,lang:Lang)=>categories[c][lang==='zh'?0:1];
export function orderIdeas(ideas:Idea[]) {
  const groups=Object.keys(categories).map(c=>ideas.filter(i=>i.category===c));
  const out:Idea[]=[];
  for(let i=0;i<Math.max(0,...groups.map(g=>g.length));i++) for(const g of groups) if(g[i]) out.push(g[i]!);
  return out;
}
export function selectIdeas(ideas:Idea[],votes:Votes,filter:Filter,category:Category|'all',query:string) {
  const q=query.trim().toLowerCase();
  return orderIdeas(ideas).filter(i=>
    (filter==='saved'?votes[i.id]==='save':filter==='skipped'?votes[i.id]==='skip':votes[i.id]!=='skip') &&
    (category==='all'||i.category===category) &&
    (!q||[i.title.zh,i.title.en,i.summary.zh,i.summary.en,categoryName(i.category,'zh'),categoryName(i.category,'en'),i.id].join(' ').toLowerCase().includes(q)));
}
export function setVote(votes:Votes,id:string,vote:Vote):Votes {
  const next={...votes}; if(next[id]===vote) delete next[id]; else next[id]=vote;return next;
}
export function columnsFor(ideas:Idea[],count:number,lang:Lang):Idea[][] {
  const columns=Array.from({length:count},()=>[] as Idea[]), heights=Array(count).fill(0) as number[];
  for(const i of ideas) { const index=heights.indexOf(Math.min(...heights));columns[index]!.push(i); const n=Number(i.id);heights[index]!+= 165+(n%4)*20+i.title[lang].length*(lang==='zh'?2:0.9)+i.summary[lang].length*(lang==='zh'?1.3:.6); }
  return columns;
}
export const promptFor=(i:Idea,lang:Lang)=>lang==='zh'?`目标：${i.title.zh}\n${i.summary.zh}\n建议路线：\n${i.steps.zh.map((s,n)=>`${n+1}. ${s}`).join('\n')}\n边界：${i.reality.zh}\n请先给出最小可行实验、可核验产物、停止条件和资源预算，不要假设拥有无限现实资源。`:`Goal: ${i.title.en}\n${i.summary.en}\nPossible workflow:\n${i.steps.en.map((s,n)=>`${n+1}. ${s}`).join('\n')}\nConstraints: ${i.reality.en}\nPropose a minimal experiment, verifiable deliverables, stopping criteria, and a resource budget. Do not assume unlimited real-world resources.`;
export function parsePrefs(raw:string|null):{lang?:Lang;votes:Votes}{
  try{ const p=JSON.parse(raw??'{}') as {lang?:unknown;votes?:unknown};const votes:Votes={};
  if(p.votes&&typeof p.votes==='object')for(const [id,v] of Object.entries(p.votes))if(/^\d{3}$/.test(id)&&(v==='save'||v==='skip'))votes[id]=v;
  return {lang:p.lang==='zh'||p.lang==='en'?p.lang:undefined,votes}; } catch{return {votes:{}};}
}
