"""版块路由"""
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryResponse, CategoryListResponse
from app.auth import get_required_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/categories", tags=["版块"])


@router.get("", response_model=CategoryListResponse, summary="获取版块列表")
def list_categories(db: Session = Depends(get_db)):
    """获取所有版块"""
    categories = db.query(Category).order_by(Category.sort_order).all()
    items = [CategoryResponse.model_validate(c) for c in categories]
    return CategoryListResponse(items=items)


@router.get("/{category_id}", response_model=CategoryResponse, summary="获取版块详情")
def get_category(category_id: int, db: Session = Depends(get_db)):
    """获取版块详情"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="版块不存在")
    return CategoryResponse.model_validate(category)


@router.post("", response_model=CategoryResponse, summary="创建版块（管理员）")
def create_category(
    data: CategoryCreate,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """创建新版块（仅管理员）"""
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="仅管理员可创建版块")

    existing = db.query(Category).filter(Category.name == data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="版块名称已存在")

    category = Category(
        name=data.name,
        description=data.description,
        icon=data.icon,
        color=data.color,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    logger.info("版块创建: %s", category.name)
    return CategoryResponse.model_validate(category)
