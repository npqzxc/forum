/**
 * 用户状态管理 (Context API)
 * 使用同步初始化避免刷新页面时的竞态条件
 */
import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

/**
 * 同步从 localStorage 读取用户数据
 * 避免 useEffect 异步加载导致的竞态问题
 */
function getInitialUser() {
    try {
        const token = localStorage.getItem('forum_token');
        const savedUser = localStorage.getItem('forum_user');
        if (token && savedUser) {
            return JSON.parse(savedUser);
        }
    } catch {
        localStorage.removeItem('forum_token');
        localStorage.removeItem('forum_user');
    }
    return null;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getInitialUser);
    const [loading] = useState(false);

    const login = useCallback((token, userData) => {
        localStorage.setItem('forum_token', token);
        localStorage.setItem('forum_user', JSON.stringify(userData));
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('forum_token');
        localStorage.removeItem('forum_user');
        setUser(null);
    }, []);

    const updateUser = useCallback((userData) => {
        localStorage.setItem('forum_user', JSON.stringify(userData));
        setUser(userData);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
