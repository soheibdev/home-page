import React, { useState, useEffect } from 'react'
import { CheckCircle2, Circle, Sparkles, TrendingUp, Target } from 'lucide-react'
import { API_BASE, getAuthHeaders } from '../../lib/supabase'

interface Task {
  id: string
  type: string
  title: string
  description: string
  completed: boolean
  matchScore?: number
}

interface DailyPlan {
  date: string
  mood: number
  tasks: Task[]
  profile: {
    expertise: string
    skills: string[]
    interests: string[]
  }
}

export function StudentDashboard() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null)
  const [dailyPlan, setDailyPlan] = useState<DailyPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [moodNote, setMoodNote] = useState('')

  const moods = [
    { score: 5, emoji: '😊', label: 'Great', color: 'from-emerald-400 to-emerald-300' },
    { score: 4, emoji: '🙂', label: 'Good', color: 'from-green-400 to-green-300' },
    { score: 3, emoji: '😐', label: 'Okay', color: 'from-yellow-400 to-yellow-300' },
    { score: 2, emoji: '😕', label: 'Meh', color: 'from-orange-400 to-orange-300' },
    { score: 1, emoji: '😔', label: 'Tough', color: 'from-red-400 to-red-300' }
  ]

  useEffect(() => {
    fetchDailyPlan()
  }, [])

  const fetchDailyPlan = async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`${API_BASE}/student/today`, { headers })
      if (res.ok) {
        const data = await res.json()
        setDailyPlan(data)
        setSelectedMood(data.mood)
      }
    } catch (error) {
      console.error('Error fetching daily plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const submitMoodCheckin = async (mood: number) => {
    try {
      const headers = await getAuthHeaders()
      await fetch(`${API_BASE}/student/checkin`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ mood_score: mood, note: moodNote })
      })
      setSelectedMood(mood)
      fetchDailyPlan()
    } catch (error) {
      console.error('Error submitting mood check-in:', error)
    }
  }

  const toggleTask = (taskId: string) => {
    if (!dailyPlan) return
    setDailyPlan({
      ...dailyPlan,
      tasks: dailyPlan.tasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">Loading your daily flow...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Your Daily Flow</h1>
            <p className="text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">{dailyPlan?.profile.expertise || 'Intermediate'}</span>
          </div>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mood Selector - Top Left */}
          <div className="lg:col-span-1 bg-card rounded-3xl p-8 border border-border shadow-lg backdrop-blur-sm">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="text-2xl">🌤️</span>
              How are you feeling?
            </h2>
            <div className="space-y-3">
              {moods.map((mood) => (
                <button
                  key={mood.score}
                  onClick={() => submitMoodCheckin(mood.score)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border-2 ${
                    selectedMood === mood.score
                      ? 'border-primary bg-primary/5 scale-105'
                      : 'border-transparent bg-muted/50 hover:bg-muted hover:scale-102'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${mood.color} flex items-center justify-center text-2xl`}>
                    {mood.emoji}
                  </div>
                  <span className="font-medium">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Daily Plan - Main Section */}
          <div className="lg:col-span-2 bg-card rounded-3xl p-8 border border-border shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Your Daily Plan</h2>
            </div>
            <div className="space-y-4">
              {dailyPlan?.tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="group flex items-start gap-4 p-5 rounded-2xl bg-muted/30 hover:bg-muted/50 border border-border/50 hover:border-primary/30 transition-all cursor-pointer"
                >
                  <div className="mt-0.5">
                    {task.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className={`font-semibold ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                        {task.title}
                      </h3>
                      {task.matchScore && (
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                          {task.matchScore}% match
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Progress - Sidebar */}
          <div className="lg:col-span-1 bg-gradient-to-br from-primary/10 to-accent/20 rounded-3xl p-8 border border-border shadow-lg backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <Target className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Your Skills</h3>
            </div>
            <div className="space-y-3">
              {dailyPlan?.profile.skills.slice(0, 5).map((skill, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{skill}</span>
                    <span className="text-muted-foreground">{60 + index * 10}%</span>
                  </div>
                  <div className="h-2 bg-white/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all"
                      style={{ width: `${60 + index * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="lg:col-span-2 bg-card rounded-3xl p-8 border border-border shadow-lg backdrop-blur-sm">
            <h3 className="font-semibold mb-4">Your Interests</h3>
            <div className="flex flex-wrap gap-2">
              {dailyPlan?.profile.interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-4 py-2 rounded-full bg-accent/50 text-accent-foreground text-sm font-medium border border-border/50"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
