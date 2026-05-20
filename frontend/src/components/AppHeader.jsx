import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Button, Avatar, Dropdown, Space } from 'antd';
import {
    PlusOutlined,
    UserOutlined,
    LogoutOutlined,
    HomeOutlined,
    FireOutlined,
} from '@ant-design/icons';
import { useAuth } from '../store/AuthContext';
import AuthModal from './AuthModal';

function AppHeader() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { user, logout } = useAuth();
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [authMode, setAuthMode] = useState('login');

    const currentSort = searchParams.get('sort');
    const isHome = location.pathname === '/' && !currentSort;
    const isHot = location.pathname === '/' && currentSort === 'hot';

    const handleOpenAuth = (mode) => {
        setAuthMode(mode);
        setAuthModalOpen(true);
    };

    const userMenuItems = [
        {
            key: 'profile',
            label: '个人中心',
            icon: <UserOutlined />,
            onClick: () => navigate('/profile'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            label: '退出登录',
            icon: <LogoutOutlined />,
            danger: true,
            onClick: () => {
                logout();
                navigate('/');
            },
        },
    ];

    return (
        <>
            <header className="app-header">
                <div className="header-content">
                    <div
                        className="logo-section"
                        onClick={() => navigate('/')}
                    >
                        <div className="logo-icon">星</div>
                        <span className="logo-text">星辰论坛</span>
                    </div>

                    <nav className="header-nav">
                        <span
                            className={`nav-link ${isHome ? 'active' : ''}`}
                            onClick={() => navigate('/')}
                        >
                            <HomeOutlined /> 首页
                        </span>
                        <span
                            className={`nav-link ${isHot ? 'active' : ''}`}
                            onClick={() => navigate('/?sort=hot')}
                        >
                            <FireOutlined /> 热门
                        </span>
                    </nav>

                    <div className="header-actions">
                        {user ? (
                            <>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={() => navigate('/create')}
                                >
                                    发帖
                                </Button>
                                <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                                    <Space style={{ cursor: 'pointer' }}>
                                        <Avatar
                                            src={user.avatar}
                                            icon={<UserOutlined />}
                                            style={{ backgroundColor: '#667eea' }}
                                        />
                                        <span style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e' }}>
                                            {user.nickname || user.username}
                                        </span>
                                    </Space>
                                </Dropdown>
                            </>
                        ) : (
                            <>
                                <Button onClick={() => handleOpenAuth('login')}>
                                    登录
                                </Button>
                                <Button type="primary" onClick={() => handleOpenAuth('register')}>
                                    注册
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <AuthModal
                open={authModalOpen}
                mode={authMode}
                onModeChange={setAuthMode}
                onClose={() => setAuthModalOpen(false)}
            />
        </>
    );
}

export default AppHeader;
