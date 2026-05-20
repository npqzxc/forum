/**
 * 应用根组件
 */
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AuthProvider } from './store/AuthContext';
import AppHeader from './components/AppHeader';
import AppFooter from './components/AppFooter';
import HomePage from './pages/HomePage';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import UserProfilePage from './pages/UserProfilePage';

const theme = {
    token: {
        colorPrimary: '#667eea',
        borderRadius: 8,
        fontFamily: "'Inter', 'Noto Sans SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
};

function App() {
    return (
        <ConfigProvider locale={zhCN} theme={theme}>
            <AuthProvider>
                <HashRouter>
                    <AppHeader />
                    <main className="main-container">
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/post/:id" element={<PostDetailPage />} />
                            <Route path="/create" element={<CreatePostPage />} />
                            <Route path="/profile" element={<UserProfilePage />} />
                        </Routes>
                    </main>
                    <AppFooter />
                </HashRouter>
            </AuthProvider>
        </ConfigProvider>
    );
}

export default App;
