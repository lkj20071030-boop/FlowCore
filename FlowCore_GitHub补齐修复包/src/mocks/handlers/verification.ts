import { delay, http } from 'msw'
import { db } from '../db'
import { apiPath, fail, ok, okPage } from '../response'

const MOCK_LATENCY = 320

export const verificationHandlers = [
  // 上传合同费率与物流账单
  // TODO-BACKEND：字段名、文件数量上限、大小上限、是否分片
  http.post(apiPath('/verifications/upload'), async ({ request }) => {
    await delay(MOCK_LATENCY)
    const formData = await request.formData()
    const contractFile = formData.get('contractFile')
    const billFiles = formData.getAll('billFiles')
    if (!contractFile || billFiles.length === 0) {
      return fail(1001, '请同时上传合同费率文件与至少一份物流账单')
    }
    const taskId = `task-${Date.now()}`
    db.tasks.unshift({
      id: taskId,
      name: `新核验任务 ${new Date().toLocaleString('zh-CN')}`,
      status: 'pending',
      progress: 0,
      contractFileName: (contractFile as File).name,
      billFileNames: billFiles.map((file) => (file as File).name),
      createdAt: new Date().toISOString(),
    })
    return ok({ taskId, accepted: true })
  }),

  // 任务列表
  http.get(apiPath('/verifications/tasks'), async ({ request }) => {
    await delay(MOCK_LATENCY)
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? 1)
    const pageSize = Number(url.searchParams.get('pageSize') ?? 10)
    const start = (page - 1) * pageSize
    return okPage(db.tasks.slice(start, start + pageSize), page, pageSize, db.tasks.length)
  }),

  // 任务详情（兼作进度轮询：演示环境下每次轮询推进一次状态）
  http.get(apiPath('/verifications/tasks/:taskId'), async ({ params }) => {
    await delay(MOCK_LATENCY)
    const taskId = String(params.taskId)
    const task = db.advanceTask(taskId)
    if (!task) return fail(1404, '核验任务不存在')
    return ok(task)
  }),

  // 合同费率明细
  http.get(apiPath('/verifications/tasks/:taskId/contract-rates'), async () => {
    await delay(MOCK_LATENCY)
    return ok(db.contractRates)
  }),

  // 账单原始记录（证据溯源数据源）
  http.get(apiPath('/verifications/tasks/:taskId/bill-records'), async () => {
    await delay(MOCK_LATENCY)
    return ok(db.billRecords)
  }),
]

export { MOCK_LATENCY }
