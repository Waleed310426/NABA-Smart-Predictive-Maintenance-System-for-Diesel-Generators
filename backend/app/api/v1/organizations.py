"""API المؤسسات"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.organization import Organization
from app.schemas.organization import OrganizationCreate, OrganizationUpdate, OrganizationResponse
from typing import List

router = APIRouter()


@router.get("/", response_model=List[OrganizationResponse])
async def get_organizations(db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Organization).where(Organization.is_active == True).order_by(desc(Organization.created_at)))
    return result.scalars().all()


@router.post("/", response_model=OrganizationResponse)
async def create_organization(data: OrganizationCreate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    org = Organization(**data.model_dump())
    db.add(org)
    await db.commit()
    await db.refresh(org)
    return org


@router.get("/{org_id}", response_model=OrganizationResponse)
async def get_organization(org_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Organization).where(Organization.org_id == org_id, Organization.is_active == True))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="المؤسسة غير موجودة")
    return org


@router.put("/{org_id}", response_model=OrganizationResponse)
async def update_organization(org_id: str, data: OrganizationUpdate, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Organization).where(Organization.org_id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="المؤسسة غير موجودة")
    
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(org, field, value)
        
    await db.commit()
    await db.refresh(org)
    return org


@router.delete("/{org_id}")
async def delete_organization(org_id: str, db: AsyncSession = Depends(get_db), current_user: dict = Depends(get_current_user)):
    result = await db.execute(select(Organization).where(Organization.org_id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="المؤسسة غير موجودة")
    
    org.is_active = False
    await db.commit()
    return {"message": "تم حذف المؤسسة بنجاح"}
