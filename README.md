# skedula
A simple scheduler I made because there was nothing like it.

데스크톱(macOS·Windows)과 모바일(iOS·Android)이 하나의 Supabase DB를 공유하는 일정 앱이다.

## 구조

| 폴더 | 내용 |
| --- | --- |
| `packages/core` | 오늘·챙길 일·마감 지난 일 규칙과 동기화 병합. 화면과 상관없는 순수 함수와 테스트 |
| `apps/app` | Expo(React Native) 앱. 모바일과 웹 화면을 함께 만든다 |
| `apps/desktop` | Tauri 데스크톱 창. `apps/app`의 웹 화면을 그대로 띄운다 |
| `supabase/migrations` | 공유 DB 테이블과 접근 규칙 |
| `prototype`, `qa` | 앞서 만든 브라우저 시안과 그 Playwright 테스트. 화면 설계 참고용 |

## 실행

```sh
npm install
npm test               # 공용 규칙 테스트
npm run web            # 브라우저에서 앱 열기
npm run app            # Expo Go(휴대폰)로 열기, 화면의 QR 코드 스캔
npm run desktop        # 데스크톱 창 (Rust 필요: https://rustup.rs)
npm run desktop:build  # 데스크톱 설치본 만들기
```

Supabase 설정이 없으면 앱은 그 기기에만 저장한다.

## Supabase 연결 (한 번만)

1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만든다.
2. SQL Editor에 `supabase/migrations/20261211000000_tasks.sql` 내용을 붙여 넣고 실행한다.
3. Authentication > Email Templates의 Magic Link 메일 본문에 `{{ .Token }}`을 넣어 6자리 로그인 코드가 메일로 오게 한다.
4. Project Settings > API에서 Project URL과 publishable(anon) key를 복사해, `apps/app/.env.example`을 `apps/app/.env`로 복사한 뒤 채운다. `.env`는 git에 올라가지 않는다.
5. 앱의 ‘계정’에서 이메일로 코드를 받아 로그인하면, 같은 계정으로 로그인한 기기끼리 목록이 바로 맞춰진다.
