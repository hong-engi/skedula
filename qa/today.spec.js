const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const preview = pathToFileURL(path.resolve(__dirname, '../prototype/today.html')).href;
test.beforeEach(async ({ page }) => {
  await page.goto(preview);
  // 저녁에 돌리면 오늘 17:00 마감인 예시 회신이 마감 지난 일로 먼저 뜬다.
  const later=page.getByRole('button',{name:'나중에'});
  if(await later.isVisible())await later.click();
});

test('중요도와 마감을 바꾸고 오늘로 고른 뒤 다시 열기', async ({ page }) => {
  await page.getByRole('button', { name: '할 일', exact: true }).click();
  await page.getByRole('button', { name: '포트폴리오 정리 편집' }).click();
  await page.getByLabel('중요도 (1–10)').fill('9');
  await page.getByLabel('마감일 · 선택').fill('2030-12-01');
  await page.getByRole('button', { name: '저장', exact: true }).click();
  const task = page.locator('.row').filter({ hasText: '포트폴리오 정리' });
  await task.getByRole('button', { name: '오늘로 고르기' }).click();
  await page.reload();
  await expect(task.getByRole('img', { name: '중요도 9점' })).toBeVisible();
  await expect(task.locator('time')).toHaveAttribute('datetime', '2030-12-01');
});

test('배정한 할 일을 완료한 뒤 시간표의 완료 상태 확인', async ({ page }) => {
  await page.getByRole('button', { name: '할 일', exact: true }).click();
  const task = page.locator('.row').filter({ hasText: '회신 보내기' });
  await task.getByRole('button', { name: '작업 시간 편집' }).click();
  await page.getByRole('button', { name: '저장', exact: true }).click();
  await task.getByRole('checkbox').check();
  await page.reload();
  await expect(task.getByRole('checkbox')).toBeChecked();
  await expect(page.locator('.event.done')).toContainText('회신 보내기');
  await expect(page.locator('.event.done')).toBeDisabled();
});

