from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.db.session import SessionLocal, engine
from app.models import Base, User, UserRole, Ticket, TicketStatus, TicketPriority
from app.core.security import get_password_hash

def seed_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Create Users
    users = [
        {"email": "admin@example.com", "role": UserRole.ADMIN, "name": "Admin User"},
        {"email": "agent1@example.com", "role": UserRole.AGENT, "name": "Support Agent 1"},
        {"email": "user1@example.com", "role": UserRole.REQUESTER, "name": "Regular User 1"},
        {"email": "user2@example.com", "role": UserRole.REQUESTER, "name": "Regular User 2"},
    ]
    
    db_users = []
    for u in users:
        db_user = User(
            email=u["email"],
            hashed_password=get_password_hash("password123"),
            full_name=u["name"],
            role=u["role"]
        )
        db.add(db_user)
        db_users.append(db_user)
    
    db.commit()
    
    # Create Tickets
    admin = db_users[0]
    agent = db_users[1]
    user1 = db_users[2]
    user2 = db_users[3]
    
    tickets = [
        {"title": "Cannot login to VPN", "desc": "Receiving timeout error", "cat": "Network", "prio": TicketPriority.HIGH, "req": user1},
        {"title": "Request for new laptop", "desc": "Current laptop is slow", "cat": "Hardware", "prio": TicketPriority.MEDIUM, "req": user1},
        {"title": "Database access needed", "desc": "Need read access to prod", "cat": "Permission", "prio": TicketPriority.URGENT, "req": user2},
        {"title": "Software installation", "desc": "Requesting VS Code installation", "cat": "Software", "prio": TicketPriority.LOW, "req": user2},
    ]
    
    for i, t in enumerate(tickets):
        db_ticket = Ticket(
            title=t["title"],
            description=t["desc"],
            category=t["cat"],
            priority=t["prio"],
            requester_id=t["req"].id,
            status=TicketStatus.NEW,
            sla_deadline=datetime.utcnow() + timedelta(hours=24)
        )
        # Randomly assign some
        if i % 2 == 0:
            db_ticket.agent_id = agent.id
            db_ticket.status = TicketStatus.IN_PROGRESS
            
        # Add one resolved ticket
        if i == 3:
            db_ticket.status = TicketStatus.DONE
            db_ticket.resolved_at = datetime.utcnow() - timedelta(hours=2)
            
        db.add(db_ticket)
    
    db.commit()
    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    seed_db()
