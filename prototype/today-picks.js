// 오늘 화면 오른쪽 목록을 '오늘로 고른 일'과 자동으로 보여주는 '챙길 일'로 나눈다.
// 브라우저에서는 전역 함수로, Node 테스트에서는 module.exports로 쓴다.
const AUTO_LEVEL=8; // 마감이 없어도 자동으로 보여줄 최소 중요도(1–10)

// 마감이 지난 미완료 할 일. 앱을 열 때 삭제하거나 기한을 늘릴지 묻는다.
function overdueTasks(tasks,hoursLeft){
  return tasks.filter(t=>!t.done&&!t.inbox&&t.due&&hoursLeft(t)<0)
}

// 자동 표시 이유. 해당하지 않으면 빈 문자열.
function autoReason(t,daysLeft,hoursLeft){
  if(t.done||t.today||t.inbox||t.group==='버킷리스트')return '';
  if(t.due&&hoursLeft&&hoursLeft(t)<0)return '마감 지남';
  if(t.due&&daysLeft(t)===0)return '오늘 '+(t.dueTime?t.dueTime+' ':'')+'마감';
  if(!t.due&&t.level>=AUTO_LEVEL)return '마감 없음 · 중요';
  return ''
}

// picked: 사용자가 오늘로 고른 일, suggested: 아직 고르지 않았지만 챙길 일(auto가 꺼지면 비움)
function todayLists(tasks,daysLeft,auto,hoursLeft){
  const picked=tasks.filter(t=>!t.inbox&&t.today);
  const suggested=auto?tasks.filter(t=>autoReason(t,daysLeft,hoursLeft)):[];
  return {picked,suggested}
}

if(typeof module!=='undefined')module.exports={AUTO_LEVEL,autoReason,todayLists,overdueTasks};
