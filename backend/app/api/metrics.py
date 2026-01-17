from datetime import datetime, timedelta
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.api import deps
from app.models import Ticket, TicketStatus, UserRole
from app import schemas

router = APIRouter()

@router.get("/summary", response_model=schemas.DashboardSummary)
def get_metrics_summary(
    db: Session = Depends(deps.get_db),
    current_user: UserRole = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    total = db.query(Ticket).count()
    open_tickets = db.query(Ticket).filter(Ticket.status != TicketStatus.DONE).count()
    resolved = db.query(Ticket).filter(Ticket.status == TicketStatus.DONE).all()
    
    resolved_count = len(resolved)
    
    # SLA Breach Rate
    now = datetime.utcnow()
    sla_breaches = db.query(Ticket).filter(
        Ticket.status != TicketStatus.DONE,
        Ticket.sla_deadline < now
    ).count()
    
    # Also count historical breaches (resolved after deadline)
    sla_breaches += db.query(Ticket).filter(
        Ticket.status == TicketStatus.DONE,
        Ticket.resolved_at > Ticket.sla_deadline
    ).count()
    
    sla_breach_rate = (sla_breaches / total * 100) if total > 0 else 0
    
    # Lead Time calculation
    total_lead_time_hours = 0
    for t in resolved:
        if t.resolved_at and t.created_at:
            diff = t.resolved_at - t.created_at
            total_lead_time_hours += diff.total_seconds() / 3600
            
    avg_resolution_time = (total_lead_time_hours / resolved_count) if resolved_count > 0 else 0
    
    return {
        "total_tickets": total,
        "open_tickets": open_tickets,
        "resolved_tickets": resolved_count,
        "sla_breach_rate": round(sla_breach_rate, 2),
        "avg_resolution_time_hours": round(avg_resolution_time, 2)
    }

@router.get("/by-status", response_model=List[schemas.StatusCount])
def get_count_by_status(
    db: Session = Depends(deps.get_db),
    current_user: UserRole = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    counts = db.query(Ticket.status, func.count(Ticket.id)).group_by(Ticket.status).all()
    return [{"status": s, "count": c} for s, c in counts]

@router.get("/by-category", response_model=List[schemas.CategoryCount])
def get_count_by_category(
    db: Session = Depends(deps.get_db),
    current_user: UserRole = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    counts = db.query(Ticket.category, func.count(Ticket.id)).group_by(Ticket.category).all()
    return [{"category": cat, "count": c} for cat, c in counts]

@router.get("/timeseries", response_model=List[schemas.TimeSeriesData])
def get_timeseries(
    db: Session = Depends(deps.get_db),
    current_user: UserRole = Depends(deps.check_role([UserRole.AGENT, UserRole.ADMIN]))
):
    # Last 7 days
    results = []
    for i in range(6, -1, -1):
        date = (datetime.utcnow() - timedelta(days=i)).date()
        date_str = date.strftime("%Y-%m-%d")
        
        created = db.query(Ticket).filter(func.date(Ticket.created_at) == date).count()
        resolved = db.query(Ticket).filter(func.date(Ticket.resolved_at) == date).count()
        
        results.append({
            "date": date_str,
            "created_count": created,
            "resolved_count": resolved
        })
    return results
