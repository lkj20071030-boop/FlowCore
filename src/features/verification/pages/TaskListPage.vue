<script setup lang="ts">
import { UploadCloud } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { VerificationTask } from '@/api/contracts'
import DataTable from '@/components/common/DataTable.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import GlassPanel from '@/components/common/GlassPanel.vue'
import PageContainer from '@/components/common/PageContainer.vue'
import PageHeader from '@/components/common/PageHeader.vue'
import TaskStatusBadge from '@/components/common/TaskStatusBadge.vue'
import type { DataTableColumn } from '@/components/common/table'
import Button from '@/components/ui/Button.vue'
import { useTasks } from '@/features/verification/api/useVerification'
import { formatDate, formatNumber } from '@/lib/format'
import { ROUTES } from '@/router/routes'

const router = useRouter()
const tasks = useTasks(1, 50, 2000)

const taskList = computed(() => tasks.data.value?.list ?? [])

const columns: DataTableColumn<VerificationTask>[] = [
  { key: 'name', header: '任务名称', minWidth: '220px' },
  { key: 'status', header: '状态', minWidth: '96px', class: 'whitespace-nowrap' },
  { key: 'progress', header: '进度', minWidth: '140px' },
  { key: 'files', header: '文件', minWidth: '180px', class: 'hidden lg:table-cell' },
  { key: 'exceptionCount', header: '异常数', minWidth: '90px', align: 'right', class: 'hidden sm:table-cell' },
  { key: 'createdAt', header: '创建时间', minWidth: '150px', class: 'hidden whitespace-nowrap md:table-cell' },
  { key: 'action', header: '操作', minWidth: '170px', align: 'right' },
]

function goDetail(taskId: string) {
  void router.push(ROUTES.verification.taskDetail(taskId))
}

function goReport(taskId: string) {
  void router.push(ROUTES.reports.detail(taskId))
}

function goUpload() {
  void router.push(ROUTES.verification.upload)
}
</script>

<template>
  <PageContainer>
    <PageHeader title="核验任务" description="查看核验进度、异常清单与核验报告">
      <template #actions>
        <Button @click="goUpload">
          <UploadCloud class="h-4 w-4" />
          发起新核验
        </Button>
      </template>
    </PageHeader>

    <GlassPanel class="p-5">
      <ErrorState v-if="tasks.isError.value" @retry="tasks.refetch()" />
      <DataTable
        v-else
        :columns="columns"
        :rows="taskList"
        :row-key="(row) => row.id"
        :loading="tasks.isPending.value"
        sticky-header
        clickable
        @row-click="(row) => goDetail(row.id)"
      >
        <template #cell-name="{ row }">
          <div class="space-y-0.5">
            <p class="font-medium">{{ row.name }}</p>
            <p class="text-xs text-muted-foreground">编号 {{ row.id }}</p>
          </div>
        </template>
        <template #cell-status="{ row }">
          <TaskStatusBadge :status="row.status" />
        </template>
        <template #cell-progress="{ row }">
          <div class="flex items-center gap-2">
            <div class="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
              <div
                class="h-full rounded-full bg-primary transition-all"
                :style="{ width: `${row.progress}%` }"
              />
            </div>
            <span class="tabular text-xs text-muted-foreground">{{ row.progress }}%</span>
          </div>
        </template>
        <template #cell-files="{ row }">
          <span class="text-xs text-muted-foreground">
            {{ row.contractFileName }}
            <template v-if="row.billFileNames.length > 0">
              + {{ row.billFileNames.length }} 份账单
            </template>
          </span>
        </template>
        <template #cell-exceptionCount="{ row }">
          <span class="tabular">{{ row.summary ? formatNumber(row.summary.exceptionCount) : '—' }}</span>
        </template>
        <template #cell-createdAt="{ row }">
          <span class="text-muted-foreground">{{ formatDate(row.createdAt, true) }}</span>
        </template>
        <template #cell-action="{ row }">
          <div class="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="sm"
              @click.stop="goDetail(row.id)"
            >
              查看详情
            </Button>
            <Button
              v-if="row.status === 'completed'"
              variant="ghost"
              size="sm"
              @click.stop="goReport(row.id)"
            >
              核验报告
            </Button>
          </div>
        </template>
        <template #empty>
          <EmptyState
            title="暂无核验任务"
            description="上传合同费率与物流账单后，系统会自动解析并生成核验任务。"
          >
            <template #action>
              <Button size="sm" @click="goUpload">
                <UploadCloud class="h-4 w-4" />
                发起新核验
              </Button>
            </template>
          </EmptyState>
        </template>
      </DataTable>
    </GlassPanel>
  </PageContainer>
</template>
