<script setup lang="ts">
import { watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';

const route = useRoute();
const router = useRouter();
const { isAuthenticated, userName } = useAuth();

// ログインしていない場合、かつ/[userName]ページにアクセスしようとしている場合はログインページにリダイレクト
watch([isAuthenticated, () => route.path], ([authenticated, path]) => {
  if (process.client && !authenticated && path !== '/') {
    router.push('/');
  }
  
  // ログイン済みで、/[userName]ページにアクセスしている場合
  // ログイン中のユーザー名と一致しない場合はログインページに戻す
  if (authenticated && route.params.userName && route.params.userName !== userName.value) {
    router.push('/');
  }
}, { immediate: true });
</script>

<template>
  <div>
    <NuxtPage />
  </div>
</template>

<style>
/* アプリ全体に適用したいグローバルなスタイルはここに書ける */
html, body, #__nuxt {
  margin: 0;
  padding: 0;
  height: 100%;
  color: #e0e0e0;
  background-color: #181818;
}
</style>