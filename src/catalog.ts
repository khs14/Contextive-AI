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
    pillar: 'safety',
    name: 'Kindred',
    area: 'Dating apps',
    icon: Heart,
    color: 'rose',
    desc: 'Prevent unwanted messages before they reach someone.',
    task: 'Classify',
  },
  {
    id: 'loop',
    pillar: 'safety',
    name: 'Loop',
    area: 'Social media',
    icon: MessagesSquare,
    color: 'sky',
    desc: 'Give people control over their multilingual feed.',
    task: 'Classify',
  },
  {
    id: 'tradewire',
    pillar: 'safety',
    name: 'Tradewire Desk',
    area: 'Misinformation in market news',
    icon: ChartNoAxesCombined,
    color: 'mint',
    desc: 'Flag unverified claims and mistranslations before they spread.',
    task: 'Reason',
  },
  {
    id: 'helphub',
    pillar: 'safety',
    name: 'HelpHub',
    area: 'Customer service',
    icon: Headphones,
    color: 'amber',
    desc: 'Protect support agents and improve their replies.',
    task: 'Rectify',
  },
  {
    id: 'dataforge',
    pillar: 'responsible',
    name: 'DataForge',
    area: 'Dataset cleaning',
    icon: Database,
    color: 'violet',
    desc: 'Find sensitive details and clean training data.',
    task: 'Rectify',
  },
  {
    id: 'evalbench',
    pillar: 'responsible',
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
export const pillars = [
  {
    id: 'safety',
    title: 'Internet safety',
    lead: 'Context-aware content moderation',
    desc: 'Stop harassment, unwanted sexual messages, hate, scams and misinformation without silencing ordinary conversation, in English, Hindi and Hinglish.',
    points: ['Holds harmful messages before delivery', 'Reads context, not just keywords', 'Protects support agents from abuse'],
  },
  {
    id: 'responsible',
    title: 'Responsible AI',
    lead: 'Explainable, fair, private, human-led',
    desc: 'Every decision is explained, people stay in charge, errors are measured per language, and privacy is protected by design. The same checks keep AI training data and chatbot answers safe.',
    points: ['Plain-language reasons for every action', 'Per-language fairness checks', 'Safe training data and chatbot release tests'],
  },
  {
    id: 'software',
    title: 'Dependable software',
    lead: 'Plug-in API and platform controls',
    desc: 'One API that a platform calls before delivering, publishing or releasing. Each platform sets its own policy, and every action is traceable.',
    points: ['Simple REST API and webhooks', 'Per-platform policy configuration', 'Audit-ready logs and exports'],
  },
] as const
export type Pillar = (typeof pillars)[number]['id']