test('스크롤바 없이 휠과 키보드로 시간표 탐색', async ({ page }) => {
  const timeline = page.getByRole('region', { name: '시간표' });
  await expect(timeline).toHaveCSS('scrollbar-width', 'none');
  await expect(page.locator('.now-line')).toHaveAttribute('datetime', /^\d{2}:\d{2}$/);
  await timeline.focus();
  await page.keyboard.press('Home');
  await expect.poll(() => timeline.evaluate(node => node.scrollTop)).toBe(0);
  await timeline.hover();
  await page.mouse.wheel(0, 240);
  await expect.poll(() => timeline.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('End');
  await expect.poll(() => timeline.evaluate(node => node.scrollHeight - node.clientHeight - node.scrollTop)).toBeLessThan(2);
});

test('주간 약속, 이동 시간, 반복 일정을 저장하고 편집하기', async ({ page }) => {
  await page.getByRole('button', {name:'주간',exact:true}).click();
  await page.getByRole('button', {name:'약속 추가',exact:true}).click();
  const form=page.locator('#booking');
  await form.getByLabel('이름').fill('독서 모임');
  await form.getByLabel('시작').fill('15:00');
  await form.getByLabel('종료').fill('16:00');
  await form.getByLabel('반복').selectOption('weekly');
  await form.getByLabel('이동 시간(분)').fill('20');
  await form.getByRole('button',{name:'저장'}).click();
  await page.getByRole('button',{name:'다음 주'}).click();
  await expect(page.locator('.agenda .travel-item')).toHaveText('14:40–15:00　이동 · 독서 모임');
  await page.reload();
  await expect(page.locator('#timeline .buffer')).toContainText('14:40–15:00');
  await page.getByRole('button', {name:'주간',exact:true}).click();
  await page.getByRole('button',{name:'15:00–16:00　독서 모임 · 매주'}).click();
  await form.getByLabel('이름').fill('글쓰기 모임');
  await form.getByRole('button',{name:'저장'}).click();
  await page.getByRole('button',{name:'다음 주'}).click();
  await expect(page.locator('.agenda')).toContainText(['글쓰기 모임']);
});

test('메모를 저장했다가 버킷리스트로 옮겨 오늘에 선택하기', async ({ page }) => {
  await page.getByRole('button',{name:'메모함',exact:true}).click();
  await page.getByLabel('빠른 메모').fill('한강 자전거');
  await page.getByRole('button',{name:'담기'}).click();
  await page.reload();
  await page.getByRole('button',{name:'메모함',exact:true}).click();
  await page.getByRole('button',{name:'버킷리스트로'}).click();
  await expect(page.locator('#ideas')).not.toContainText('한강 자전거');
  await page.getByRole('button',{name:'버킷리스트',exact:true}).click();
  await page.locator('.row').filter({hasText:'한강 자전거'}).getByRole('button',{name:'오늘로 고르기'}).click();
  await page.getByRole('button',{name:'캘린더',exact:true}).click();
  await expect(page.locator('#tasks')).toContainText('한강 자전거');
});

test('중요도와 남은 시간에 따라 카드색 갱신', async ({ page }) => {
  await page.clock.install({time:new Date(2026,10,25,9,0)});
  await page.reload();
  await page.getByRole('button',{name:'할 일',exact:true}).click();
  const row=page.locator('.row').filter({hasText:'회신 보내기'});
  const heat=()=>row.evaluate(r=>Number(r.style.getPropertyValue('--heat')));
  const initial=await heat();
  await row.getByRole('button',{name:'회신 보내기 편집'}).click();
  await page.getByLabel('중요도 (1–10)').fill('10');
  await page.getByRole('button',{name:'저장',exact:true}).click();
  const important=await heat();
  expect(important).toBeGreaterThan(initial);
  await page.clock.fastForward('08:01:00');
  await expect.poll(heat).toBeGreaterThan(important);
  await expect(row.locator('time')).toContainText('마감 지남');
  await row.getByRole('checkbox').check();
  expect(await heat()).toBe(0);
});

test('캘린더에서 월간 날짜를 열고 주간·오늘으로 전환',async({page})=>{
  await page.getByRole('button',{name:'월간',exact:true}).click();
  await page.getByRole('button',{name:'다음 달'}).click();
  const date=page.locator('.month-day:not(.outside)').nth(15);
  const label=await date.getAttribute('aria-label');
  await date.click();
  await expect(page.getByRole('button',{name:label.replace('주간 보기','약속 추가')})).toBeVisible();
  await page.getByRole('button',{name:'오늘',exact:true}).click();
  await expect(page.getByRole('region',{name:'시간표'})).toBeVisible();
});

test('월간과 주간의 배정 시간 순서가 일치한다',async({page})=>{
  await page.getByRole('button',{name:'할 일',exact:true}).click();
  await page.locator('.row').filter({hasText:'회신 보내기'}).getByRole('button',{name:'작업 시간 편집'}).click();
  await page.getByRole('button',{name:'저장',exact:true}).click();
  await page.getByRole('button',{name:'캘린더',exact:true}).click();
  await page.getByRole('button',{name:'월간',exact:true}).click();
  const today=page.locator('.month-day[aria-current=date]');
  expect(await today.locator('span').allTextContents()).toEqual(['회신 보내기','치과 예약']);
});

test('연말 주간에 새해 약속을 만들고 이동 시간을 전날에도 표시한다',async({page})=>{
  await page.clock.install({time:new Date(2026,11,31,10)});
  await page.reload();
  await page.getByRole('button',{name:'주간',exact:true}).click();
  await page.getByRole('button',{name:'2027-01-01 약속 추가'}).click();
  const form=page.locator('#booking');
  await form.getByLabel('이름').fill('새해 출발');
  await form.getByLabel('시작').fill('00:10');
  await form.getByLabel('종료').fill('00:40');
  await form.getByLabel('이동 시간(분)').fill('30');
  await form.getByRole('button',{name:'저장'}).click();
  const yesterday=page.locator('.week-day').filter({has:page.getByRole('button',{name:'2026-12-31 약속 추가'})});
  const tomorrow=page.locator('.week-day').filter({has:page.getByRole('button',{name:'2027-01-01 약속 추가'})});
  await expect(yesterday.locator('.travel-item')).toContainText('23:40–24:00');
  await expect(tomorrow.locator('.travel-item')).toContainText('00:00–00:10');
  await page.getByRole('button',{name:'월간',exact:true}).click();
  await page.getByRole('button',{name:'다음 달',exact:true}).click();
  await expect(page.getByRole('button',{name:'2027-01-01 주간 보기'})).toContainText('새해 출발');
});

test('키보드로 월간 날짜를 열면 그날의 약속을 이어서 추가한다',async({page})=>{
  await page.getByRole('button',{name:'월간',exact:true}).click();
  const day=page.locator('.month-day:not(.outside)').nth(10);
  const target=(await day.getAttribute('aria-label')).split(' ')[0];
  await day.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:target+' 약속 추가'})).toBeFocused({timeout:700});
  await page.keyboard.press('Enter');
  await expect(page.locator('#bookingDate')).toHaveValue(target);
});

