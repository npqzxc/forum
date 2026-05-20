/**
 * 首页 - 论坛主页
 */
import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pagination, Skeleton, Input, Empty } from 'antd';
import { SearchOutlined, FileTextOutlined } from '@ant-design/icons';
import { postAPI } from '../services/api';
import PostCard from '../components/PostCard';
import Sidebar from '../components/Sidebar';

const { Search } = Input;

function HomePage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [posts, setPosts] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [sortType, setSortType] = useState(searchParams.get('sort') || 'latest');
    const [categoryId, setCategoryId] = useState(null);
    const [searchText, setSearchText] = useState('');

    // 监听 URL searchParams 变化，同步 sortType
    useEffect(() => {
        const urlSort = searchParams.get('sort');
        if (urlSort && urlSort !== sortType) {
            setSortType(urlSort);
            setPage(1);
        } else if (!urlSort && sortType !== 'latest') {
            setSortType('latest');
            setPage(1);
        }
    }, [searchParams]);

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                page_size: 15,
                sort: sortType,
            };
            if (categoryId) params.category_id = categoryId;
            if (searchText) params.search = searchText;

            const result = await postAPI.list(params);
            setPosts(result.items);
            setTotal(result.total);
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setLoading(false);
        }
    }, [page, sortType, categoryId, searchText]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const handleSortChange = (sort) => {
        setSortType(sort);
        setPage(1);
    };

    const handleCategoryChange = (catId) => {
        setCategoryId(catId);
        setPage(1);
    };

    const handleSearch = (value) => {
        setSearchText(value);
        setPage(1);
    };

    const handlePageChange = (p) => {
        setPage(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const tabs = [
        { key: 'latest', label: '最新发布' },
        { key: 'hot', label: '最热讨论' },
        { key: 'featured', label: '精华帖子' },
    ];

    return (
        <>
            {/* Hero Banner */}
            <div className="hero-banner">
                <div className="hero-content">
                    <h1 className="hero-title">✨ 欢迎来到星辰论坛</h1>
                    <p className="hero-subtitle">
                        开发者技术交流社区，汇聚前端、后端、AI、开源项目等热门话题，分享知识，共同成长。
                    </p>
                    <div style={{ marginTop: 20, maxWidth: 400 }}>
                        <Search
                            placeholder="搜索帖子标题..."
                            allowClear
                            enterButton={<><SearchOutlined /> 搜索</>}
                            size="large"
                            onSearch={handleSearch}
                            style={{
                                '--ant-input-bg': 'rgba(255,255,255,0.2)',
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className="content-layout">
                <div className="content-main">
                    {/* 排序Tab */}
                    <div className="tab-nav" id="sort-tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                className={`tab-item ${sortType === tab.key ? 'active' : ''}`}
                                onClick={() => handleSortChange(tab.key)}
                                id={`tab-${tab.key}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* 帖子列表 */}
                    <div className="post-list" id="post-list">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="skeleton-card">
                                    <Skeleton active avatar={{ size: 28 }} paragraph={{ rows: 2 }} />
                                </div>
                            ))
                        ) : posts.length > 0 ? (
                            posts.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))
                        ) : (
                            <div className="card" style={{ padding: 48 }}>
                                <Empty
                                    image={<FileTextOutlined style={{ fontSize: 64, color: '#d9d9d9' }} />}
                                    description={
                                        searchText
                                            ? `未找到包含"${searchText}"的帖子`
                                            : '暂无帖子'
                                    }
                                />
                            </div>
                        )}
                    </div>

                    {/* 分页 */}
                    {total > 15 && (
                        <div style={{ textAlign: 'center', marginTop: 24 }}>
                            <Pagination
                                current={page}
                                total={total}
                                pageSize={15}
                                onChange={handlePageChange}
                                showSizeChanger={false}
                                showQuickJumper
                                showTotal={(t) => `共 ${t} 条帖子`}
                            />
                        </div>
                    )}
                </div>

                {/* 侧边栏 */}
                <Sidebar
                    activeCategoryId={categoryId}
                    onCategoryChange={handleCategoryChange}
                />
            </div>
        </>
    );
}

export default HomePage;
