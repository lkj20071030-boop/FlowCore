import { delay, http } from 'msw'
import { db } from '../db'
import { apiPath, fail, ok } from '../response'

const MOCK_LATENCY = 280

export const reportHandlers = [
  // 核验报告（交付物）
  http.get(apiPath('/reports/:taskId'), async ({ params }) => {
    await delay(MOCK_LATENCY)
    const report = db.buildReport(String(params.taskId))
    if (!report) return fail(1404, '核验报告不存在')
    return ok(report)
  }),

  // 经营总览
  http.get(apiPath('/dashboard/overview'), async () => {
    await delay(MOCK_LATENCY)
    return ok(db.buildOverview())
  }),
]
