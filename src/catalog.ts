import {
  Heart,
  MessagesSquare,
  ChartNoAxesCombined,
  Headphones,
  Database,
  FlaskConical,
} from 'lucide-react'
export const domains = [
  {
    id: 'kindred',
    name: 'Kindred',
    area: 'Dating apps',
    icon: Heart,
    color: 'rose',
    desc: 'Prevent unwanted messages before they reach someone.',
    task: 'Classify',
  },
  {
    id: 'loop',
    name: 'Loop',
    area: 'Social media',
    icon: MessagesSquare,
    color: 'sky',
    desc: 'Give people control over their multilingual feed.',
    task: 'Classify',
  },
  {
    id: 'tradewire',
    name: 'Tradewire Desk',
    area: 'Market news',
    icon: ChartNoAxesCombined,
    color: 'mint',
    desc: 'Read the intent behind market-moving statements.',
    task: 'Reason',
  },
  {
    id: 'helphub',
    name: 'HelpHub',
    area: 'Customer service',
    icon: Headphones,
    color: 'amber',
    desc: 'Protect support agents and improve their replies.',
    task: 'Rectify',
  },
  {
    id: 'dataforge',
    name: 'DataForge',
    area: 'Dataset cleaning',
    icon: Database,
    color: 'violet',
    desc: 'Find sensitive details and clean training data.',
    task: 'Rectify',
  },
  {
    id: 'evalbench',
    name: 'EvalBench',
    area: 'Model evaluation',
    icon: FlaskConical,
    color: 'blue',
    desc: 'Test chatbot answers before they reach customers.',
    task: 'Rate',
  },
] as const
export type Domain = (typeof domains)[number]['id']
export const tasks = ['Classify', 'Reason', 'Rectify', 'Rate'] as const
export type Task = (typeof tasks)[number]
