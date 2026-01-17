from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr
from app.models import UserRole, TicketStatus, TicketPriority

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.REQUESTER

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    role: Optional[UserRole] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = None

class User(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Comment Schemas
class CommentBase(BaseModel):
    content: str

class CommentCreate(CommentBase):
    pass

class Comment(CommentBase):
    id: int
    ticket_id: int
    author_id: int
    created_at: datetime
    author: User

    class Config:
        from_attributes = True

# Ticket History Schemas
class TicketHistory(BaseModel):
    id: int
    old_status: Optional[str]
    new_status: str
    changed_by_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# Ticket Schemas
class TicketBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    priority: TicketPriority = TicketPriority.MEDIUM

class TicketCreate(TicketBase):
    pass

class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[TicketPriority] = None

class TicketStatusUpdate(BaseModel):
    status: TicketStatus

class TicketAssign(BaseModel):
    agent_id: int

class Ticket(TicketBase):
    id: int
    status: TicketStatus
    requester_id: int
    agent_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    sla_deadline: Optional[datetime]
    resolved_at: Optional[datetime]
    history: List[TicketHistory] = []
    comments: List[Comment] = []

    class Config:
        from_attributes = True

# Metric Schemas
class DashboardSummary(BaseModel):
    total_tickets: int
    open_tickets: int
    resolved_tickets: int
    sla_breach_rate: float
    avg_resolution_time_hours: float

class StatusCount(BaseModel):
    status: str
    count: int

class CategoryCount(BaseModel):
    category: str
    count: int

class TimeSeriesData(BaseModel):
    date: str
    resolved_count: int
    created_count: int
