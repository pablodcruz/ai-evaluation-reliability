import {
  FileCheck2,
  GitCompareArrows,
  Files,
  ListChecks,
  Scale,
  Workflow,
  MessagesSquare,
  ShieldCheck,
} from 'lucide-preact'
import { labs } from '../content'
import { Prompt } from './Prompt'
import { Grounding } from './Grounding'
import { Retrieval } from './Retrieval'
import { Rubric } from './Rubric'
import { Judge } from './Judge'
import { Agent } from './Agent'
import { Feedback } from './Feedback'
import { Release } from './Release'
const activities = [
  { component: Prompt, icon: GitCompareArrows },
  { component: Grounding, icon: FileCheck2 },
  { component: Retrieval, icon: Files },
  { component: Rubric, icon: ListChecks },
  { component: Judge, icon: Scale },
  { component: Agent, icon: Workflow },
  { component: Feedback, icon: MessagesSquare },
  { component: Release, icon: ShieldCheck },
]
export const modules = labs.map((lab, i) => ({ ...lab, ...activities[i] }))
