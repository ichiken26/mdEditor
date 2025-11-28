import { ref, computed } from 'vue';

// ログイン状態を管理
const currentUser = ref<string | null>(null);

// クライアント側でのみlocalStorageにアクセス
if (process.client) {
  const storedUser = localStorage.getItem('currentUser');
  if (storedUser) {
    currentUser.value = storedUser;
  }
}

export function useAuth() {
  const isAuthenticated = computed(() => currentUser.value !== null);
  const userName = computed(() => currentUser.value);

  function login(userName: string) {
    currentUser.value = userName;
    if (process.client) {
      localStorage.setItem('currentUser', userName);
    }
  }

  function logout() {
    currentUser.value = null;
    if (process.client) {
      localStorage.removeItem('currentUser');
    }
  }

  return {
    isAuthenticated,
    userName,
    login,
    logout,
  };
}


