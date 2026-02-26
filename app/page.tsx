'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { IoSend, IoChatbubbles, IoAdd, IoClose, IoChevronForward, IoMenu, IoSettingsSharp, IoTrash, IoSparkles } from 'react-icons/io5'
import { BsLayoutSidebar, BsStars, BsGrid, BsLightbulb, BsPalette, BsBarChart, BsClipboard2Check, BsArrowRepeat } from 'react-icons/bs'
import { HiOutlineSparkles } from 'react-icons/hi2'
import { RiRobot2Line } from 'react-icons/ri'

// ─── Constants ───────────────────────────────────────────────────────────────

const MANAGER_AGENT_ID = '699feff37bf6b852202383a3'

const THEME_VARS = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--card-foreground': '30 22% 14%',
  '--popover': '35 29% 90%',
  '--popover-foreground': '30 22% 14%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--secondary': '35 20% 88%',
  '--secondary-foreground': '30 22% 18%',
  '--accent': '43 75% 38%',
  '--accent-foreground': '35 29% 98%',
  '--destructive': '0 84% 60%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%',
  '--border': '27 61% 26%',
  '--input': '35 15% 75%',
  '--ring': '27 61% 26%',
} as React.CSSProperties

const STORAGE_KEY = 'laminateai-conversations'

const AGENTS_INFO = [
  { name: 'Conversation Manager', purpose: 'Routes messages to the right specialist' },
  { name: 'Project Setup Agent', purpose: 'Guides staging project creation' },
  { name: 'Prompt Engineering Agent', purpose: 'Crafts effective staging prompts' },
  { name: 'Technical Education Agent', purpose: 'Explains platform capabilities' },
  { name: 'Template Recommender Agent', purpose: 'Suggests staging templates' },
  { name: 'Results Refinement Agent', purpose: 'Iterates on staging outputs' },
  { name: 'Analytics Agent', purpose: 'Reports usage data and trends' },
]

const CAPABILITY_TILES = [
  { label: 'Project Setup', icon: 'clipboard', starter: 'I want to set up a new virtual staging project for a modern living room.' },
  { label: 'Prompt Help', icon: 'lightbulb', starter: 'Can you help me write a better prompt for staging a luxury bedroom?' },
  { label: 'Learn Features', icon: 'stars', starter: 'What rendering options and formats does LaminateAI support?' },
  { label: 'Templates', icon: 'palette', starter: 'Recommend some staging templates for a contemporary condo listing.' },
  { label: 'Refine Results', icon: 'arrowrepeat', starter: 'My staging output looks too dark and the furniture feels oversized. How can I fix it?' },
  { label: 'Analytics', icon: 'barchart', starter: 'Show me my usage statistics and project history.' },
]

// ─── Types ───────────────────────────────────────────────────────────────────

interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: string
  routedTo?: string
  suggestions?: string[]
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: string
  topicBadge?: string
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

