import { useState, useEffect } from 'react'
import { Card, Progress, Typography, Button } from 'antd'
import { CheckCircleFilled, LoadingOutlined, ClockCircleOutlined, HeartOutlined } from '@ant-design/icons'
import { STAGE_CONFIG, stageIndex } from '../../constants'
import { useTheme } from '../../context/ThemeContext'

const { Text, Title } = Typography

function StepIcon({ state, isDark }) {
  if (state === 'done')   return <CheckCircleFilled style={{ fontSize: 20, color: '#52c41a' }} />
  if (state === 'active') return <LoadingOutlined spin style={{ fontSize: 20, color: isDark ? '#818cf8' : '#4f46e5' }} />
  return <ClockCircleOutlined style={{ fontSize: 20, color: isDark ? '#334155' : '#e0e0e0' }} />
}

function useElapsed(active) {
  const [secs, setSecs] = useState(0)
  useEffect(() => {
    if (!active) return
    const start = Date.now()
    const iv = setInterval(() => setSecs(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(iv)
  }, [active])
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

export default function AnalysisProgress({ jobStatus, onCancel }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const si  = stageIndex(jobStatus?.stage)
  const pct = jobStatus?.progress_pct || 0
  const st  = jobStatus?.status
  const elapsed = useElapsed(st === 'running' || st === 'queued')

  const statusLabel =
    st === 'running' ? `${STAGE_CONFIG[si]?.label || 'Processing'}…`
    : st === 'queued' ? 'Queued — waiting for a free worker…'
    : 'Initializing pipeline…'

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', paddingTop: 20 }} className="fade-in-up">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: isDark ? 'linear-gradient(135deg,#6366f1 0%,#312e81 100%)' : 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: isDark ? '0 8px 28px rgba(99,102,241,0.3)' : '0 8px 28px rgba(79,70,229,0.25)',
        }} className="heartbeat-icon">
          <HeartOutlined style={{ color: '#fff', fontSize: 36 }} />
        </div>
        <Title level={4} style={{ margin: '0 0 6px', letterSpacing: -0.3, color: isDark ? '#f1f5f9' : '#111827' }}>
          Analyzing Echocardiography
        </Title>
        <Text type="secondary" style={{ fontSize: 13, color: isDark ? '#94a3b8' : '#6b7280' }}>
          AI pipeline is processing your study — this typically takes 30–120 seconds
        </Text>
      </div>

      {/* Progress card */}
      <Card
        bordered={false}
        style={{
          boxShadow: isDark ? '0 2px 12px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.08)',
          borderRadius: 14,
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
          marginBottom: 16,
          background: isDark ? '#1e293b' : '#ffffff',
        }}
        bodyStyle={{ padding: '24px 28px' }}
      >
        {/* Bar + label */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#e5e7eb' : '#374151' }}>{statusLabel}</Text>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Text type="secondary" style={{ fontSize: 12, color: isDark ? '#94a3b8' : '#6b7280' }}>⏱ {elapsed}</Text>
              <Text strong style={{ color: isDark ? '#818cf8' : '#4f46e5', fontSize: 15, fontWeight: 800 }}>{pct}%</Text>
            </div>
          </div>
          <Progress
            percent={pct}
            strokeColor={{ '0%': isDark ? '#818cf8' : '#4f46e5', '50%': isDark ? '#a78bfa' : '#7c3aed', '100%': '#52c41a' }}
            trailColor={isDark ? '#0f172a' : '#f8fafc'}
            strokeWidth={10}
            showInfo={false}
            strokeLinecap="round"
          />
        </div>

        {/* Stage steps */}
        <div>
          {STAGE_CONFIG.map((s, i) => {
            const done   = i < si
            const active = i === si && st === 'running'
            const state  = done ? 'done' : active ? 'active' : 'wait'
            const isLast = i === STAGE_CONFIG.length - 1

            return (
              <div key={s.key} style={{ display: 'flex', gap: 14 }}>
                {/* Icon + connector */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 24, flexShrink: 0 }}>
                  <StepIcon state={state} isDark={isDark} />
                  {!isLast && (
                    <div
                      className={`step-connector-line ${done ? 'done' : ''}`}
                      style={{ width: 2, flex: 1, minHeight: 14, margin: '3px 0', borderRadius: 2 }}
                    />
                  )}
                </div>
                {/* Content */}
                <div style={{ flex: 1, paddingTop: 1, paddingBottom: isLast ? 0 : 20 }}>
                  <div style={{
                    fontSize: 13, fontWeight: 600, lineHeight: 1.4,
                    color: done ? (isDark ? '#4ade80' : '#27ae60') : active ? (isDark ? '#818cf8' : '#4f46e5') : (isDark ? '#4b5563' : '#cbd5e1'),
                    marginBottom: active ? 4 : 0,
                  }}>
                    {s.label}
                    {done && (
                      <span style={{ fontSize: 10, color: isDark ? '#4ade80' : '#52c41a', marginLeft: 8, fontWeight: 400 }}>✓ Done</span>
                    )}
                  </div>
                  {active && (
                    <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.5, color: isDark ? '#94a3b8' : '#6b7280' }}>{s.desc}</Text>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div style={{ textAlign: 'center' }}>
        <Button
          onClick={onCancel}
          style={{ color: isDark ? '#94a3b8' : '#6b7280', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, borderRadius: 8, background: isDark ? '#1e293b' : '#ffffff' }}
          size="small"
        >
          Cancel &amp; Start Over
        </Button>
      </div>
    </div>
  )
}
