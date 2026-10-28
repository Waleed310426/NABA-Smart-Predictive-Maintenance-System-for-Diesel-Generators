"""API سجل الأعطال"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.failure import Failure
from app.schemas.failure import FailureCreate, FailureUpdate, FailureResponse
from typing import List

router = APIRouter()


@router.get("/", response_model=List[FailureResponse])
async def get_failures(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Failure).order_by(desc(Failure.failure_time)))
    return result.scalars().all()


@router.post("/", response_model=FailureResponse)
async def create_failure(data: FailureCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    failure = Failure(**data.model_dump())
    db.add(failure)
    await db.commit()
    await db.refresh(failure)
    return failure


@router.get("/{failure_id}", response_model=FailureResponse)
async def get_failure(failure_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Failure).where(Failure.failure_id == failure_id))
    failure = result.scalar_one_or_none()
    if not failure:
        raise HTTPException(status_code=404, detail="العطل غير موجود")
    return failure


@router.put("/{failure_id}", response_model=FailureResponse)
async def update_failure(failure_id: str, data: FailureUpdate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Failure).where(Failure.failure_id == failure_id))
    failure = result.scalar_one_or_none()
    if not failure:
        raise HTTPException(status_code=404, detail="العطل غير موجود")
    
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(failure, field, value)
        
    await db.commit()
    await db.refresh(failure)
    return failure


@router.delete("/{failure_id}")
async def delete_failure(failure_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Failure).where(Failure.failure_id == failure_id))
    failure = result.scalar_one_or_none()
    if not failure:
        raise HTTPException(status_code=404, detail="العطل غير موجود")
    
    db.delete(failure)
    await db.commit()
    return {"message": "تم حذف العطل بنجاح"}
