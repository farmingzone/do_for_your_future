export enum UserRole {
    REQUESTER = 'requester',
    AGENT = 'agent',
    ADMIN = 'admin',
}

export enum TicketStatus {
    NEW = 'NEW',
    IN_PROGRESS = 'IN_PROGRESS',
    HOLD = 'HOLD',
    DONE = 'DONE',
}

export enum TicketPriority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    URGENT = 'URGENT',
}

export interface User {
    id: number;
    email: string;
    full_name: string;
    role: UserRole;
    is_active: boolean;
}

export interface Ticket {
    id: number;
    title: string;
    description: string;
    category: string;
    priority: TicketPriority;
    status: TicketStatus;
    requester_id: number;
    agent_id?: number;
    created_at: string;
    updated_at: string;
    sla_deadline: string;
    resolved_at?: string;
}

export interface Comment {
    id: number;
    ticket_id: number;
    author_id: number;
    content: string;
    created_at: string;
}
