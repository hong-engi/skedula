// 브라우저 없이 '챙길 일' 선택 규칙을 확인한다: node --test qa/today-picks.test.js
const test=require('node:test'), assert=require('node:assert');
const {autoReason,todayLists}=require('../prototype/today-picks.js');
const today='2026-12-11';
const daysLeft=t=>t.due?(Date.parse(t.due)-Date.parse(today))/86400000:Infinity;
const sample=()=>[
  {title:'치과',group:'내 할 일',level:5,today:true,at:900,len:60},
  {title:'회신 보내기',group:'마감 임박',level:5,due:today,dueTime:'17:00'},
  {title:'제품 방향 문서 쓰기',group:'중요한 일',level:10,due:'2027-01-10'},
  {title:'포트폴리오 정리',group:'중요한 일',level:10,due:''},
  {title:'사진 산책',group:'버킷리스트',level:10,due:''},
  {title:'떠오른 생각',inbox:true,level:10,due:''},
];
const titles=list=>list.map(t=>t.title);

test('오늘 마감과 마감 없는 중요 과제를 고르기 전부터 챙길 일로 보여준다',()=>{
  const {picked,suggested}=todayLists(sample(),daysLeft,true);
  assert.deepStrictEqual(titles(picked),['치과']);
  assert.deepStrictEqual(titles(suggested),['회신 보내기','포트폴리오 정리']);
  const [,reply,,portfolio]=sample();
  assert.strictEqual(autoReason(reply,daysLeft),'오늘 17:00 마감');
  assert.strictEqual(autoReason(portfolio,daysLeft),'마감 없음 · 중요');
});

test('오늘로 고른 항목은 오늘로 고른 일에만 한 번 표시된다',()=>{
  const tasks=sample();tasks[3].today=true;
  const {picked,suggested}=todayLists(tasks,daysLeft,true);
  assert.deepStrictEqual(titles(picked),['치과','포트폴리오 정리']);
  assert.deepStrictEqual(titles(suggested),['회신 보내기']);
});

test('자동 표시를 끄면 챙길 일은 사라지고 직접 고른 일은 남는다',()=>{
  const tasks=sample();tasks[3].today=true;
  const {picked,suggested}=todayLists(tasks,daysLeft,false);
  assert.deepStrictEqual(titles(picked),['치과','포트폴리오 정리']);
  assert.deepStrictEqual(suggested,[]);
});

test('완료했거나 마감이 지났거나 덜 중요한 일은 자동으로 보이지 않는다',()=>{
  const tasks=[
    {title:'끝난 회신',level:5,due:today,done:true},
    {title:'어제 마감',level:9,due:'2026-12-10'},
    {title:'가벼운 일',level:7,due:''},
  ];
  assert.deepStrictEqual(todayLists(tasks,daysLeft,true).suggested,[]);
});
