<script setup lang="ts">
import { FileSpreadsheet, UploadCloud, X } from 'lucide-vue-next'
import { ref } from 'vue'
import Button from '@/components/ui/Button.vue'
import { ACCEPTED_UPLOAD_EXTENSIONS, MAX_UPLOAD_SIZE_MB } from '@/lib/constants'
import { formatFileSize } from '@/lib/format'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    hint?: string
    multiple?: boolean
    maxSizeMB?: number
    files: File[]
  }>(),
  {
    hint: '',
    multiple: false,
    maxSizeMB: MAX_UPLOAD_SIZE_MB,
  },
)

const emit = defineEmits<{
  'update:files': [files: File[]]
  reject: [message: string]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const dragging = ref(false)

function validateFile(file: File): string | null {
  const name = file.name.toLowerCase()
  const allowed = ACCEPTED_UPLOAD_EXTENSIONS.some((ext) => name.endsWith(ext))
  if (!allowed) {
    return `${file.name}：仅支持 ${ACCEPTED_UPLOAD_EXTENSIONS.join(' / ')} 格式`
  }
  if (file.size > props.maxSizeMB * 1024 * 1024) {
    return `${file.name}：超过 ${props.maxSizeMB}MB 上限`
  }
  return null
}

function acceptFiles(incoming: FileList | null) {
  if (!incoming || incoming.length === 0) return
  const accepted: File[] = []
  for (const file of Array.from(incoming)) {
    const error = validateFile(file)
    if (error) {
      emit('reject', error)
      continue
    }
    accepted.push(file)
  }
  if (accepted.length === 0) return
  emit('update:files', props.multiple ? [...props.files, ...accepted] : accepted.slice(0, 1))
}

function onDrop(event: DragEvent) {
  dragging.value = false
  acceptFiles(event.dataTransfer?.files ?? null)
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  acceptFiles(input.files)
  input.value = ''
}

function removeFile(file: File) {
  emit(
    'update:files',
    props.files.filter((item) => item !== file),
  )
}
</script>

<template>
  <div class="space-y-3">
    <div
      role="button"
      tabindex="0"
      :aria-label="label"
      :class="[
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-8 text-center transition-colors',
        dragging
          ? 'border-primary bg-primary/5'
          : 'border-border/70 hover:border-primary/60 hover:bg-primary/5',
      ]"
      @click="inputRef?.click()"
      @keydown.enter.prevent="inputRef?.click()"
      @keydown.space.prevent="inputRef?.click()"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="onDrop"
    >
      <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <UploadCloud class="h-5 w-5" />
      </div>
      <p class="text-sm font-medium">{{ label }}</p>
      <p class="text-xs text-muted-foreground">
        {{ hint || `支持 ${ACCEPTED_UPLOAD_EXTENSIONS.join(' / ')}，单文件不超过 ${maxSizeMB}MB` }}
      </p>
      <input
        :id="id"
        ref="inputRef"
        type="file"
        class="hidden"
        :multiple="multiple"
        :accept="ACCEPTED_UPLOAD_EXTENSIONS.join(',')"
        @change="onFileChange"
      />
    </div>

    <ul v-if="files.length > 0" class="space-y-2">
      <li
        v-for="file in files"
        :key="`${file.name}-${file.size}`"
        class="flex items-center justify-between gap-3 rounded-md border border-border/60 bg-muted/25 px-3 py-2"
      >
        <span class="flex min-w-0 items-center gap-2 text-sm">
          <FileSpreadsheet class="h-4 w-4 shrink-0 text-primary" />
          <span class="truncate">{{ file.name }}</span>
          <span class="shrink-0 text-xs text-muted-foreground">{{ formatFileSize(file.size) }}</span>
        </span>
        <Button
          variant="ghost"
          size="icon"
          :aria-label="`移除 ${file.name}`"
          @click.stop="removeFile(file)"
        >
          <X class="h-4 w-4" />
        </Button>
      </li>
    </ul>
  </div>
</template>
