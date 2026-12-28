import { Release } from './Release'
import { ShieldCheck } from 'lucide-preact'
import { Feedback } from './Feedback'
import { MessagesSquare } from 'lucide-preact'
import { Agent } from './Agent'
import { Workflow } from 'lucide-preact'
import { Judge } from './Judge'
import { Scale } from 'lucide-preact'
import { Rubric } from './Rubric'
import { ListChecks } from 'lucide-preact'
import { Retrieval } from './Retrieval'
import { Files } from 'lucide-preact'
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
  {
    name: 'RAG evaluation',
    title: 'RAG evaluation',
    summary:
      'Search a policy library, change the retrieval settings and trace a mistake to its source.',
    time: 10,
    icon: Files,
    component: Retrieval,
  },
  {
    name: 'Datasets & rubrics',
    title: 'Datasets & rubrics',
    summary:
      'Build a test sample and score each reply. Could polished wording hide an unsafe instruction?',
    time: 10,
    icon: ListChecks,
    component: Rubric,
  },
  {
    name: 'Human & AI judges',
    title: 'Judging the judge',
    summary:
      'Score four pairs of replies. Find out whether a model judge agrees with you and stays consistent.',
    time: 8,
    icon: Scale,
    component: Judge,
  },
  {
    name: 'Agents & tools',
    title: 'Agents & tools',
    summary:
      'Follow an agent through a shipment change. Can you trust a correct reply if the agent acted without permission?',
    time: 10,
    icon: Workflow,
    component: Agent,
  },
  {
    name: 'Feedback loop',
    title: 'The feedback loop',
    summary:
      'Turn a queue of support corrections into a regression suite. Which reports would you keep?',
    time: 10,
    icon: MessagesSquare,
    component: Feedback,
  },
  {
    name: 'Release readiness',
    title: 'Release readiness',
    summary:
      'The dispatch assistant is ready for a release review. Choose a build, defend your decision and set a stop rule.',
    time: 12,
    icon: ShieldCheck,
    component: Release,
  },
]
