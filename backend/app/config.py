"""应用配置模块"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """应用配置"""

    # 数据库
    DB_HOST: str = "db"
    DB_PORT: int = 3306
    DB_USER: str = "forum_user"
    DB_PASSWORD: str = "forum_password_2024"
    DB_NAME: str = "forum_db"

    # JWT
    SECRET_KEY: str = "forum-secret-key-2024-very-secure-random-string"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24小时

    # 应用
    APP_NAME: str = "星辰论坛"
    APP_VERSION: str = "1.0.0"

    @property
    def database_url(self) -> str:
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
            f"?charset=utf8mb4"
        )

    class Config:
        env_file = ".env"


settings = Settings()
