# tnh-booking-lab 팀 지침

병·의원 예약 서비스 교육용 저장소다. 가상 데이터만 사용한다. 실제 환자 정보와 자격증명은 프롬프트, 코드, 테스트, 게시판에 넣지 않는다.

## 명령

- 환경 점검은 `npm run check-env`.
- API 단위·계약 테스트는 `npm test`.
- CI와 같은 UTC 시간대에서 API를 검증하려면 `npm run test:utc -w api`.
- 화면 회귀 테스트는 `npm run test:e2e`.
- 변이 테스트는 `npm run test:mutation`. 결과는 `api/reports/mutation/index.html`에서 확인한다.
- 변경 위험 등급은 `node scripts/risk-tier.mjs main`으로 확인한다.

## 건드리지 않는 곳

- `api/src/billing/**`의 환불 계산과 `api/src/prescriptions/**`의 투약량 계산은 이슈에 명시되고 사람이 승인한 경우에만 수정한다.
- `.github/**`, `.claude/hooks/**`, `scripts/risk-tier.mjs`의 검증·승인 규칙도 같은 조건으로 수정한다.
- 이번 이슈 범위의 파일과 PRD·수용 기준을 먼저 확인한다. 기준이 겹치거나 빠진 동작은 기획 질문으로 남긴다.

## 완료 판정

- 변경 범위에 맞는 테스트를 실행한다. 예약 시간 정책 변경은 UTC 검증을, 화면 동작 변경은 E2E를 포함한다.
- 실행한 명령과 각 출력의 마지막 줄을 근거로 보고한다. 확인하지 못한 항목과 실패가 있으면 함께 적는다.
- 이슈의 AC로 검증하는 테스트는 이름에 `[AC-n]`을 붙인다. 커밋 전 `git diff`와 `git status --short`로 범위를 확인한다.

## 저장소 구조

구조와 실행 방법은 @README.md 를 본다.
