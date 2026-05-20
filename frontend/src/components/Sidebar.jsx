/**
 * 侧边栏组件
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from 'antd';
import {
    CodeOutlined,
    LaptopOutlined,
    CloudServerOutlined,
    RobotOutlined,
    TeamOutlined,
    GithubOutlined,
    EyeOutlined,
    FireOutlined,
    BarChartOutlined,
    AppstoreOutlined,
} from '@ant-design/icons';
import { categoryAPI, postAPI, systemAPI } from '../services/api';

const iconMap = {
    CodeOutlined: <CodeOutlined />,
    LaptopOutlined: <LaptopOutlined />,
    CloudServerOutlined: <CloudServerOutlined />,
    RobotOutlined: <RobotOutlined />,
    TeamOutlined: <TeamOutlined />,
    GithubOutlined: <GithubOutlined />,
};

function Sidebar({ activeCategoryId, onCategoryChange }) {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [hotPosts, setHotPosts] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [catRes, hotRes, statsRes] = await Promise.all([
                    categoryAPI.list(),
                    postAPI.hot(8),
                    systemAPI.stats(),
                ]);
                setCategories(catRes.items);
                setHotPosts(hotRes.items);
                setStats(statsRes);
            } catch (err) {
                // 已在拦截器处理
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <aside className="content-sidebar">
                <div className="card sidebar-card">
                    <div className="card-body">
                        <Skeleton active paragraph={{ rows: 6 }} />
                    </div>
                </div>
            </aside>
        );
    }

    return (
        <aside className="content-sidebar">
            {/* 论坛统计 */}
            {stats && (
                <div className="card sidebar-card">
                    <div className="card-header">
                        <h3><BarChartOutlined /> 论坛数据</h3>
                    </div>
                    <div className="card-body">
                        <div className="stats-grid">
                            <div className="stat-item">
                                <div className="stat-value">{stats.user_count}</div>
                                <div className="stat-label">注册用户</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{stats.post_count}</div>
                                <div className="stat-label">帖子总数</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{stats.comment_count}</div>
                                <div className="stat-label">评论总数</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-value">{stats.category_count}</div>
                                <div className="stat-label">论坛版块</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 版块分类 */}
            <div className="card sidebar-card">
                <div className="card-header">
                    <h3><AppstoreOutlined /> 版块导航</h3>
                </div>
                <div className="card-body" style={{ padding: '8px 12px' }}>
                    <ul className="category-list">
                        <li
                            className={`category-item ${!activeCategoryId ? 'active' : ''}`}
                            onClick={() => onCategoryChange?.(null)}
                        >
                            <div className="category-info">
                                <div
                                    className="category-icon"
                                    style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}
                                >
                                    <AppstoreOutlined />
                                </div>
                                <span className="category-name">全部版块</span>
                            </div>
                        </li>
                        {categories.map((cat) => (
                            <li
                                key={cat.id}
                                className={`category-item ${activeCategoryId === cat.id ? 'active' : ''}`}
                                onClick={() => onCategoryChange?.(cat.id)}
                                id={`category-${cat.id}`}
                            >
                                <div className="category-info">
                                    <div
                                        className="category-icon"
                                        style={{ background: cat.color || '#667eea' }}
                                    >
                                        {iconMap[cat.icon] || <CodeOutlined />}
                                    </div>
                                    <span className="category-name">{cat.name}</span>
                                </div>
                                <span className="category-count">{cat.post_count}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* 热门帖子 */}
            <div className="card sidebar-card">
                <div className="card-header">
                    <h3><FireOutlined /> 热门推荐</h3>
                </div>
                <div className="card-body">
                    {hotPosts.map((post, index) => (
                        <div
                            key={post.id}
                            className="hot-post-item"
                            onClick={() => navigate(`/post/${post.id}`)}
                            id={`hot-post-${post.id}`}
                        >
                            <span
                                className={`hot-post-rank ${index === 0 ? 'top-1' : index === 1 ? 'top-2' : index === 2 ? 'top-3' : ''
                                    }`}
                            >
                                {index + 1}
                            </span>
                            <div>
                                <div className="hot-post-title">{post.title}</div>
                                <div className="hot-post-views">
                                    <EyeOutlined /> {post.view_count}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
