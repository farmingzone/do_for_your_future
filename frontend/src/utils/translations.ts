import { TicketStatus, TicketPriority } from '../types';

/**
 * 티켓 상태를 한국어로 번역합니다.
 */
export const translateStatus = (status: string): string => {
    switch (status) {
        case TicketStatus.NEW: return '신규';
        case TicketStatus.IN_PROGRESS: return '처리 중';
        case TicketStatus.HOLD: return '보류';
        case TicketStatus.DONE: return '해결 완료';
        default: return status;
    }
};

/**
 * 티켓 우선순위를 한국어로 번역합니다.
 */
export const translatePriority = (priority: string): string => {
    switch (priority) {
        case TicketPriority.LOW: return '낮음';
        case TicketPriority.MEDIUM: return '보통';
        case TicketPriority.HIGH: return '높음';
        case TicketPriority.URGENT: return '긴급';
        default: return priority;
    }
};

/**
 * 티켓 카테고리를 한국어로 번역합니다.
 */
export const translateCategory = (category: string): string => {
    switch (category) {
        case 'Academic': return '학사지원';
        case 'Certificate': return '증명발급';
        case 'Records': return '기록물열람';
        case 'Asset': return '자산매각';
        case 'Other': return '기타문의';
        default: return category;
    }
};
