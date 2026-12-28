import { Grounding } from './Grounding'
import { FileCheck2, GitCompareArrows } from 'lucide-preact'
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
  {
    name: 'Grounding',
    title: 'Grounding',
    summary: 'Check a dispatch update against the original notes. Which claims can you defend?',
    time: 8,
    icon: FileCheck2,
    component: Grounding,
  },
]
