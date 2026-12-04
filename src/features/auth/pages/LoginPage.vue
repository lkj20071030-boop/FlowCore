<script setup lang="ts">
import { ArrowRight, KeyRound, UserRound } from 'lucide-vue-next'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import DemoModeNotice from '@/components/common/DemoModeNotice.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import { ROUTES } from '@/router/routes'

/** 登录页原型：本阶段不开发真实鉴权，任意输入均可进入演示环境 */
const router = useRouter()
const account = ref('')
const password = ref('')

function enterDemo() {
  void router.replace(ROUTES.dashboard)
}
</script>

<template>
  <GlassPanel level="panel" class="w-full max-w-sm p-6">
    <div class="space-y-1 pb-5">
      <h1 class="text-lg font-semibold">登录到工作台</h1>
      <p class="text-xs text-muted-foreground">当前为演示原型，未启用真实登录鉴权</p>
    </div>

    <form class="space-y-4" @submit.prevent="enterDemo">
      <div class="space-y-1.5">
        <label for="login-account" class="text-xs font-medium text-muted-foreground">企业账号</label>
        <div class="relative">
          <UserRound
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="login-account"
            v-model="account"
            placeholder="demo@flowcore.example"
            class="pl-9"
            autocomplete="off"
          />
        </div>
      </div>

      <div class="space-y-1.5">
        <label for="login-password" class="text-xs font-medium text-muted-foreground">密码</label>
        <div class="relative">
          <KeyRound
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="login-password"
            v-model="password"
            type="password"
            placeholder="任意输入即可进入演示"
            class="pl-9"
          />
        </div>
      </div>

      <Button type="submit" class="w-full">
        以演示身份进入
        <ArrowRight class="h-4 w-4" />
      </Button>
    </form>

    <DemoModeNotice variant="full" class="mt-5" />
  </GlassPanel>
</template>
