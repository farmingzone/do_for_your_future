from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api import deps
from app.models import User, UserRole
from app import schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.User])
def list_users(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.check_role([UserRole.ADMIN]))
):
    return db.query(User).all()

@router.patch("/{user_id}/role", response_model=schemas.User)
def update_user_role(
    user_id: int,
    user_in: schemas.UserUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.check_role([UserRole.ADMIN]))
):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_in.role:
        db_user.role = user_in.role
    if user_in.full_name is not None:
        db_user.full_name = user_in.full_name
    if user_in.is_active is not None:
        db_user.is_active = user_in.is_active
        
    db.commit()
    db.refresh(db_user)
    return db_user
