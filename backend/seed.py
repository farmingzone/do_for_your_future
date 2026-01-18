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
        {"title": "서남대학교 졸업증명서 발급 요청", "desc": "취업 제출용으로 국문 졸업증명서 2부 발급을 원합니다.", "cat": "Certificate", "prio": TicketPriority.MEDIUM, "req": user1},
        {"title": "한중대학교 인사기록물 열람 신청", "desc": "과거 교직원 재직 당시의 인사기록카드 사본이 필요합니다.", "cat": "Records", "prio": TicketPriority.HIGH, "req": user1},
        {"title": "폐교대학 부지 매각 공고 문의", "desc": "최근 공고된 대학 부지 매각 입찰 절차에 대해 궁금합니다.", "cat": "Asset", "prio": TicketPriority.LOW, "req": user2},
        {"title": "성적 오기재 정정 및 학적 확인", "desc": "폐교 전 성적표와 현재 데이터가 상이하여 정정을 요청합니다.", "cat": "Academic", "prio": TicketPriority.URGENT, "req": user2},
    ]
    
    for i, t in enumerate(tickets):
        db_ticket = Ticket(
            title=t["title"],
            description=t["desc"],
            category=t["cat"],
            priority=t["prio"],
            requester_id=t["req"].id,
            status=TicketStatus.NEW,
            sla_deadline=datetime.utcnow() + timedelta(hours=48) # 민원 처리는 기간을 넉넉히
        )
        # 일부 민원은 담당자 배정 및 처리 중 상태로 설정
        if i % 2 == 0:
            db_ticket.agent_id = agent.id
            db_ticket.status = TicketStatus.IN_PROGRESS
            
        # 하나는 해결 완료 상태로 설정
        if i == 3:
            db_ticket.status = TicketStatus.DONE
            db_ticket.resolved_at = datetime.utcnow() - timedelta(hours=5)
            
        db.add(db_ticket)
    
    db.commit()
    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    seed_db()
