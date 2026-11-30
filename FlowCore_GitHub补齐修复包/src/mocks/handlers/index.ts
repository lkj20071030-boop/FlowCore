import { exceptionHandlers } from './exceptions'
import { reportHandlers } from './reports'
import { verificationHandlers } from './verification'

export const handlers = [...verificationHandlers, ...exceptionHandlers, ...reportHandlers]
