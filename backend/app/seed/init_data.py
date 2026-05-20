"""数据库初始化与种子数据"""
import logging
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.category import Category
from app.models.post import Post
from app.models.comment import Comment
from app.auth import hash_password

logger = logging.getLogger(__name__)


def seed_data(db: Session):
    """填充演示数据"""
    # 检查是否已有数据
    if db.query(User).count() > 0:
        logger.info("数据库已有数据，跳过种子数据填充")
        return

    logger.info("开始填充种子数据...")

    # === 创建用户 ===
    admin = User(
        username="admin",
        email="admin@forum.com",
        hashed_password=hash_password("123456"),
        nickname="管理员",
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
        bio="星辰论坛管理员，维护社区秩序。",
        is_admin=True,
        post_count=5,
        comment_count=3,
    )

    users_data = [
        {
            "username": "zhangsan",
            "email": "zhangsan@forum.com",
            "nickname": "张三",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan",
            "bio": "前端开发工程师，热爱React和Vue。",
            "post_count": 4,
            "comment_count": 5,
        },
        {
            "username": "lisi",
            "email": "lisi@forum.com",
            "nickname": "李四",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=lisi",
            "bio": "后端架构师，专注微服务与云原生。",
            "post_count": 3,
            "comment_count": 4,
        },
        {
            "username": "wangwu",
            "email": "wangwu@forum.com",
            "nickname": "王五",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu",
            "bio": "全栈开发者，喜欢探索新技术。",
            "post_count": 3,
            "comment_count": 3,
        },
        {
            "username": "xiaoming",
            "email": "xiaoming@forum.com",
            "nickname": "小明",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoming",
            "bio": "数据科学爱好者，Python忠实粉丝。",
            "post_count": 2,
            "comment_count": 3,
        },
        {
            "username": "xiaohong",
            "email": "xiaohong@forum.com",
            "nickname": "小红",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=xiaohong",
            "bio": "UI/UX设计师，关注用户体验。",
            "post_count": 2,
            "comment_count": 2,
        },
    ]

    db.add(admin)
    user_objs = [admin]
    for u in users_data:
        user = User(
            username=u["username"],
            email=u["email"],
            hashed_password=hash_password("123456"),
            nickname=u["nickname"],
            avatar=u["avatar"],
            bio=u["bio"],
            post_count=u["post_count"],
            comment_count=u["comment_count"],
        )
        db.add(user)
        user_objs.append(user)

    db.flush()

    # === 创建版块 ===
    categories_data = [
        {
            "name": "技术交流",
            "description": "技术讨论、代码分享、架构设计",
            "icon": "CodeOutlined",
            "color": "#1677ff",
            "sort_order": 1,
            "post_count": 5,
        },
        {
            "name": "前端开发",
            "description": "HTML/CSS/JavaScript/React/Vue 前端技术",
            "icon": "LaptopOutlined",
            "color": "#52c41a",
            "sort_order": 2,
            "post_count": 4,
        },
        {
            "name": "后端开发",
            "description": "Python/Java/Go/Node.js 后端技术",
            "icon": "CloudServerOutlined",
            "color": "#722ed1",
            "sort_order": 3,
            "post_count": 3,
        },
        {
            "name": "AI与机器学习",
            "description": "人工智能、深度学习、数据科学",
            "icon": "RobotOutlined",
            "color": "#fa541c",
            "sort_order": 4,
            "post_count": 3,
        },
        {
            "name": "职场经验",
            "description": "职业发展、面试技巧、团队管理",
            "icon": "TeamOutlined",
            "color": "#13c2c2",
            "sort_order": 5,
            "post_count": 2,
        },
        {
            "name": "开源项目",
            "description": "开源项目推荐、贡献指南、协作",
            "icon": "GithubOutlined",
            "color": "#eb2f96",
            "sort_order": 6,
            "post_count": 2,
        },
    ]

    cat_objs = []
    for c in categories_data:
        cat = Category(**c)
        db.add(cat)
        cat_objs.append(cat)

    db.flush()

    # === 创建帖子 ===
    posts_data = [
        {
            "title": "2024年前端框架趋势分析：React vs Vue vs Svelte",
            "content": "随着Web技术的不断演进，前端框架的生态也在持续变化。本文将从性能、开发体验、生态系统三个维度，全面对比分析2024年主流前端框架的发展趋势。\n\n## React 18+ 的新特性\nReact团队在并发渲染方面取得了重要突破，Server Components让服务端渲染变得更加优雅。配合Next.js 14的App Router，React的全栈开发体验有了质的飞跃。\n\n## Vue 3 的成熟与稳定\nVue 3经过两年多的迭代，已经非常成熟。Composition API被广泛接受，Nuxt 3的推出也让Vue在全栈领域有了强有力的竞争力。\n\n## Svelte 的异军突起\nSvelte以其独特的编译时优化理念，在性能方面展现了惊人的优势。SvelteKit也提供了出色的全栈开发框架。",
            "category_idx": 1,
            "author_idx": 1,
            "view_count": 2456,
            "like_count": 89,
            "comment_count": 12,
            "is_featured": True,
            "is_pinned": True,
        },
        {
            "title": "从零搭建微服务架构：Spring Cloud + Docker + K8s 实战",
            "content": "本文记录了我从单体应用迁移到微服务架构的全过程，包括服务拆分策略、容器化部署和Kubernetes编排的实践经验。\n\n## 为什么选择微服务？\n当单体应用的复杂度增长到一定程度后，开发效率和部署灵活性都会受到严重影响。我们的团队在经过仔细评估后，决定采用微服务架构来解决这些痛点。\n\n## 技术选型\n- 服务框架：Spring Cloud\n- 注册中心：Nacos\n- 网关：Spring Cloud Gateway\n- 容器化：Docker + Docker Compose\n- 编排：Kubernetes\n\n## 实施步骤\n1. 领域分析与服务边界划分\n2. 核心服务开发与API设计\n3. 容器化与CI/CD流水线搭建\n4. Kubernetes集群部署与监控",
            "category_idx": 2,
            "author_idx": 2,
            "view_count": 1893,
            "like_count": 67,
            "comment_count": 8,
            "is_featured": True,
        },
        {
            "title": "CSS Grid布局终极指南：从入门到精通",
            "content": "CSS Grid是现代Web布局的基石。本文通过大量实例，系统性地介绍Grid布局的核心概念和高级技巧。\n\n## 基础概念\nGrid容器和Grid项的基本属性设置，包括grid-template-columns、grid-template-rows、gap等核心属性。\n\n## 进阶技巧\n- 命名网格线与区域\n- auto-fill vs auto-fit\n- minmax()函数的妙用\n- subgrid的使用场景\n\n## 实战案例\n通过5个实际项目案例，展示Grid布局在不同场景下的应用。",
            "category_idx": 1,
            "author_idx": 1,
            "view_count": 1567,
            "like_count": 52,
            "comment_count": 6,
        },
        {
            "title": "GPT-4o技术深度解析：多模态AI的新纪元",
            "content": "OpenAI发布的GPT-4o标志着AI进入了真正的多模态时代。本文将深入分析其技术架构、能力边界和应用前景。\n\n## 多模态融合架构\nGPT-4o采用了统一的端到端架构处理文本、图像和音频输入，相比之前的分离式方案效率大幅提升。\n\n## 性能表现\n在多个基准测试中，GPT-4o都展现了SOTA级别的表现，尤其在推理速度方面有了质的飞跃。\n\n## 应用场景\n- 实时语音对话\n- 视觉理解与分析\n- 多语言翻译\n- 代码生成与调试",
            "category_idx": 3,
            "author_idx": 4,
            "view_count": 3241,
            "like_count": 128,
            "comment_count": 15,
            "is_featured": True,
            "is_pinned": True,
        },
        {
            "title": "Python异步编程全面指南：asyncio深度剖析",
            "content": "异步编程是现代Python开发中不可或缺的技能。本文将从底层原理到最佳实践，全面解析asyncio的工作机制。\n\n## 事件循环机制\n理解事件循环是掌握异步编程的关键。我们将深入探讨事件循环的实现原理和运行模型。\n\n## 协程与任务\n- async/await语法糖的本质\n- Task与Future的区别\n- 并发执行：gather vs wait\n\n## 实战模式\n通过Web爬虫、API服务器和数据管道三个案例，展示asyncio在不同场景的应用。",
            "category_idx": 2,
            "author_idx": 2,
            "view_count": 1234,
            "like_count": 45,
            "comment_count": 7,
        },
        {
            "title": "TypeScript 5.4新特性速览：类型系统再进化",
            "content": "TypeScript 5.4带来了多项令人兴奋的新特性。本文将逐一介绍这些新功能，并通过代码示例展示其实际应用。\n\n## NoInfer工具类型\n防止TypeScript在不期望的位置进行类型推断，提升代码的类型安全性。\n\n## 闭包中收缩类型的保持\n解决了长期以来闭包中类型收缩丢失的问题。\n\n## Object.groupBy和Map.groupBy类型\n为新的分组API提供了完善的类型支持。",
            "category_idx": 1,
            "author_idx": 3,
            "view_count": 987,
            "like_count": 38,
            "comment_count": 5,
        },
        {
            "title": "面试必备：系统设计面试的10个核心模式",
            "content": "系统设计面试是高级工程师面试中最重要的环节。本文总结了10个最常见的设计模式和解题思路。\n\n## 1. 负载均衡\n## 2. 缓存策略\n## 3. 数据库分片\n## 4. 消息队列\n## 5. 微服务拆分\n## 6. CDN架构\n## 7. 搜索引擎设计\n## 8. 限流与降级\n## 9. 数据一致性\n## 10. 监控与报警\n\n每个模式都配有实际案例分析和面试中的回答技巧。",
            "category_idx": 4,
            "author_idx": 2,
            "view_count": 4567,
            "like_count": 234,
            "comment_count": 28,
            "is_featured": True,
        },
        {
            "title": "RAG实战：基于LangChain构建企业级知识库系统",
            "content": "RAG（检索增强生成）是当前最实用的AI应用模式之一。本文分享基于LangChain构建企业级知识库系统的完整方案。\n\n## 架构设计\n- 文档解析层：支持PDF/Word/HTML多格式\n- 向量化存储：使用Milvus进行高效检索\n- 生成层：集成GPT-4和Claude\n- 缓存层：Redis缓存高频问答\n\n## 关键技术\n- Embedding模型选择与微调\n- 分块策略优化\n- Prompt工程最佳实践\n- 效果评估与迭代",
            "category_idx": 3,
            "author_idx": 4,
            "view_count": 2890,
            "like_count": 156,
            "comment_count": 19,
        },
        {
            "title": "推荐5个值得关注的开源项目（2024年第一季度）",
            "content": "每季度精选最有价值的开源项目，帮助大家keep up最新技术趋势。\n\n## 1. Bun 1.0\n超快的JavaScript运行时，号称比Node.js快3倍。\n\n## 2. Tauri 2.0\nRust编写的轻量级桌面应用框架，替代Electron的最佳选择。\n\n## 3. Ollama\n本地运行大型语言模型的最简单方式。\n\n## 4. Turborepo\n高性能的JavaScript/TypeScript Monorepo构建系统。\n\n## 5. DuckDB\n嵌入式分析型数据库，OLAP领域的SQLite。\n\n每个项目都附带了快速上手指南和使用建议。",
            "category_idx": 5,
            "author_idx": 3,
            "view_count": 1678,
            "like_count": 72,
            "comment_count": 11,
        },
        {
            "title": "远程办公三年的经验之谈：效率与生活的平衡",
            "content": "作为一名远程工作三年的全栈开发者，我想分享一些关于远程办公的心得体会。\n\n## 提升效率的工具链\n- 时间管理：Notion + Todoist\n- 沟通协作：Slack + Loom\n- 代码协作：GitHub + VS Code Live Share\n\n## 自律与边界\n远程办公最大的挑战不是效率低下，而是过度工作。设定明确的工作时间边界至关重要。\n\n## 社交需求\n刻意安排线下社交活动，避免远程办公带来的孤独感。每周至少一次面对面的交流。",
            "category_idx": 4,
            "author_idx": 5,
            "view_count": 2345,
            "like_count": 98,
            "comment_count": 14,
        },
        {
            "title": "Rust入门系列（一）：告别GC，拥抱所有权系统",
            "content": "Rust的所有权系统是它最独特、也最具挑战性的特性。本文将通过直观的例子帮助你理解这一核心概念。\n\n## 什么是所有权？\n每个值都有一个变量叫做它的所有者，同一时刻只能有一个所有者。\n\n## 借用与生命周期\n- 不可变借用 vs 可变借用\n- 借用规则的本质\n- 生命周期标注的含义\n\n## 实战练习\n通过5个递进式的编程练习，巩固所有权相关的核心知识。",
            "category_idx": 0,
            "author_idx": 3,
            "view_count": 1456,
            "like_count": 56,
            "comment_count": 9,
        },
        {
            "title": "前端性能优化实战：Core Web Vitals全面提升方案",
            "content": "Google的Core Web Vitals是衡量网页体验的重要指标。本文总结了一套完整的优化方案。\n\n## LCP优化\n- 关键资源预加载\n- 图片懒加载与格式优化\n- 服务端渲染优化\n\n## FID/INP优化\n- 长任务拆分\n- Web Worker的使用\n- 交互响应优化\n\n## CLS优化\n- 图片尺寸占位\n- 字体加载策略\n- 动画性能优化",
            "category_idx": 1,
            "author_idx": 1,
            "view_count": 1123,
            "like_count": 41,
            "comment_count": 5,
        },
        {
            "title": "设计系统构建实录：从0到1打造企业级组件库",
            "content": "分享我们团队构建设计系统的完整历程，从调研到落地的每一步细节。\n\n## 设计Token体系\n- 颜色系统：基于HSL的语义化色彩\n- 排版系统：字体大小、行高、间距规范\n- 间距系统：4px为基础单位的间距体系\n\n## 通信的组件库\n使用Storybook进行组件文档化，确保设计与开发的一致性。\n\n## 质量保证\n- 视觉回归测试\n- 无障碍测试\n- 性能基线监控",
            "category_idx": 5,
            "author_idx": 5,
            "view_count": 890,
            "like_count": 35,
            "comment_count": 4,
        },
        {
            "title": "深入理解Docker网络模型：Bridge、Host、Overlay",
            "content": "Docker的网络模型是容器编排的基础。本文深入解析三种核心网络驱动的工作原理。\n\n## Bridge网络\n默认的Docker网络模式，适合单机容器通信。\n\n## Host网络\n容器直接使用宿主机网络，适合对网络性能有极致要求的场景。\n\n## Overlay网络\n跨主机容器通信的解决方案，Docker Swarm和Kubernetes的基础。\n\n## 实验环节\n通过tcpdump抓包分析，实际观察三种网络模式下的数据包流转路径。",
            "category_idx": 2,
            "author_idx": 2,
            "view_count": 1345,
            "like_count": 48,
            "comment_count": 6,
        },
        {
            "title": "用Stable Diffusion打造AI设计工作流",
            "content": "将AI图像生成技术融入日常设计工作流程的实践分享。\n\n## 工具搭建\n- ComfyUI安装配置\n- 常用模型推荐\n- ControlNet精准控制\n\n## 工作流模板\n- Logo概念设计\n- UI配色方案生成\n- 产品图片生成\n- Banner和海报设计\n\n## 效率对比\n实际项目中使用AI辅助设计的效率提升数据分析。",
            "category_idx": 3,
            "author_idx": 5,
            "view_count": 2100,
            "like_count": 87,
            "comment_count": 11,
        },
    ]

    post_objs = []
    for p in posts_data:
        post = Post(
            title=p["title"],
            content=p["content"],
            summary=p["content"][:200],
            category_id=cat_objs[p["category_idx"]].id,
            author_id=user_objs[p["author_idx"]].id,
            view_count=p["view_count"],
            like_count=p["like_count"],
            comment_count=p["comment_count"],
            is_pinned=p.get("is_pinned", False),
            is_featured=p.get("is_featured", False),
        )
        db.add(post)
        post_objs.append(post)

    db.flush()

    # === 创建评论 ===
    comments_data = [
        {"content": "非常棒的对比分析！我个人更看好Vue 3的发展前景，Composition API确实很好用。", "post_idx": 0, "author_idx": 2, "like_count": 12},
        {"content": "同意，Vue 3的学习曲线更平缓，生态也越来越完善。", "post_idx": 0, "author_idx": 3, "like_count": 8},
        {"content": "Svelte的编译时优化思路真的很有创新性，期待它的进一步发展。", "post_idx": 0, "author_idx": 4, "like_count": 5},
        {"content": "微服务架构固然好，但对团队的技术积累要求也比较高，请问中小团队如何平衡？", "post_idx": 1, "author_idx": 3, "like_count": 15},
        {"content": "建议可以从模块化单体开始，逐步演进到微服务，不必一步到位。", "post_idx": 1, "author_idx": 0, "like_count": 20},
        {"content": "GPT-4o的速度确实太快了，体验非常接近自然对话。", "post_idx": 3, "author_idx": 1, "like_count": 18},
        {"content": "关于多模态的融合架构讲解得很清晰，收藏了！", "post_idx": 3, "author_idx": 2, "like_count": 9},
        {"content": "这10个系统设计模式总结得非常精辟！强烈推荐收藏。", "post_idx": 6, "author_idx": 4, "like_count": 25},
        {"content": "面试中的回答技巧部分特别实用，感谢分享。", "post_idx": 6, "author_idx": 5, "like_count": 16},
        {"content": "RAG方案讲解得很详细，分块策略那部分给了我很大启发。", "post_idx": 7, "author_idx": 1, "like_count": 11},
        {"content": "远程办公确实需要自律，我觉得最重要的是设定好工作和休息的边界。", "post_idx": 9, "author_idx": 3, "like_count": 7},
        {"content": "Rust的所有权系统确实难理解，但一旦掌握就会爱上它。", "post_idx": 10, "author_idx": 4, "like_count": 10},
        {"content": "Ollama确实很好用，在本地跑LLM的体验非常流畅。", "post_idx": 8, "author_idx": 0, "like_count": 14},
    ]

    for c in comments_data:
        comment = Comment(
            content=c["content"],
            post_id=post_objs[c["post_idx"]].id,
            author_id=user_objs[c["author_idx"]].id,
            like_count=c["like_count"],
        )
        db.add(comment)

    db.commit()
    logger.info("种子数据填充完成：%d 用户, %d 版块, %d 帖子, %d 评论",
                len(user_objs), len(cat_objs), len(post_objs), len(comments_data))