function buildSampleConversations(): Conversation[] {
  const now = Date.now()
  return [
    {
      id: 'sample-1',
      title: 'Modern Living Room Setup',
      messages: [
        { id: 's1m1', role: 'user', content: 'I need to stage a modern living room for a downtown condo listing.', timestamp: new Date(now - 3600000 * 2).toISOString() },
        { id: 's1m2', role: 'agent', content: "Great choice! Let me help you set up a virtual staging project for a modern living room. Here are a few questions to get started:\n\n**Room Details:**\n- What are the approximate dimensions of the living room?\n- Is it an open-concept layout or a separate room?\n\n**Style Preferences:**\n- Do you prefer *minimalist*, *mid-century modern*, or *contemporary* styling?\n- Any specific color palette in mind?\n\n**Target Audience:**\n- Who is the target buyer demographic (young professionals, families, etc.)?", timestamp: new Date(now - 3600000 * 2 + 15000).toISOString(), routedTo: 'Project Setup Agent', suggestions: ['Go with minimalist style', 'Show me template options first', 'The room is about 400 sq ft'] },
        { id: 's1m3', role: 'user', content: 'Go with minimalist style, about 400 sq ft, targeting young professionals.', timestamp: new Date(now - 3600000 + 30000).toISOString() },
        { id: 's1m4', role: 'agent', content: "Excellent selections! Here is your project configuration so far:\n\n## Project Summary\n- **Room Type:** Living Room\n- **Style:** Minimalist Modern\n- **Dimensions:** ~400 sq ft\n- **Target Audience:** Young Professionals\n- **Furniture Density:** Medium-low (minimalist approach)\n\nFor a minimalist staging, I recommend:\n1. A clean-line sofa in neutral tones\n2. Minimal accent pieces (one statement art piece)\n3. Warm wood or light oak coffee table\n4. Subtle greenery with a single potted plant\n\nWould you like me to recommend specific templates, or shall we refine the color scheme first?", timestamp: new Date(now - 3600000 + 45000).toISOString(), routedTo: 'Project Setup Agent', suggestions: ['Recommend templates for this setup', 'Let me adjust the color scheme', 'Add a home office corner'] },
      ],
      createdAt: new Date(now - 3600000 * 2).toISOString(),
      topicBadge: 'Project Setup',
    },
    {
      id: 'sample-2',
      title: 'Staging Prompt Optimization',
      messages: [
        { id: 's2m1', role: 'user', content: 'Help me write a better prompt for staging a luxury bedroom.', timestamp: new Date(now - 86400000).toISOString() },
        { id: 's2m2', role: 'agent', content: "Here are some tips for crafting an effective luxury bedroom staging prompt:\n\n### Best Practices\n- **Be specific about materials:** mention velvet, marble, brass, silk\n- **Define the mood:** serene, opulent, cozy-elegant\n- **Include lighting cues:** ambient, warm, diffused natural light\n\n### Suggested Prompt\n> *Stage a spacious master bedroom in a luxury penthouse. Use a king-size upholstered bed with a tufted velvet headboard in deep navy. Add champagne gold accent pillows, a marble-topped nightstand, soft ambient lighting from wall sconces, and floor-to-ceiling sheer curtains. The palette should be navy, ivory, and gold. Style: contemporary luxury.*\n\n### Tips\n1. Always specify bed size and headboard style\n2. Mention 2-3 accent materials for richness\n3. Include lighting direction for realistic renders\n4. State the overall color palette explicitly", timestamp: new Date(now - 86400000 + 20000).toISOString(), routedTo: 'Prompt Engineering Agent', suggestions: ['Refine this prompt further', 'Try a different style direction', 'Generate with this prompt'] },
      ],
      createdAt: new Date(now - 86400000).toISOString(),
      topicBadge: 'Prompt Help',
    },
    {
      id: 'sample-3',
      title: 'Usage Analytics Check',
      messages: [
        { id: 's3m1', role: 'user', content: 'Show me my usage statistics and project history.', timestamp: new Date(now - 172800000).toISOString() },
        { id: 's3m2', role: 'agent', content: "Here is a summary of your recent platform activity:\n\n## Usage Overview\n- **Total Projects:** 14 staging projects created\n- **This Month:** 5 projects (up 25% from last month)\n- **Most Popular Style:** Mid-Century Modern (6 projects)\n\n## Credit Usage\n- **Credits Used:** 42 of 100\n- **Average per Project:** 3 credits\n- **Remaining:** 58 credits\n\n## Recommendations\nBased on your activity trends, you are on track to use approximately 60 credits this billing cycle. Consider upgrading to the Professional plan if you expect higher volume.\n\nYour most successful renders have been living room stagings with natural lighting presets.", timestamp: new Date(now - 172800000 + 12000).toISOString(), routedTo: 'Analytics Agent', suggestions: ['Show credit usage details', 'Compare to last month', 'Export my project history'] },
      ],
      createdAt: new Date(now - 172800000).toISOString(),
      topicBadge: 'Analytics',
    },
  ]
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const diff = now - new Date(dateStr).getTime()
  if (Number.isNaN(diff) || diff < 0) return ''
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) {
    const mins = Math.floor(diff / 60000)
    return `${mins} min${mins > 1 ? 's' : ''} ago`
  }
  if (diff < 86400000) {
    const hrs = Math.floor(diff / 3600000)
    return `${hrs} hr${hrs > 1 ? 's' : ''} ago`
  }
  const days = Math.floor(diff / 86400000)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return new Date(dateStr).toLocaleDateString()
}

