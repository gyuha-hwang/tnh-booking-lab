# PRD-07 예약 취소 조각 계약

| 작업 단위 | 이슈 | 수정 범위 |
| --- | --- | --- |
| API | ISSUE-101 | `api/src/reservations/**` |
| 화면 | ISSUE-102 | `web/src/api.ts`, `web/src/components/**` |
| 문구 | ISSUE-103 | `web/src/copy/**` |

- `GET /api/reservations`의 각 예약에 `cancellable: boolean`을 추가한다. 값은 같은 서버 시각에 취소 요청을 허용할지와 일치한다.
- 화면은 `cancellable`로 버튼을 표시한다. 3시간 기준과 시각 계산은 서버에 둔다.
- 취소를 거절하면 HTTP 409와 오류 코드를 돌려준다. `COMPLETED`와 `NO_SHOW`의 상태 오류는 `NOT_CANCELLABLE_STATUS`다. 문구 조각은 이 코드의 안내를 담당한다.
- 이번 실습에서 상태와 시간이 동시에 거절 사유가 되면 상태를 먼저 응답한다. 기존 `CANCELLED` 처리 순서를 기준으로 정한 실습 가정이며, 운영 정책은 기획 확인이 필요하다.
- 검증에는 1-3 테스트를 사용한다. 각 작업 단위는 테스트, 청구, 처방 파일을 수정하지 않는다.
