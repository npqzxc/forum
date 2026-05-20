"""FastAPI 主应用入口"""
import logging
import sys
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.models.user import User
from app.models.category import Category
from app.models.post import Post
from app.models.comment import Comment
from app.models.like import Like
from app.seed.init_data import seed_data

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)


def wait_for_db(max_retries: int = 30, delay: int = 2):
    """等待数据库就绪"""
    for attempt in range(max_retries):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
                logger.info("数据库连接成功")
                return
        except Exception as e:
            logger.warning("等待数据库就绪...(%d/%d): %s", attempt + 1, max_retries, str(e))
            time.sleep(delay)
    raise RuntimeError("数据库连接超时")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    logger.info("🚀 %s v%s 正在启动...", settings.APP_NAME, settings.APP_VERSION)

    # 等待数据库
    wait_for_db()

    # 创建数据表
    Base.metadata.create_all(bind=engine)
    logger.info("数据表创建/检查完成")

    # 填充种子数据
    db = SessionLocal()
    try:
        seed_data(db)
    except Exception as e:
        logger.error("种子数据填充失败: %s", str(e))
        db.rollback()
    finally:
        db.close()

    logger.info("✅ %s 启动完成", settings.APP_NAME)
    yield
    logger.info("🛑 %s 正在关闭...", settings.APP_NAME)


# 创建应用
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="星辰论坛 - 开发者技术交流社区",
    lifespan=lifespan,
)

# CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
from app.routers import auth, posts, comments, categories

app.include_router(auth.router)
app.include_router(posts.router)
app.include_router(comments.router)
app.include_router(categories.router)


@app.get("/api/health", tags=["系统"])
def health_check():
    """健康检查"""
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


@app.get("/api/stats", tags=["系统"])
def get_stats():
    """获取论坛统计数据"""
    db = SessionLocal()
    try:
        user_count = db.query(User).filter(User.is_active.is_(True)).count()
        post_count = db.query(Post).filter(Post.is_deleted.is_(False)).count()
        comment_count = db.query(Comment).filter(Comment.is_deleted.is_(False)).count()
        category_count = db.query(Category).count()
        return {
            "user_count": user_count,
            "post_count": post_count,
            "comment_count": comment_count,
            "category_count": category_count,
        }
    finally:
        db.close()
