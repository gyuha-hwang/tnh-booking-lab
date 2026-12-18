/** 화면 문구. 문구만 바꾸는 변경은 위험도 낮음(AI 리뷰)으로 분류한다. */
export const messages = {
  title: '예약 관리',
  cancelButton: '예약 취소',
  cancelGuide: '예약은 진료 3시간 전까지 취소할 수 있습니다.',
  cancelDone: '예약을 취소했습니다. 예약금은 결제 수단으로 환불됩니다.',
  errors: {
    TOO_LATE: '취소 가능 시간이 지났습니다. 병원으로 전화해 주세요.',
    ALREADY_CANCELLED: '이미 취소된 예약입니다.',
    PAST_APPOINTMENT: '이미 지난 예약입니다.',
    NOT_CANCELLABLE_STATUS: '취소할 수 없는 예약입니다.',
    UNKNOWN: '취소하지 못했습니다. 잠시 뒤 다시 시도해 주세요.',
  } as Record<string, string>,
  status: {
    BOOKED: '예약됨',
    CANCELLED: '취소됨',
    COMPLETED: '진료 완료',
    NO_SHOW: '미방문',
  } as Record<string, string>,
};
