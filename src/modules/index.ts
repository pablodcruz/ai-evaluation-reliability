import { GitCompareArrows } from 'lucide-preact'
import { Prompt } from './Prompt'
export const modules = [
  {
    name: 'Prompt regression',
    title: 'Prompt regression',
    summary:
      'Compare two prompts on the same support tickets. Can a higher score hide a new failure?',
    time: 5,
    icon: GitCompareArrows,
    component: Prompt,
  },
]