test('메모 미리보기 순환, 캘린더 전환과 분류 반영',async({page})=>{
  const go=name=>page.getByRole('button',{name,exact:true}).click();
  const preview=page.locator('#calendarMemo');
  await expect(preview).toBeHidden();
  await go('메모함');
  for(const title of ['수요일 산책','전시 보러 가기']){
    await page.getByLabel('빠른 메모').fill(title);await go('담기')
  }
  await page.clock.install();
  await go('캘린더');
  await expect(preview).toContainText('수요일 산책');
  await page.clock.fastForward(12100);
  await expect(preview).toContainText('전시 보러 가기');
  for(const view of ['주간','월간']){await go(view);await expect(preview).toContainText('전시 보러 가기')}
  await go('다음 메모');
  await page.locator('#memoText').click();
  await page.locator('.idea-row').filter({hasText:'수요일 산책'}).getByRole('button',{name:'할 일로'}).click();
  await go('캘린더');
  await expect(preview).toContainText('전시 보러 가기');
  await expect(page.locator('#nextMemo')).toBeHidden();
});

test('12시간 시계에서 양방향 한 바퀴와 오전·오후 전환',async({page})=>{
  await page.getByRole('button',{name:'할 일',exact:true}).click();
  await page.locator('.row').first().getByRole('button',{name:'작업 시간 편집'}).click();
  const face=page.locator('.clock-face');
  const period=page.locator('.clock-period').first();
  const marks=await face.locator('span').allTextContents();
  expect(marks).toEqual(['12','1','2','3','4','5','6','7','8','9','10','11']);
  // Wait for the dialog's entrance animation before testing pointer geometry.
  await face.evaluate(async n=>Promise.all(n.getAnimations({subtree:true}).map(a=>a.finished)));
  const box=await face.boundingBox();
  const move=tick=>page.mouse.move(box.x+box.width/2+50*Math.sin(tick*Math.PI/6),box.y+box.height/2-50*Math.cos(tick*Math.PI/6));
  await move(11);await page.mouse.down();
  for(let i=12;i<=23;i++)await move(i);
  await expect(period).toHaveText('오후');
  for(let i=22;i>=11;i--)await move(i);
  await page.mouse.up();
  await expect(period).toHaveText('오전');
  await period.click();
  await expect(face).toHaveAttribute('aria-valuetext','오후 11시');
});

