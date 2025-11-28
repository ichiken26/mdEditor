<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';
import LoginForm from '~/components/LoginForm.vue';

const router = useRouter();
const { isAuthenticated, userName } = useAuth();

// ログイン済みの場合はユーザーページにリダイレクト
watch([isAuthenticated], ([authenticated]) => {
  if (process.client && authenticated) {
    router.push(`/${userName.value}`);
  }
}, { immediate: true });
</script>

<template>
  <div>
    <LoginForm v-if="!isAuthenticated" />
  </div>
</template>

<style scoped>
/* スタイルはLoginFormコンポーネント内で定義されているため、ここでは不要 */
</style>


