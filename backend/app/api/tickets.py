from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.api import deps
from app.models import Ticket, TicketStatus, User, UserRole, TicketHistory, EventLog, Comment
from app import schemas

router = APIRouter()

VALID_TRANSITIONS = {
    TicketStatus.NEW: [TicketStatus.IN_PROGRESS.value],
    TicketStatus.IN_PROGRESS: [TicketStatus.HOLD.value, TicketStatus.DONE.value],
    TicketStatus.HOLD: [TicketStatus.IN_PROGRESS.value],
    TicketStatus.DONE: []
}

@router.post("/", response_model=schemas.Ticket)
def create_ticket(
    *,
    db: Session = Depends(deps.get_db),
    ticket_in: schemas.TicketCreate,
    current_user: User = Depends(deps.get_current_active_user)
):
    # SLA: default 24 hours
    sla_deadline = datetime.utcnow() + timedelta(hours=24)
    
    db_ticket = Ticket(
        **ticket_in.dict(),
        requester_id=current_user.id,
        status=TicketStatus.NEW,
        sla_deadline=sla_deadline
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    
    # Log event
    event = EventLog(
        event_type="TICKET_CREATED",
        details=f"Ticket {db_ticket.id} created by {current_user.email}"
    )
    db.add(event)
    db.commit()
    
    return db_ticket

@router.get("/", response_model=List[schemas.Ticket])
def list_tickets(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    status: Optional[TicketStatus] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(deps.get_current_active_user)
):
    query = db.query(Ticket)
    
    # If requester, only see their own tickets
    if current_user.role == UserRole.REQUESTER:
        query = query.filter(Ticket.requester_id == current_user.id)
    
    if status:
        query = query.filter(Ticket.status == status)
    if priority:
        query = query.filter(Ticket.priority == priority)
    if category:
        query = query.filter(Ticket.category == category)
    if search:
        query = query.filter(
            or_(
                Ticket.title.ilike(f"%{search}%"),
                Ticket.description.ilike(f"%{search}%")
            )
        )
    
    return query.offset(skip).limit(limit).all()

@router.get("/{ticket_id}", response_model=schemas.Ticket)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if current_user.role == UserRole.REQUESTER and ticket.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    return ticket

@router.patch("/{ticket_id}/status", response_model=schemas.Ticket)
def update_ticket_status(
    ticket_id: int,
    status_in: schemas.TicketStatusUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    old_status = ticket.status
    new_status = status_in.status.value
    
    if new_status not in VALID_TRANSITIONS.get(old_status, []):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid transition from {old_status} to {new_status}. Allowed: {VALID_TRANSITIONS.get(old_status)}"
        )
    
    # State Machine Logic
    ticket.status = new_status
    
    if new_status == TicketStatus.DONE:
        ticket.resolved_at = datetime.utcnow()
    elif old_status == TicketStatus.DONE:
        # If moving out of DONE, reset resolved_at
        ticket.resolved_at = None
        
    # Log history
    history = TicketHistory(
        ticket_id=ticket.id,
        changed_by_id=current_user.id,
        old_status=old_status,
        new_status=new_status
    )
    db.add(history)
    
    # Event Log (Side Effect)
    event = EventLog(
        event_type="STATUS_CHANGED",
        details=f"Ticket {ticket.id} status changed from {old_status} to {new_status} by {current_user.email}"
    )
    db.add(event)
    
    db.commit()
    db.refresh(ticket)
    return ticket

@router.post("/{ticket_id}/assign", response_model=schemas.Ticket)
def assign_ticket(
    ticket_id: int,
    assign_in: schemas.TicketAssign,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    agent = db.query(User).filter(User.id == assign_in.agent_id).first()
    if not agent or agent.role not in [UserRole.AGENT, UserRole.ADMIN]:
        raise HTTPException(status_code=400, detail="Invalid agent ID")
    
    ticket.agent_id = agent.id
    
    event = EventLog(
        event_type="AGENT_ASSIGNED",
        details=f"Ticket {ticket_id} assigned to {agent.email} by {current_user.email}"
    )
    db.add(event)
    db.commit()
    db.refresh(ticket)
    return ticket

@router.post("/{ticket_id}/comments", response_model=schemas.Comment)
def create_comment(
    ticket_id: int,
    comment_in: schemas.CommentCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    if current_user.role == UserRole.REQUESTER and ticket.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    db_comment = Comment(
        ticket_id=ticket_id,
        author_id=current_user.id,
        content=comment_in.content
    )
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    return db_comment
