<template>
    <aside class="sidebar" :class="{ collapsed }">
  
      <!-- Логотип + кнопка сворачивания -->
      <div class="sidebar-top">
        <div class="brand" v-if="!collapsed">
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="15" stroke="#7C6AF5" stroke-width="1.5"/>
            <path d="M10 20c2-4 4-6.5 6-8M16 12c2.5 2 5 4.5 6 8" stroke="#7C6AF5" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="16" cy="11.5" r="1.8" fill="#7C6AF5"/>
          </svg>
          <span class="brand-name">FAM CRM</span>
        </div>
        <div v-else class="brand-icon-only">
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="15" stroke="#7C6AF5" stroke-width="1.5"/>
            <path d="M10 20c2-4 4-6.5 6-8M16 12c2.5 2 5 4.5 6 8" stroke="#7C6AF5" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="16" cy="11.5" r="1.8" fill="#7C6AF5"/>
          </svg>
        </div>
        <button class="collapse-btn" @click="$emit('toggle')" :title="collapsed ? 'Развернуть' : 'Свернуть'">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path v-if="!collapsed" d="M15 18l-6-6 6-6" stroke-linecap="round"/>
            <path v-else d="M9 18l6-6-6-6" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
  
      <!-- Пользователь -->
      <div class="sidebar-user" :class="{ 'user-mini': collapsed }">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info" v-if="!collapsed">
          <p class="user-name">{{ username }}</p>
          <p class="user-role">Флорист</p>
        </div>
      </div>
  
      <!-- Навигация -->
      <nav class="sidebar-nav">
        <router-link
          v-for="item in menuItems" :key="item.route"
          :to="item.route"
          class="nav-item"
          :class="{ 'nav-item--accent': item.accent, active: $route.path === item.route }"
          :title="collapsed ? item.text : ''"
        >
          <div class="nav-icon" :class="item.iconBg" v-html="item.icon"></div>
          <span class="nav-label" v-if="!collapsed">{{ item.text }}</span>
          <svg v-if="!collapsed" class="nav-arr" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6" stroke-linecap="round"/>
          </svg>
        </router-link>
      </nav>
  
      <!-- Выход -->
      <button class="logout-btn" @click="logout" :title="collapsed ? 'Выйти' : ''">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!collapsed">Выйти</span>
      </button>
  
    </aside>
  </template>
  
  <script setup>
  import { useRouter } from 'vue-router'
  
  defineProps({ collapsed: Boolean })
  defineEmits(['toggle'])
  
  const router = useRouter()
  const username = localStorage.getItem('username') || 'Флорист'
  const initials = username.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase()
  
  function logout() { localStorage.clear(); router.push('/login') }
  
  const menuItems = [
    {
      text: 'Главная',     route: '/florist',  iconBg: 'ibg-p', accent: false,
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>`
    },
    {
      text: 'Новая продажа', route: '/saleForm', iconBg: 'ibg-a', accent: true,
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    {
      text: 'Каталог',     route: '/catalog',   iconBg: 'ibg-b',
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>`
    },
    {
      text: 'Клиенты',    route: '/clients',    iconBg: 'ibg-t',
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>`
    },
    {
      text: 'Отчёты',     route: '/reports',    iconBg: 'ibg-g',
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>`
    },
    {
      text: 'Списания',   route: '/writeoff',   iconBg: 'ibg-r',
      icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>`
    },
  ]
  </script>
  
  <style scoped>
  .sidebar {
    width: 220px;
    min-width: 220px;
    background: #18181f;
    border-right: 1px solid #2a2a35;
    padding: 18px 12px;
    display: flex;
    flex-direction: column;
    gap: 0;
    transition: width .25s ease, min-width .25s ease;
    overflow: hidden;
    position: sticky;
    top: 0;
    height: 100vh;
  }
  
  .sidebar.collapsed {
    width: 60px;
    min-width: 60px;
  }
  
  /* Шапка */
  .sidebar-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 4px 18px;
    flex-shrink: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    overflow: hidden;
    white-space: nowrap;
  }
  .brand-icon-only {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
  }
  .brand-name { font-size: 15px; font-weight: 700; color: #e2e2e8; }
  
  .collapse-btn {
    background: none;
    border: 1px solid #2a2a35;
    border-radius: 7px;
    color: #5a5a70;
    cursor: pointer;
    padding: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: border-color .2s, color .2s, background .2s;
  }
  .collapse-btn:hover { border-color: #7C6AF5; color: #9b8af8; background: rgba(124,106,245,.08); }
  
  /* Пользователь */
  .sidebar-user {
    display: flex;
    align-items: center;
    gap: 9px;
    background: #0f0f13;
    border: 1px solid #2a2a35;
    border-radius: 11px;
    padding: 10px;
    margin-bottom: 14px;
    overflow: hidden;
    flex-shrink: 0;
  }
  .user-mini { justify-content: center; padding: 8px; }
  .user-avatar {
    width: 34px; height: 34px; border-radius: 8px;
    background: #7C6AF5; color: #fff;
    font-size: 12px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .user-name { font-size: 12px; font-weight: 600; color: #d0d0de; margin: 0 0 2px; white-space: nowrap; }
  .user-role { font-size: 10px; color: #5a5a70; margin: 0; }
  
  /* Навигация */
  .sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
    overflow: hidden;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 8px;
    border-radius: 9px;
    text-decoration: none;
    transition: background .2s;
    overflow: hidden;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .sidebar.collapsed .nav-item { justify-content: center; padding: 9px; }
  .nav-item:hover { background: rgba(255,255,255,.05); }
  .nav-item--accent { background: rgba(124,106,245,.1); }
  .nav-item--accent:hover { background: rgba(124,106,245,.16); }
  .nav-item.active { background: rgba(124,106,245,.15); }
  .nav-item.active .nav-label { color: #c8c0ff; font-weight: 600; }
  
  .nav-icon {
    width: 30px; height: 30px; border-radius: 7px;
    flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: width .25s, height .25s;
  }
  .sidebar.collapsed .nav-icon { width: 32px; height: 32px; }
  
  .ibg-p { background: rgba(124,106,245,.15); color: #9b8af8; }
  .ibg-a { background: rgba(239,176,66,.15);  color: #efb042; }
  .ibg-b { background: rgba(90,168,240,.12);  color: #5aa8f0; }
  .ibg-t { background: rgba(62,201,154,.15);  color: #3ec99a; }
  .ibg-g { background: rgba(136,136,154,.1);  color: #8a8a9a; }
  .ibg-r { background: rgba(240,114,122,.1);  color: #f0727a; }
  
  .nav-label { font-size: 12.5px; font-weight: 500; color: #c0c0d4; flex: 1; overflow: hidden; text-overflow: ellipsis; }
  .nav-arr { color: #3a3a50; flex-shrink: 0; transition: transform .2s; }
  .nav-item:hover .nav-arr { transform: translateX(2px); color: #6b6b80; }
  
  /* Выход */
  .logout-btn {
    display: flex; align-items: center; justify-content: flex-start; gap: 8px;
    padding: 9px 8px; background: none; border: none;
    color: #5a5a70; font-size: 12.5px; font-weight: 500;
    cursor: pointer; border-radius: 9px; font-family: inherit;
    margin-top: 6px; transition: color .2s, background .2s;
    width: 100%; overflow: hidden; white-space: nowrap; flex-shrink: 0;
  }
  .sidebar.collapsed .logout-btn { justify-content: center; }
  .logout-btn:hover { color: #f0727a; background: rgba(240,114,122,.07); }
  </style>