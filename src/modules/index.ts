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
  { component: Prompt, icon: GitCompareArrows, form: 'comparison' },
  { component: Grounding, icon: FileCheck2, form: 'grounding' },
  { component: Retrieval, icon: Files, form: 'retrieval' },
  { component: Rubric, icon: ListChecks, form: 'rubric' },
  { component: Judge, icon: Scale, form: 'judges' },
  { component: Agent, icon: Workflow, form: 'agents' },
  { component: Feedback, icon: MessagesSquare, form: 'feedback' },
  { component: Release, icon: ShieldCheck, form: 'release' },
] as const
export const modules = labs.map((lab, i) => ({ ...lab, ...activities[i] }))
