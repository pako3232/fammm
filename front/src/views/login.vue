<template>
    <div class="login-wrap">
      <div class="login-left">
        <div class="brand-area">
          <div class="brand-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="15" stroke="#7C6AF5" stroke-width="1.5"/>
              <path d="M10 20c2-4 4-6.5 6-8M16 12c2.5 2 5 4.5 6 8" stroke="#7C6AF5" stroke-width="1.5" stroke-linecap="round"/>
              <circle cx="16" cy="11.5" r="2" fill="#7C6AF5"/>
            </svg>
          </div>
          <span class="brand-name">famCRM</span>
        </div>
        <h1 class="left-title">Управление продажами<br/>для цветочного магазина</h1>
        <p class="left-sub">Удобно. Быстро. Всё под рукой.</p>
        <div class="left-features">
          <div class="feat"><div class="feat-dot"></div>Учёт продаж и букетов</div>
          <div class="feat"><div class="feat-dot"></div>Бонусная программа</div>
          <div class="feat"><div class="feat-dot"></div>Отчёты и аналитика</div>
        </div>
      </div>
  
      <div class="login-right">
        <div class="login-card">
          <h2 class="card-title">Вход</h2>
          <p class="card-sub">Введите ваши данные</p>
  
          <div class="field">
            <label class="flabel">Логин</label>
            <input v-model="login" class="finp" type="text" placeholder="Введите логин" @keyup.enter="auth"/>
          </div>
  
          <div class="field">
            <label class="flabel">Пароль</label>
            <div class="inp-wrap">
              <input v-model="password" class="finp" :type="showPass ? 'text' : 'password'" placeholder="••••••••" @keyup.enter="auth"/>
              <button class="eye" @click="showPass = !showPass" tabindex="-1">
                <svg v-if="!showPass" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-10-8-10-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 10 8 10 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23" stroke-linecap="round"/></svg>
              </button>
            </div>
          </div>
  
          <p v-if="error" class="err">{{ error }}</p>
  
          <button class="auth-btn" @click="auth" :class="{loading: isLoading}">
            <span v-if="!isLoading">Войти</span>
            <span v-else class="spinner"></span>
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from 'axios'
  export default {
    data() { return { login: '', password: '', showPass: false, error: '', isLoading: false } },
    methods: {
      auth() {
        if (!this.login || !this.password) { this.error = 'Заполните все поля'; return }
        this.isLoading = true; this.error = ''
        axios.post('http://localhost:3000/auth', { login: this.login, password: this.password })
          .then(res => {
            const { role, login, id } = res.data.info
            localStorage.setItem('role', role); localStorage.setItem('username', login); localStorage.setItem('userID', id)
            if (role === 'admin') this.$router.push('/adminka')
            else if (role === 'florist') this.$router.push('/florist')
            else this.$router.push('/')
          })
          .catch(() => { this.error = 'Неверный логин или пароль' })
          .finally(() => { this.isLoading = false })
      }
    }
  }
  </script>
  
  <style scoped>
  .login-wrap {
    min-height: 100vh;
    background: #0f0f13;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  
  /* LEFT */
  .login-left {
    background: linear-gradient(160deg, #14122a 0%, #0f0f13 100%);
    border-right: 1px solid #2a2a35;
    padding: 60px 52px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  
  .brand-area {
    display: flex; align-items: center; gap: 12px; margin-bottom: 52px;
  }
  .brand-name { font-size: 18px; font-weight: 700; color: #e2e2e8; letter-spacing: .02em; }
  
  .left-title {
    font-size: 28px; font-weight: 700; color: #f0f0f5; line-height: 1.35; margin: 0 0 14px;
  }
  .left-sub { font-size: 15px; color: #5a5a70; margin: 0 0 40px; }
  
  .left-features { display: flex; flex-direction: column; gap: 12px; }
  .feat { display: flex; align-items: center; gap: 10px; font-size: 14px; color: #8888a0; }
  .feat-dot { width: 6px; height: 6px; border-radius: 50%; background: #7C6AF5; flex-shrink: 0; }
  
  /* RIGHT */
  .login-right {
    display: flex; align-items: center; justify-content: center; padding: 40px;
  }
  .login-card {
    width: 100%; max-width: 360px;
    background: #18181f; border: 1px solid #2a2a35; border-radius: 20px; padding: 36px 32px;
  }
  .card-title { font-size: 22px; font-weight: 700; color: #f0f0f5; margin: 0 0 6px; }
  .card-sub { font-size: 13px; color: #5a5a70; margin: 0 0 28px; }
  
  .field { margin-bottom: 16px; }
  .flabel { display: block; font-size: 12px; font-weight: 700; color: #7a7a92; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 7px; }
  .finp {
    width: 100%; background: #0f0f13; border: 1px solid #2a2a35; border-radius: 10px;
    color: #e2e2e8; font-size: 14px; padding: 12px 14px; outline: none;
    transition: border-color .2s; box-sizing: border-box; font-family: inherit;
  }
  .finp:focus { border-color: #7C6AF5; }
  .finp::placeholder { color: #3a3a4a; }
  
  .inp-wrap { position: relative; }
  .inp-wrap .finp { padding-right: 44px; }
  .eye {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; color: #5a5a70; cursor: pointer; padding: 4px;
    display: flex; align-items: center; transition: color .2s;
  }
  .eye:hover { color: #9090a8; }
  
  .err {
    font-size: 13px; color: #f0727a; margin: -4px 0 14px;
    padding: 9px 13px; background: rgba(240,114,122,.08);
    border-radius: 8px; border: 1px solid rgba(240,114,122,.2);
  }
  
  .auth-btn {
    width: 100%; background: #7C6AF5; border: none; border-radius: 11px;
    color: #fff; font-size: 14px; font-weight: 700; padding: 14px; margin-top: 6px;
    cursor: pointer; font-family: inherit; transition: background .2s, transform .1s;
    display: flex; align-items: center; justify-content: center; min-height: 48px;
  }
  .auth-btn:hover { background: #6a58e0; }
  .auth-btn:active { transform: scale(.98); }
  .auth-btn.loading { pointer-events: none; opacity: .7; }
  
  .spinner {
    width: 18px; height: 18px; border: 2px solid rgba(255,255,255,.3);
    border-top-color: #fff; border-radius: 50%; animation: sp .7s linear infinite;
  }
  @keyframes sp { to { transform: rotate(360deg); } }
  
  @media (max-width: 700px) {
    .login-wrap { grid-template-columns: 1fr; }
    .login-left { display: none; }
  }
  </style>