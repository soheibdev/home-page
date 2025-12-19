import React, { useState, useEffect } from 'react'
import { Home, Briefcase, User, Building2, LogOut, Menu, X } from 'lucide-react'
import { LandingPage } from './components/LandingPage'
import { AuthPage } from './components/AuthPage'
import { StudentDashboard } from './components/StudentDashboard'
import { OpportunityFeed } from './components/OpportunityFeed'
import { CompanyDashboard } from './components/CompanyDashboard'
import { supabase, API_BASE, getAuthHeaders } from '../lib/supabase'

type Page = 'landing' | 'auth' | 'dashboard' | 'opportunities' | 'company'

interface UserProfile {
  id: string
  full_name: string
  email: string
  role: 'student' | 'company'
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing')
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    checkAuth()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user)
        fetchProfile()
      } else {
        setUser(null)
        setProfile(null)
        setCurrentPage('landing')
      }
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUser(session.user)
        await fetchProfile()
      }
    } catch (error) {
      console.error('Error checking auth:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchProfile = async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`${API_BASE}/auth/me`, { headers })
      if (res.ok) {
        const data = await res.json()
        setProfile(data.profile)
        
        // Navigate to appropriate dashboard
        if (data.profile.role === 'student') {
          setCurrentPage('dashboard')
        } else if (data.profile.role === 'company') {
          setCurrentPage('company')
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setCurrentPage('landing')
  }

  const renderNavigation = () => {
    if (!user || !profile) return null

    const studentNav = [
      { id: 'dashboard' as Page, icon: Home, label: 'Dashboard' },
      { id: 'opportunities' as Page, icon: Briefcase, label: 'Opportunities' }
    ]

    const companyNav = [
      { id: 'company' as Page, icon: Building2, label: 'Dashboard' }
    ]

    const navItems = profile.role === 'student' ? studentNav : companyNav

    return (
      <nav className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <span className="text-white font-bold text-xl">U</span>
              </div>
              <span className="text-xl font-bold">uflow</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                      currentPage === item.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                )
              })}
            </div>

            {/* User Menu */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-muted/50">
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">{profile.full_name}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-destructive/10 text-destructive transition-all"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-muted"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2 border-t border-border">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentPage(item.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-all ${
                      currentPage === item.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                )
              })}
              <div className="pt-2 border-t border-border mt-2">
                <div className="px-4 py-2 text-sm text-muted-foreground">
                  {profile.full_name}
                </div>
                <button
                  onClick={() => {
                    handleSignOut()
                    setMobileMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 rounded-xl hover:bg-destructive/10 text-destructive transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>
    )
  }

  const renderContent = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onGetStarted={() => setCurrentPage('auth')} />
      case 'auth':
        return <AuthPage onAuthSuccess={() => fetchProfile()} />
      case 'dashboard':
        return <StudentDashboard />
      case 'opportunities':
        return <OpportunityFeed />
      case 'company':
        return <CompanyDashboard />
      default:
        return <LandingPage onGetStarted={() => setCurrentPage('auth')} />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mx-auto animate-pulse">
            <span className="text-white font-bold text-2xl">U</span>
          </div>
          <p className="text-muted-foreground">Loading uflow...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {renderNavigation()}
      {renderContent()}
    </div>
  )
}
