# skedula
A simple scheduler I made because there was nothing like it.

## 지금 상태

- 처음 만든 Python 앱(`main.py`, `db.py`, `objects.py`)은 더 쓰지 않는다. 목표는 하나의 DB를 공유하는 데스크톱 앱과 모바일 앱이다.
- 지금은 macOS의 ‘오늘’ 화면을 브라우저 시안으로 다듬고 있다. `prototype/today.html`을 브라우저에서 열면 바로 쓸 수 있고, 데이터는 브라우저 localStorage에 저장된다.
- 방향과 진행 상황: [제품 구상](docs/product-concept.md), [제작 계획](docs/development-plan.md)

## 확인 방법

```sh
cd qa
npm run test:unit        # 브라우저 없이 '챙길 일'과 마감 지난 일 규칙 확인
npm ci && npm test       # 로컬 Chrome에서 Playwright 전체 흐름 확인
```