function formatTimestamp(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

// ─── Markdown Renderer ──────────────────────────────────────────────────────

function formatInline(text: string): React.ReactNode {
  const boldParts = text.split(/\*\*(.*?)\*\*/g)
  if (boldParts.length > 1) {
    return boldParts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-semibold">{processItalicAndCode(part)}</strong>
      }
      return <React.Fragment key={i}>{processItalicAndCode(part)}</React.Fragment>
    })
  }
  return processItalicAndCode(text)
}

function processItalicAndCode(text: string): React.ReactNode {
  const codeParts = text.split(/`([^`]+)`/g)
  if (codeParts.length > 1) {
    return codeParts.map((part, i) => {
      if (i % 2 === 1) {
        return <code key={i} className="px-1.5 py-0.5 rounded text-xs font-mono" style={{ background: 'hsl(35 15% 85%)' }}>{part}</code>
      }
      return <React.Fragment key={i}>{processItalic(part)}</React.Fragment>
    })
  }
  return processItalic(text)
}

function processItalic(text: string): React.ReactNode {
  const italicParts = text.split(/\*([^*]+)\*/g)
  if (italicParts.length > 1) {
    return italicParts.map((part, i) => {
      if (i % 2 === 1) {
        return <em key={i} className="italic">{part}</em>
      }
      return <React.Fragment key={i}>{part}</React.Fragment>
    })
  }
  return text
}

function renderMarkdown(text: string): React.ReactNode {
  if (!text) return null
  return (
    <div className="space-y-1.5" style={{ lineHeight: '1.65', letterSpacing: '0.01em' }}>
      {text.split('\n').map((line, i) => {
        const trimmed = line.trim()
        if (trimmed.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif">{formatInline(trimmed.slice(4))}</h4>
        if (trimmed.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif">{formatInline(trimmed.slice(3))}</h3>
        if (trimmed.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif">{formatInline(trimmed.slice(2))}</h2>
        if (trimmed.startsWith('> ')) return <blockquote key={i} className="pl-3 border-l-2 italic text-sm opacity-90" style={{ borderColor: 'hsl(27 61% 26%)' }}>{formatInline(trimmed.slice(2))}</blockquote>
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(trimmed.slice(2))}</li>
        if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(trimmed.replace(/^\d+\.\s/, ''))}</li>
        if (!trimmed) return <div key={i} className="h-1.5" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ─── CapabilityIcon ──────────────────────────────────────────────────────────

function CapabilityIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'clipboard': return <BsClipboard2Check className="w-6 h-6" />
    case 'lightbulb': return <BsLightbulb className="w-6 h-6" />
    case 'stars': return <BsStars className="w-6 h-6" />
    case 'palette': return <BsPalette className="w-6 h-6" />
    case 'arrowrepeat': return <BsArrowRepeat className="w-6 h-6" />
    case 'barchart': return <BsBarChart className="w-6 h-6" />
    default: return <BsGrid className="w-6 h-6" />
  }
}

// ─── TypingIndicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 px-1 py-2">
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(27 61% 26%)', color: 'hsl(35 29% 98%)' }}>
        <RiRobot2Line className="w-4 h-4" />
      </div>
      <div className="rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5" style={{ background: 'hsl(35 29% 92%)' }}>
        <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30 20% 45%)', animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30 20% 45%)', animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'hsl(30 20% 45%)', animationDelay: '300ms' }} />
      </div>
    </div>
  )
}

// ─── WelcomeCard ─────────────────────────────────────────────────────────────

function WelcomeCard({ onTileClick }: { onTileClick: (starter: string) => void }) {
  return (
    <div className="flex-1 flex items-center justify-center p-6 h-full">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-3 flex justify-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'hsl(27 61% 26%)', color: 'hsl(35 29% 98%)' }}>
            <HiOutlineSparkles className="w-7 h-7" />
          </div>
        </div>
        <h1 className="text-2xl font-bold font-serif mb-2" style={{ color: 'hsl(30 22% 14%)' }}>Welcome to LaminateAI</h1>
        <p className="text-sm mb-8 max-w-md mx-auto" style={{ color: 'hsl(30 20% 45%)', lineHeight: '1.65' }}>
          I can help you set up staging projects, recommend templates, refine results, explain features, or check your usage stats.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-lg mx-auto">
          {CAPABILITY_TILES.map((tile) => (
            <button
              key={tile.label}
              onClick={() => onTileClick(tile.starter)}
              className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-200 hover:scale-[1.03] hover:shadow-md cursor-pointer border"
              style={{ background: 'hsl(35 29% 92%)', borderColor: 'hsl(35 20% 85%)', color: 'hsl(30 22% 14%)' }}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(27 61% 26% / 0.1)', color: 'hsl(27 61% 26%)' }}>
                <CapabilityIcon icon={tile.icon} />
              </div>
              <span className="text-xs font-medium" style={{ letterSpacing: '0.01em' }}>{tile.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── AgentStatusPanel ────────────────────────────────────────────────────────

function AgentStatusPanel({ activeAgentName, isVisible, onClose }: { activeAgentName: string | null; isVisible: boolean; onClose: () => void }) {
  if (!isVisible) return null
  return (
    <div className="absolute right-4 top-14 w-72 rounded-xl shadow-xl border z-50 overflow-hidden" style={{ background: 'hsl(35 29% 95%)', borderColor: 'hsl(35 20% 85%)' }}>
      <div className="flex items-center justify-between p-3 border-b" style={{ borderColor: 'hsl(35 20% 85%)' }}>
        <h3 className="text-sm font-semibold font-serif" style={{ color: 'hsl(30 22% 14%)' }}>Agent Network</h3>
        <button onClick={onClose} className="p-1 rounded-lg transition-colors hover:opacity-70">
          <IoClose className="w-4 h-4" style={{ color: 'hsl(30 20% 45%)' }} />
        </button>
      </div>
      <div className="p-2 max-h-72 overflow-y-auto">
        {AGENTS_INFO.map((agent, idx) => {
          const isActive = activeAgentName !== null && agent.name.toLowerCase().includes(activeAgentName.toLowerCase().split(' ')[0] ?? '')
          return (
            <div key={idx} className="flex items-center gap-2.5 p-2 rounded-lg text-xs" style={{ background: isActive ? 'hsl(27 61% 26% / 0.08)' : 'transparent' }}>
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: isActive ? 'hsl(43 75% 38%)' : 'hsl(35 15% 75%)' }} />
              <div className="min-w-0">
                <div className="font-medium truncate" style={{ color: 'hsl(30 22% 14%)' }}>{agent.name}</div>
                <div className="truncate" style={{ color: 'hsl(30 20% 45%)' }}>{agent.purpose}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(35 29% 95%)', color: 'hsl(30 22% 14%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(30 20% 45%)' }}>{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-90" style={{ background: 'hsl(27 61% 26%)', color: 'hsl(35 29% 98%)' }}>
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Main Page Component ─────────────────────────────────────────────────────

export default function Page() {
  // ── State ────────────────────────────────────────────────────────────────
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [inputValue, setInputValue] = useState('')
  const [showAgentPanel, setShowAgentPanel] = useState(false)
  const [activeAgentName, setActiveAgentName] = useState<string | null>(null)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // ── Refs ─────────────────────────────────────────────────────────────────
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const userIdRef = useRef<string>('')
  const sessionMapRef = useRef<Record<string, string>>({})
  const sampleConversationsRef = useRef<Conversation[]>([])

  // ── Derived ──────────────────────────────────────────────────────────────
  const displayConversations = sampleDataOn && conversations.length === 0 ? sampleConversationsRef.current : conversations
  const activeConversation = displayConversations.find(c => c.id === activeConversationId) ?? null
  const messages = activeConversation?.messages ?? []

  // ── Init ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    setIsMounted(true)
    userIdRef.current = 'user-' + generateId()
    sampleConversationsRef.current = buildSampleConversations()

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed)
          setActiveConversationId(parsed[0]?.id ?? null)
        }
      }
    } catch {
      // ignore parse errors
    }

    const handleResize = () => {
      if (window.innerWidth < 768) setSidebarOpen(false)
      else setSidebarOpen(true)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // ── Persist to localStorage ──────────────────────────────────────────────
  useEffect(() => {
    if (!isMounted) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    } catch {
      // ignore
    }
  }, [conversations, isMounted])

  // ── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isLoading])

  // ── Auto-resize textarea ──────────────────────────────────────────────────
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [inputValue])

  // ── Conversation management ──────────────────────────────────────────────
  const createNewConversation = useCallback((): string => {
    const newId = generateId()
    const newConv: Conversation = {
      id: newId,
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    }
    sessionMapRef.current[newId] = 'session-' + generateId()
    setConversations(prev => [newConv, ...prev])
    setActiveConversationId(newId)
    setInputValue('')
    if (typeof window !== 'undefined' && window.innerWidth < 768) setSidebarOpen(false)
    return newId
  }, [])

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => {
      const remaining = prev.filter(c => c.id !== id)
      return remaining
    })
    setActiveConversationId(prev => {
      if (prev === id) {
        const remaining = conversations.filter(c => c.id !== id)
        return remaining.length > 0 ? remaining[0].id : null
      }
      return prev
    })
  }, [conversations])

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id)
    if (typeof window !== 'undefined' && window.innerWidth < 768) setSidebarOpen(false)
  }, [])

  // ── Send message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    let convId = activeConversationId

    // If no active real conversation, create one
    const isSampleActive = sampleDataOn && sampleConversationsRef.current.some(s => s.id === convId)
    if (!convId || isSampleActive || !conversations.some(c => c.id === convId)) {
      const newId = generateId()
      const newConv: Conversation = {
        id: newId,
        title: 'New Conversation',
        messages: [],
        createdAt: new Date().toISOString(),
      }
      sessionMapRef.current[newId] = 'session-' + generateId()
      setConversations(prev => [newConv, ...prev])
      convId = newId
      setActiveConversationId(newId)
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    }

    const currentConvId = convId

    setConversations(prev => prev.map(c => {
      if (c.id !== currentConvId) return c
      const isFirst = c.messages.length === 0
      return {
        ...c,
        title: isFirst ? trimmed.slice(0, 60) + (trimmed.length > 60 ? '...' : '') : c.title,
        messages: [...c.messages, userMsg],
      }
    }))

    setInputValue('')
    setIsLoading(true)
    setActiveAgentName('Conversation Manager')

    if (!sessionMapRef.current[currentConvId]) {
      sessionMapRef.current[currentConvId] = 'session-' + generateId()
    }

    try {
      const result = await callAIAgent(trimmed, MANAGER_AGENT_ID, {
        user_id: userIdRef.current,
        session_id: sessionMapRef.current[currentConvId],
      })

      let responseText = ''
      let routedTo = ''
      let suggestions: string[] = []

      if (result?.success) {
        const data = result?.response?.result

        if (data && typeof data === 'object' && !Array.isArray(data)) {
          responseText = typeof data.response === 'string' ? data.response : ''
          if (!responseText && typeof data.text === 'string') responseText = data.text
          if (!responseText && typeof data.message === 'string') responseText = data.message

          routedTo = typeof data.routed_to === 'string' ? data.routed_to : ''

          if (Array.isArray(data.follow_up_suggestions)) {
            suggestions = data.follow_up_suggestions.filter((s: unknown) => typeof s === 'string')
          }
        } else if (typeof data === 'string') {
          responseText = data
        }

        if (!responseText && result?.response?.message) {
          responseText = result.response.message
        }
      } else {
        responseText = result?.error ?? result?.response?.message ?? 'Something went wrong. Please try again.'
      }

      if (!responseText) {
        responseText = 'I received your message but could not format a response. Please try again.'
      }

      let topicBadge = ''
      if (routedTo) {
        const lower = routedTo.toLowerCase()
        if (lower.includes('project') || lower.includes('setup')) topicBadge = 'Project Setup'
        else if (lower.includes('prompt') || lower.includes('engineering')) topicBadge = 'Prompt Help'
        else if (lower.includes('technical') || lower.includes('education') || lower.includes('feature')) topicBadge = 'Learn Features'
        else if (lower.includes('template') || lower.includes('recommend')) topicBadge = 'Templates'
        else if (lower.includes('refine') || lower.includes('refinement') || lower.includes('result')) topicBadge = 'Refine Results'
        else if (lower.includes('analytics') || lower.includes('usage') || lower.includes('stats')) topicBadge = 'Analytics'
        else topicBadge = routedTo
      }

      if (routedTo) {
        setActiveAgentName(routedTo)
      }

      const agentMsg: Message = {
        id: generateId(),
        role: 'agent',
        content: responseText,
        timestamp: new Date().toISOString(),
        routedTo: routedTo || undefined,
        suggestions: suggestions.length > 0 ? suggestions : undefined,
      }

      setConversations(prev => prev.map(c => {
        if (c.id !== currentConvId) return c
        return {
          ...c,
          topicBadge: topicBadge || c.topicBadge,
          messages: [...c.messages, agentMsg],
        }
      }))
    } catch {
      const errorMsg: Message = {
        id: generateId(),
        role: 'agent',
        content: 'Something went wrong. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setConversations(prev => prev.map(c => {
        if (c.id !== currentConvId) return c
        return { ...c, messages: [...c.messages, errorMsg] }
      }))
    } finally {
      setIsLoading(false)
      setActiveAgentName(null)
    }
  }, [activeConversationId, isLoading, sampleDataOn, conversations])

  // ── Key handler ──────────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(inputValue)
    }
  }, [inputValue, sendMessage])

  // ── Handle tile click (welcome screen) ──────────────────────────────────
  const handleTileClick = useCallback((starter: string) => {
    setInputValue(starter)
    // Create conversation and send message
    const newId = generateId()
    const newConv: Conversation = {
      id: newId,
      title: 'New Conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    }
    sessionMapRef.current[newId] = 'session-' + generateId()
    setConversations(prev => [newConv, ...prev])
    setActiveConversationId(newId)

    // Use setTimeout to let state settle before sending
    setTimeout(() => {
      sendMessage(starter)
    }, 50)
  }, [sendMessage])

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <InlineErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen h-screen flex overflow-hidden font-sans" >
        {/* ── Mobile overlay ─────────────────────────────────────────── */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 z-30"
            style={{ background: 'rgba(0,0,0,0.3)' }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ────────────────────────────────────────────────── */}
        <aside
          className={`fixed md:relative z-40 h-full flex flex-col transition-all duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:-translate-x-full'}`}
          style={{
            background: 'hsl(35 25% 90%)',
            borderRight: '1px solid hsl(35 20% 85%)',
            width: '280px',
            minWidth: '280px',
          }}
        >
          <div className="flex flex-col h-full overflow-hidden">
            {/* Sidebar header */}
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'hsl(35 20% 85%)' }}>
              <div className="flex items-center gap-2">
                <IoSparkles className="w-5 h-5" style={{ color: 'hsl(43 75% 38%)' }} />
                <span className="font-serif font-bold text-base" style={{ color: 'hsl(30 22% 14%)', letterSpacing: '0.01em' }}>LaminateAI</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg transition-colors hover:opacity-70">
                <BsLayoutSidebar className="w-4 h-4" style={{ color: 'hsl(30 20% 45%)' }} />
              </button>
            </div>

            {/* New conversation button */}
            <div className="p-3">
              <button
                onClick={() => createNewConversation()}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:shadow-md"
                style={{ background: 'hsl(27 61% 26%)', color: 'hsl(35 29% 98%)' }}
              >
                <IoAdd className="w-4 h-4" />
                New Conversation
              </button>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto px-2 pb-3">
              {displayConversations.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <IoChatbubbles className="w-8 h-8 mx-auto mb-2 opacity-30" style={{ color: 'hsl(30 20% 45%)' }} />
                  <p className="text-xs" style={{ color: 'hsl(30 20% 45%)' }}>No conversations yet.</p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(30 20% 45%)' }}>Start one using the button above.</p>
                </div>
              ) : (
                displayConversations.map(conv => {
                  const isActive = conv.id === activeConversationId
                  const isSample = sampleConversationsRef.current.some(s => s.id === conv.id)
                  return (
                    <button
                      key={conv.id}
                      onClick={() => selectConversation(conv.id)}
                      className="w-full text-left p-3 rounded-xl mb-1 transition-all duration-150 group relative"
                      style={{
                        background: isActive ? 'hsl(35 29% 95%)' : 'transparent',
                        borderLeft: isActive ? '3px solid hsl(27 61% 26%)' : '3px solid transparent',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate" style={{ color: 'hsl(30 22% 14%)' }}>
                            {conv.title}
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs" style={{ color: 'hsl(30 20% 45%)' }}>
                              {isMounted ? relativeTime(conv.createdAt) : ''}
                            </span>
                            {conv.topicBadge && (
                              <span className="text-xs px-1.5 py-0.5 rounded-md truncate max-w-[100px]" style={{ background: 'hsl(27 61% 26% / 0.1)', color: 'hsl(27 61% 26%)', fontSize: '10px' }}>
                                {conv.topicBadge}
                              </span>
                            )}
                          </div>
                        </div>
                        {!isSample && (
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id) }}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded-lg transition-opacity hover:opacity-70 flex-shrink-0"
                            style={{ color: 'hsl(0 84% 60%)' }}
                            aria-label="Delete conversation"
                          >
                            <IoTrash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </button>
                  )
                })
              )}
            </div>

            {/* Sample Data Toggle */}
            <div className="p-3 border-t" style={{ borderColor: 'hsl(35 20% 85%)' }}>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-medium" style={{ color: 'hsl(30 20% 45%)' }}>Sample Data</span>
                <div
                  className="relative w-9 h-5 rounded-full cursor-pointer transition-colors"
                  style={{ background: sampleDataOn ? 'hsl(27 61% 26%)' : 'hsl(35 15% 75%)' }}
                  onClick={() => {
                    const next = !sampleDataOn
                    setSampleDataOn(next)
                    if (next && conversations.length === 0) {
                      setActiveConversationId(sampleConversationsRef.current[0]?.id ?? null)
                    }
                    if (!next && sampleConversationsRef.current.some(s => s.id === activeConversationId)) {
                      setActiveConversationId(conversations.length > 0 ? conversations[0].id : null)
                    }
                  }}
                >
                  <div
                    className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
                    style={{ left: sampleDataOn ? 'calc(100% - 18px)' : '2px' }}
                  />
                </div>
              </label>
            </div>
          </div>
        </aside>

        {/* ── Main Chat Panel ────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative" style={{ background: 'hsl(35 29% 95%)' }}>
          {/* Header */}
          <header className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0 relative" style={{ borderColor: 'hsl(35 20% 85%)', background: 'hsl(35 29% 95%)' }}>
            <div className="flex items-center gap-3 min-w-0">
              {!sidebarOpen && (
                <button onClick={() => setSidebarOpen(true)} className="p-1.5 rounded-lg transition-colors hover:opacity-70 flex-shrink-0">
                  <IoMenu className="w-5 h-5" style={{ color: 'hsl(30 22% 14%)' }} />
                </button>
              )}
              {!sidebarOpen && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <IoSparkles className="w-5 h-5" style={{ color: 'hsl(43 75% 38%)' }} />
                  <span className="font-serif font-bold text-base" style={{ color: 'hsl(30 22% 14%)' }}>LaminateAI</span>
                </div>
              )}
              {activeConversation && (
                <div className="flex items-center gap-2 min-w-0">
                  {!sidebarOpen && <span className="text-sm opacity-30" style={{ color: 'hsl(30 20% 45%)' }}>|</span>}
                  <span className="text-sm font-medium truncate max-w-[180px] md:max-w-[400px]" style={{ color: 'hsl(30 22% 14%)' }}>
                    {activeConversation.title}
                  </span>
                  {activeConversation.topicBadge && (
                    <span className="text-xs px-2 py-0.5 rounded-md hidden sm:inline-block flex-shrink-0" style={{ background: 'hsl(27 61% 26% / 0.1)', color: 'hsl(27 61% 26%)' }}>
                      {activeConversation.topicBadge}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              {activeAgentName && isLoading && (
                <span className="text-xs px-2 py-1 rounded-lg mr-2 hidden sm:inline-flex items-center gap-1.5 animate-pulse flex-shrink-0" style={{ background: 'hsl(43 75% 38% / 0.15)', color: 'hsl(43 75% 38%)' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(43 75% 38%)' }} />
                  {activeAgentName}
                </span>
              )}
              <button onClick={() => setShowAgentPanel(prev => !prev)} className="p-2 rounded-lg transition-colors hover:opacity-70" aria-label="Agent settings">
                <IoSettingsSharp className="w-5 h-5" style={{ color: 'hsl(30 20% 45%)' }} />
              </button>
            </div>
            <AgentStatusPanel activeAgentName={activeAgentName} isVisible={showAgentPanel} onClose={() => setShowAgentPanel(false)} />
          </header>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto">
            {messages.length === 0 && !isLoading ? (
              <WelcomeCard onTileClick={handleTileClick} />
            ) : (
              <div className="max-w-3xl mx-auto px-4 py-4">
                {messages.map((msg, idx) => {
                  const isUser = msg.role === 'user'
                  return (
                    <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
                      {!isUser && (
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 mr-2.5" style={{ background: 'hsl(27 61% 26%)', color: 'hsl(35 29% 98%)' }}>
                          <RiRobot2Line className="w-4 h-4" />
                        </div>
                      )}
                      <div className={`max-w-[85%] md:max-w-[75%]`}>
                        <div
                          className={`rounded-2xl px-4 py-3 ${isUser ? 'rounded-br-sm' : 'rounded-tl-sm'}`}
                          style={{
                            background: isUser ? 'hsl(27 61% 26%)' : 'hsl(35 29% 92%)',
                            color: isUser ? 'hsl(35 29% 98%)' : 'hsl(30 22% 14%)',
                          }}
                        >
                          {isUser ? (
                            <p className="text-sm whitespace-pre-wrap" style={{ lineHeight: '1.65' }}>{msg.content}</p>
                          ) : (
                            renderMarkdown(msg.content)
                          )}
                        </div>
                        {/* Meta row */}
                        <div className={`flex items-center gap-2 mt-1 px-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-xs" style={{ color: 'hsl(30 20% 45%)', fontSize: '10px' }}>
                            {isMounted ? formatTimestamp(msg.timestamp) : ''}
                          </span>
                          {!isUser && msg.routedTo && (
                            <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'hsl(27 61% 26% / 0.08)', color: 'hsl(27 61% 26%)', fontSize: '10px' }}>
                              via {msg.routedTo}
                            </span>
                          )}
                        </div>
                        {/* Suggestion chips - only on the last agent message */}
                        {!isUser && Array.isArray(msg.suggestions) && msg.suggestions.length > 0 && idx === messages.length - 1 && (
                          <div className="flex flex-wrap gap-2 mt-2.5 px-1">
                            {msg.suggestions.map((suggestion, sIdx) => (
                              <button
                                key={sIdx}
                                onClick={() => sendMessage(suggestion)}
                                disabled={isLoading}
                                className="text-xs px-3 py-1.5 rounded-full border transition-all duration-200 hover:shadow-sm hover:scale-[1.02] disabled:opacity-50"
                                style={{ background: 'hsl(35 20% 88%)', borderColor: 'hsl(35 20% 85%)', color: 'hsl(30 22% 18%)' }}
                              >
                                <IoChevronForward className="w-3 h-3 inline-block mr-1 opacity-50" />
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="flex-shrink-0 border-t px-4 py-3" style={{ borderColor: 'hsl(35 20% 85%)', background: 'hsl(35 29% 95%)' }}>
            <div className="max-w-3xl mx-auto">
              <div className="flex items-end gap-2 rounded-2xl border px-3 py-2 transition-all duration-200" style={{ background: 'hsl(35 29% 92%)', borderColor: 'hsl(35 20% 85%)' }}>
                <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe your staging project..."
                  disabled={isLoading}
                  rows={1}
                  className="flex-1 bg-transparent resize-none outline-none text-sm"
                  style={{
                    color: 'hsl(30 22% 14%)',
                    lineHeight: '1.65',
                    maxHeight: '160px',
                    minHeight: '24px',
                  }}
                />
                <button
                  onClick={() => sendMessage(inputValue)}
                  disabled={isLoading || !inputValue.trim()}
                  className="p-2 rounded-xl transition-all duration-200 disabled:opacity-30 hover:opacity-90 flex-shrink-0 mb-0.5"
                  style={{
                    background: inputValue.trim() && !isLoading ? 'hsl(27 61% 26%)' : 'hsl(35 15% 75%)',
                    color: 'hsl(35 29% 98%)',
                  }}
                  aria-label="Send message"
                >
                  {isLoading ? (
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <IoSend className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-center mt-2 text-xs" style={{ color: 'hsl(30 20% 45%)', fontSize: '10px' }}>
                LaminateAI routes your messages to specialist agents for the best response.
              </p>
            </div>
          </div>
        </main>
      </div>
    </InlineErrorBoundary>
  )
}
