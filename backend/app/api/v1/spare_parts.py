"""API قطع الغيار"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.spare_part import SparePart
from app.schemas.spare_part import SparePartCreate, SparePartUpdate, SparePartResponse
from typing import List

router = APIRouter()


@router.get("/", response_model=List[SparePartResponse])
async def get_spare_parts(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(SparePart).where(SparePart.is_active == True).order_by(desc(SparePart.created_at)))
    return result.scalars().all()


@router.post("/", response_model=SparePartResponse)
async def create_spare_part(data: SparePartCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    part = SparePart(**data.model_dump())
    db.add(part)
    await db.commit()
    await db.refresh(part)
    return part


@router.get("/{part_id}", response_model=SparePartResponse)
async def get_spare_part(part_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(SparePart).where(SparePart.part_id == part_id, SparePart.is_active == True))
    part = result.scalar_one_or_none()
    if not part:
        raise HTTPException(status_code=404, detail="قطعة الغيار غير موجودة")
    return part


@router.put("/{part_id}", response_model=SparePartResponse)
async def update_spare_part(part_id: str, data: SparePartUpdate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(SparePart).where(SparePart.part_id == part_id))
    part = result.scalar_one_or_none()
    if not part:
        raise HTTPException(status_code=404, detail="قطعة الغيار غير موجودة")
    
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(part, field, value)
        
    await db.commit()
    await db.refresh(part)
    return part


@router.delete("/{part_id}")
async def delete_spare_part(part_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(SparePart).where(SparePart.part_id == part_id))
    part = result.scalar_one_or_none()
    if not part:
        raise HTTPException(status_code=404, detail="قطعة الغيار غير موجودة")
    
    part.is_active = False
    await db.commit()
    return {"message": "تم حذف قطعة الغيار بنجاح"}
