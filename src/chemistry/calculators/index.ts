import type { ScientificId } from './catalog'
import type { Tool } from './engine'
import { material } from './material'
import { solutions } from './solutions'
import { physics } from './physics'

export const tools: Record<ScientificId, Tool[]> = { ...material, ...solutions, ...physics }
