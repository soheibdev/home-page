import React, { useState, useEffect } from 'react'
import { Building2, MapPin, Briefcase, Sparkles, ExternalLink } from 'lucide-react'
import { API_BASE, getAuthHeaders } from '../../lib/supabase'

interface Opportunity {
  id: string
  title: string
  company_name: string
  description: string
  type: string
  tags: string[]
  matchScore: number
  created_at: string
}

export function OpportunityFeed() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    fetchOpportunities()
  }, [])

  const fetchOpportunities = async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`${API_BASE}/opportunities`, { headers })
      if (res.ok) {
        const data = await res.json()
        setOpportunities(data.opportunities || [])
      }
    } catch (error) {
      console.error('Error fetching opportunities:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMatchColor = (score: number) => {
    if (score >= 85) return 'bg-primary/10 text-primary border-primary/20'
    if (score >= 70) return 'bg-chart-2/10 text-chart-2 border-chart-2/20'
    return 'bg-muted text-muted-foreground border-border'
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'job':
        return <Briefcase className="w-4 h-4" />
      case 'event':
        return <Sparkles className="w-4 h-4" />
      case 'challenge':
        return <Target className="w-4 h-4" />
      default:
        return <Briefcase className="w-4 h-4" />
    }
  }

  const filteredOpportunities = opportunities.filter(opp => {
    if (filter === 'all') return true
    return opp.type === filter
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">Finding opportunities for you...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Opportunities</h1>
          <p className="text-muted-foreground">Matched to your skills and interests</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'job', label: 'Jobs' },
            { id: 'event', label: 'Events' },
            { id: 'challenge', label: 'Challenges' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-muted hover:bg-muted/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Opportunity Cards */}
        <div className="space-y-4">
          {filteredOpportunities.length === 0 ? (
            <div className="bg-card rounded-3xl p-12 border border-border text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No opportunities yet</h3>
              <p className="text-muted-foreground">Check back soon for new matches!</p>
            </div>
          ) : (
            filteredOpportunities.map((opp) => (
              <div
                key={opp.id}
                className="bg-card rounded-3xl p-8 border border-border shadow-lg hover:shadow-xl transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-2xl font-semibold group-hover:text-primary transition-colors">
                        {opp.title}
                      </h2>
                      <div className={`px-4 py-1.5 rounded-full border text-sm font-medium ${getMatchColor(opp.matchScore)}`}>
                        {opp.matchScore}% match
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-4 h-4" />
                        {opp.company_name}
                      </div>
                      <div className="flex items-center gap-1.5 capitalize">
                        {getTypeIcon(opp.type)}
                        {opp.type}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground leading-relaxed mb-6">
                  {opp.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    {opp.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 rounded-full bg-accent/50 text-accent-foreground text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center gap-2 group">
                    Apply
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
