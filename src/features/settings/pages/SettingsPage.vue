<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import DemoModeNotice from '@/components/common/DemoModeNotice.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardContent from '@/components/ui/CardContent.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import Input from '@/components/ui/Input.vue'
import ThemeToggle from '@/layouts/ThemeToggle.vue'
import { useCompanyStore } from '@/store/companyStore'

const companyStore = useCompanyStore()
const name = ref(companyStore.company.name)
const creditCode = ref(companyStore.company.creditCode)

function handleSave() {
  companyStore.setCompany({
    ...companyStore.company,
    name: name.value.trim() || companyStore.company.name,
    creditCode: creditCode.value.trim(),
  })
  toast.success('企业信息已保存（本地演示）')
}
</script>

<template>
  <PageContainer>
    <PageHeader title="设置" description="主题偏好与企业信息（演示使用）" />

    <DemoModeNotice variant="full" />

    <Card>
      <CardHeader>
        <CardTitle>外观主题</CardTitle>
      </CardHeader>
      <CardContent class="flex items-center justify-between gap-4">
        <p class="text-sm text-muted-foreground">
          支持浅色、深色与跟随系统三种模式，设置会保存在本地。
        </p>
        <ThemeToggle />
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>企业信息</CardTitle>
      </CardHeader>
      <CardContent class="grid gap-4 sm:max-w-md">
        <div class="space-y-1.5">
          <label for="company-name" class="text-xs font-medium text-muted-foreground">企业名称</label>
          <Input id="company-name" v-model="name" />
        </div>
        <div class="space-y-1.5">
          <label for="company-code" class="text-xs font-medium text-muted-foreground">
            统一社会信用代码
          </label>
          <Input id="company-code" v-model="creditCode" />
        </div>
        <div>
          <Button @click="handleSave">保存</Button>
        </div>
      </CardContent>
    </Card>
  </PageContainer>
</template>
