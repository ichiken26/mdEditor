<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';

const router = useRouter();
const { login } = useAuth();

// ログイン/新規登録のモード切り替え
const mode = ref<'login' | 'register'>('login');

const userName = ref('');
const error = ref<string | null>(null);
const isSubmitting = ref(false);

function switchMode(newMode: 'login' | 'register') {
  mode.value = newMode;
  error.value = null;
  userName.value = '';
}

async function handleSubmit() {
  if (!userName.value.trim()) {
    error.value = 'ユーザー名を入力してください';
    return;
  }

  isSubmitting.value = true;
  error.value = null;

  try {
    // ユーザー名を正規化（空白を削除）
    const normalizedUserName = userName.value.trim();
    
    // ログイン/新規登録処理（現在は同じ処理）
    // 将来的にパスワード認証を追加する場合は、ここで分岐
    login(normalizedUserName);
    
    // エディタページにリダイレクト
    await router.push(`/${normalizedUserName}`);
  } catch (err: any) {
    error.value = err.message || (mode.value === 'login' ? 'ログインに失敗しました' : '登録に失敗しました');
  } finally {
    isSubmitting.value = false;
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !isSubmitting.value) {
    handleSubmit();
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="login-title">Markdown Editor</h1>
      
      <!-- モード切り替えタブ -->
      <div class="mode-tabs">
        <button
          class="tab-button"
          :class="{ active: mode === 'login' }"
          @click="switchMode('login')"
          type="button"
        >
          ログイン
        </button>
        <button
          class="tab-button"
          :class="{ active: mode === 'register' }"
          @click="switchMode('register')"
          type="button"
        >
          新規登録
        </button>
      </div>

      <p class="login-subtitle">
        {{ mode === 'login' ? 'ユーザー名を入力してログインしてください' : '新しいユーザー名を入力して登録してください' }}
      </p>
      
      <form @submit.prevent="handleSubmit" class="login-form">
        <div class="form-group">
          <label for="userName" class="form-label">ユーザー名</label>
          <input
            id="userName"
            v-model="userName"
            type="text"
            class="form-input"
            :placeholder="mode === 'login' ? 'ユーザー名を入力' : '新しいユーザー名を入力'"
            :disabled="isSubmitting"
            @keydown="handleKeydown"
            autocomplete="username"
          />
        </div>

        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <button
          type="submit"
          class="login-button"
          :disabled="isSubmitting || !userName.trim()"
        >
          <span v-if="isSubmitting">
            {{ mode === 'login' ? 'ログイン中...' : '登録中...' }}
          </span>
          <span v-else>
            {{ mode === 'login' ? 'ログイン' : '新規登録' }}
          </span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #181818 0%, #1F1F1F 100%);
  padding: 1rem;
}

.login-box {
  width: 100%;
  max-width: 400px;
  background-color: #2F2F2F;
  border-radius: 12px;
  padding: 2.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid #3F3F3F;
}

.login-title {
  font-size: 2rem;
  font-weight: 600;
  color: #e0e0e0;
  margin: 0 0 0.5rem 0;
  text-align: center;
}

.mode-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  border-bottom: 2px solid #3F3F3F;
}

.tab-button {
  flex: 1;
  padding: 0.75rem 1rem;
  background: transparent;
  border: none;
  color: #999;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
}

.tab-button:hover {
  color: #ccc;
}

.tab-button.active {
  color: #5a9;
  border-bottom-color: #5a9;
}

.login-subtitle {
  font-size: 0.9rem;
  color: #999;
  text-align: center;
  margin: 0 0 2rem 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.9rem;
  color: #ccc;
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: #1F1F1F;
  border: 1px solid #3F3F3F;
  border-radius: 6px;
  color: #e0e0e0;
  font-size: 1rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #5a9;
  box-shadow: 0 0 0 3px rgba(85, 170, 153, 0.1);
}

.form-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-input::placeholder {
  color: #666;
}

.error-message {
  padding: 0.75rem 1rem;
  background-color: rgba(220, 53, 69, 0.1);
  border: 1px solid rgba(220, 53, 69, 0.3);
  border-radius: 6px;
  color: #ff6b6b;
  font-size: 0.9rem;
}

.login-button {
  width: 100%;
  padding: 0.875rem 1.5rem;
  background-color: #5a9;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
}

.login-button:hover:not(:disabled) {
  background-color: #4a8;
  transform: translateY(-1px);
}

.login-button:active:not(:disabled) {
  transform: translateY(0);
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}
</style>