test('시간표 드래그 미리보기는 15분 경계에서 즉시 바뀐다',async({page})=>{
  const grid=page.locator('#timeline');
  await page.locator('#scroll').evaluate(n=>{n.scrollTop=0});
  const b=await grid.boundingBox();
  const move=m=>page.mouse.move(b.x+20,b.y+m*b.height/1440);
  await move(60);await page.mouse.down();await move(77);
  const ghost=page.locator('.ghost');
  await expect(ghost).toHaveText('01:00–01:15');
  await expect(ghost).toHaveCSS('transition-duration','0s');
  await move(85);await expect(ghost).toHaveText('01:00–01:30');
  await page.mouse.up();
  await expect(page.locator('#editor')).toBeVisible();
  await expect(page.getByRole('button',{name:'종료 오전 30분 조정'})).toBeVisible();
});
test('오늘 화면에 챙길 일을 보여주고 자동 표시를 끄면 고른 일만 남긴다',async({page})=>{
  const morning=new Date();morning.setHours(9,0,0,0);
  await page.clock.install({time:morning});
  await page.reload();
  const list=page.locator('#tasks');
  const reply=list.locator('.row').filter({hasText:'회신 보내기'});
  const portfolio=list.locator('.row').filter({hasText:'포트폴리오 정리'});
  await expect(page.locator('.list-sub')).toHaveText('챙길 일');
  await expect(reply.locator('.reason')).toHaveText('오늘 17:00 마감');
  await expect(portfolio.locator('.reason')).toHaveText('마감 없음 · 중요');
  await portfolio.getByRole('button',{name:'오늘로 고르기'}).click();
  await expect(portfolio).toHaveCount(1);
  await expect(portfolio.locator('.reason')).toHaveCount(0);
  await page.getByLabel('챙길 일 자동 표시').uncheck();
  await expect(list).not.toContainText('회신 보내기');
  await page.reload();
  await expect(portfolio).toHaveCount(1);
  await expect(list).not.toContainText('회신 보내기');
  await expect(page.getByLabel('챙길 일 자동 표시')).not.toBeChecked();
});
test('앱을 열 때 마감 지난 일을 묻고 기한 연장과 삭제를 반영한다',async({page})=>{
  const evening=new Date();evening.setHours(18,0,0,0);
  await page.clock.install({time:evening});
  await page.evaluate(()=>{sessionStorage.clear();const d=JSON.parse(localStorage.getItem('skedula-tasks-v3'));d.tasks.push({title:'어제 정산',group:'내 할 일',level:4,due:new Date(Date.now()-864e5).toLocaleDateString('sv-SE'),dueTime:''});localStorage.setItem('skedula-tasks-v3',JSON.stringify(d))});
  await page.reload();
  const dialog=page.getByRole('dialog',{name:'마감이 지난 일'});
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('회신 보내기');
  await expect(dialog).toContainText('어제 정산');
  await dialog.getByRole('button',{name:'회신 보내기 기한 연장'}).click();
  await expect(dialog).not.toContainText('회신 보내기');
  await dialog.getByRole('button',{name:'어제 정산 삭제'}).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button',{name:'할 일',exact:true}).click();
  await expect(page.locator('.row').filter({hasText:'회신 보내기'}).locator('time')).toContainText('내일 마감');
  await expect(page.locator('#tasks')).not.toContainText('어제 정산');
  await page.reload();
  await expect(dialog).toBeHidden();
});

test('나중에를 누르면 새로고침해도 다시 묻지 않고 챙길 일에 마감 지남으로 남는다',async({page})=>{
  const evening=new Date();evening.setHours(18,0,0,0);
  await page.clock.install({time:evening});
  await page.evaluate(()=>sessionStorage.clear());
  await page.reload();
  await page.getByRole('button',{name:'나중에'}).click();
  await page.reload();
  await expect(page.getByRole('dialog',{name:'마감이 지난 일'})).toBeHidden();
  await expect(page.locator('#tasks .row').filter({hasText:'회신 보내기'}).locator('.reason')).toHaveText('마감 지남');
});
