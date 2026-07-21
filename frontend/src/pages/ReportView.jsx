import { useState } from 'react'
import { Card, Row, Col, Button, Space, Typography, Tag, Divider } from 'antd'
import { PlusOutlined, UnorderedListOutlined, UserOutlined, PrinterOutlined } from '@ant-design/icons'
import DiagnosisBanner from '../components/results/DiagnosisBanner'
import MetricsGrid from '../components/results/MetricsGrid'
import MeasurementsTable from '../components/results/MeasurementsTable'
import FrameViewer from '../components/results/FrameViewer'
import GIFViewer from '../components/results/GIFViewer'
import { DIAG_CONFIG, MEASUREMENTS, fmtDate } from '../constants'
import { useTheme } from '../context/ThemeContext'

const { Text, Title } = Typography

// ── Helpers ────────────────────────────────────────────────────────────────────
function fmtVal(val, unit) {
  if (val == null) return 'N/A'
  return `${val.toFixed(2)} ${unit}`
}
function statusLabel(val, check) {
  if (val == null) return 'N/A'
  if (!check) return '—'
  return check(val) ? 'Normal' : 'Abnormal'
}

// ── EF Breakdown (screen only) ─────────────────────────────────────────────────
function EFBreakdown({ measurements: m, isDark }) {
  const textMain        = isDark ? '#f1f5f9' : '#111827'
  const textSub         = isDark ? '#94a3b8' : '#6b7280'
  const blockPrimBg     = isDark ? 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(99,102,241,0.08))' : 'linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 100%)'
  const blockPrimBorder = isDark ? 'rgba(129,140,248,0.4)' : '#c7d2fe'
  const blockPrimTop    = isDark ? '#818cf8' : '#4f46e5'
  const blockSecBg      = isDark ? 'rgba(255,255,255,0.03)' : '#fafafa'
  const blockSecBorder  = isDark ? '#334155' : '#e2e8f0'
  const blockSecTop     = isDark ? '#334155' : '#cbd5e1'

  const items = [
    { label: 'Biplane Simpson', value: m.ef_biplane, note: 'Segmentation-based — clinical standard', primary: false },
    { label: 'CNN Model',       value: m.ef_cnn,     note: 'Deep learning from raw video sequence',  primary: false, nullable: true },
    { label: 'Final Ensemble',  value: m.ef_final,   note: 'Average of both methods',                primary: true },
  ]

  return (
    <Row gutter={14}>
      {items.map(item => (
        <Col span={8} key={item.label}>
          <div style={{
            textAlign: 'center',
            padding: '18px 14px',
            background: item.primary ? blockPrimBg : blockSecBg,
            border: `1px solid ${item.primary ? blockPrimBorder : blockSecBorder}`,
            borderTop: `3px solid ${item.primary ? blockPrimTop : blockSecTop}`,
            borderRadius: 8,
          }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: textSub, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10 }}>
              {item.label}
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: item.primary ? (isDark ? '#818cf8' : '#4f46e5') : textMain, letterSpacing: -1 }}>
              {item.value != null
                ? <>{item.value.toFixed(1)}<span style={{ fontSize: 18, fontWeight: 600, letterSpacing: 0 }}>%</span></>
                : <span style={{ fontSize: 22, color: isDark ? '#4b5563' : '#cbd5e1' }}>N/A</span>}
            </div>
            <div style={{ fontSize: 11, color: textSub, marginTop: 8, lineHeight: 1.5 }}>{item.note}</div>
            {item.nullable && item.value == null && (
              <div style={{ fontSize: 11, color: '#fa8c16', marginTop: 6, fontWeight: 600 }}>Sequence &lt; 48 frames</div>
            )}
          </div>
        </Col>
      ))}
    </Row>
  )
}

// ── Medical Print Report (print-only) ─────────────────────────────────────────
function MedicalPrintReport({ report }) {
  const [logoFailed, setLogoFailed] = useState(false)
  const { measurements: m, visualizations: viz, diagnosis, ef_final, job_id, generated_at, patient_name, patient_id } = report
  const cfg = DIAG_CONFIG[diagnosis] || DIAG_CONFIG['Normal']

  const printDate = generated_at
    ? new Date(generated_at).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—'
  const printTime = generated_at
    ? new Date(generated_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    : '—'

  return (
    <div className="medical-print-report">

      {/* ══════════════════ HOSPITAL HEADER ══════════════════ */}
      <div className="mpr-header">
        <div className="mpr-header-left">
          {!logoFailed ? (
            <img 
              src="/logo.png" 
              alt="CardioVision" 
              className="mpr-logo" 
              onError={() => setLogoFailed(true)} 
              style={{ height: '72px', width: '72px', objectFit: 'contain', display: 'block' }}
            />
          ) : (
            <div className="mpr-text-logo">
              <span className="mpr-logo-icon">♥</span>
              <span className="mpr-logo-text">CARDIO<span style={{ color: '#e74c3c' }}>VISION</span></span>
            </div>
          )}
        </div>
        <div className="mpr-header-center">
          <div className="mpr-facility-name">CARDIOCARE ADVANCED IMAGING CENTER</div>
          <div className="mpr-report-title">ECHOCARDIOGRAPHY ANALYSIS REPORT</div>
        </div>
        <div className="mpr-header-right">
          <div><strong>Job ID:</strong> {job_id ? job_id.substring(0, 8) : '—'}</div>
          <div><strong>Report Date:</strong> {printDate}</div>
        </div>
      </div>

      {/* ══════════════════ PATIENT DEMOGRAPHICS ══════════════════ */}
      <div className="mpr-patient-block">
        <div className="mpr-patient-grid">
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Patient Name:</span>
            <span className="mpr-cell-val" style={{ fontWeight: 'bold' }}>{patient_name || 'Anonymous'}</span>
          </div>
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Patient ID:</span>
            <span className="mpr-cell-val">{patient_id || 'N/A'}</span>
          </div>
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Study Date:</span>
            <span className="mpr-cell-val">{printDate} {printTime}</span>
          </div>
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Age / Gender:</span>
            <span className="mpr-cell-val">________ / ________</span>
          </div>
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Ref. Physician:</span>
            <span className="mpr-cell-val">_______________________</span>
          </div>
          <div className="mpr-patient-cell">
            <span className="mpr-cell-label">Study Type:</span>
            <span className="mpr-cell-val">2D Echocardiography (4CH + 2CH)</span>
          </div>
        </div>
      </div>

      {/* ══════════════════ EXECUTIVE FINDINGS DASHBOARD ══════════════════ */}
      <div className="mpr-dashboard">
        <div className="mpr-ef-card">
          <div className="mpr-ef-title">Final Ensemble EF</div>
          <div className="mpr-ef-value">
            {ef_final != null ? `${ef_final.toFixed(1)}` : 'N/A'}
            <span className="mpr-ef-unit">%</span>
          </div>
          <div className={`mpr-ef-status-badge ${ef_final != null && ef_final >= 55 ? 'status-normal' : 'status-abnormal'}`}>
            {ef_final != null && ef_final >= 55 ? 'Normal Function' : 'Systolic Dysfunction'}
          </div>
        </div>
        <div className="mpr-impression-card">
          <div className="mpr-impression-title">CLINICAL IMPRESSION / INTERPRETATION</div>
          <div className="mpr-impression-body">
            <p>
              Echocardiographic evaluation demonstrates a <strong>{cfg.title || diagnosis}</strong> with a
              calculated final ensemble Ejection Fraction of <strong>{ef_final != null ? `${ef_final.toFixed(1)}%` : 'N/A'}</strong>.
            </p>
            <p style={{ marginTop: '5px' }}>
              {cfg.subtitle} {diagnosis !== 'Normal'
                ? 'Clinical correlation with symptoms, patient history, and secondary diagnostic measures is highly recommended.'
                : 'Findings are within normal physiological thresholds based on automated segmentations.'}
            </p>
          </div>
        </div>
      </div>

      {/* ══════════════════ DATA QUANTIFICATION TABLE ══════════════════ */}
      <div className="mpr-section-header-title">Quantitative Measurements</div>
      <table className="mpr-data-table">
        <thead>
          <tr>
            <th style={{ width: '40%' }}>Parameter Name</th>
            <th style={{ textAlign: 'center', width: '20%' }}>Measured Value</th>
            <th style={{ textAlign: 'center', width: '20%' }}>Reference Range</th>
            <th style={{ textAlign: 'center', width: '20%' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {MEASUREMENTS.map((def, i) => {
            const val = m[def.key]
            const status = statusLabel(val, def.check)
            const isAbnormal = status === 'Abnormal'
            const highlightRow = def.key === 'la_ef_pct' && isAbnormal
            return (
              <tr key={def.key} className={`${i % 2 === 1 ? 'zebra-row' : ''} ${highlightRow ? 'mpr-row-highlight' : ''}`}>
                <td className="mpr-td-param">
                  {def.label}
                  {def.primary && <span className="mpr-primary-badge"> *</span>}
                </td>
                <td className="mpr-td-val">{fmtVal(val, def.unit)}</td>
                <td className="mpr-td-range">{def.range}</td>
                <td className={`mpr-td-status ${isAbnormal ? 'mpr-status-abnormal' : 'mpr-status-normal'}`}>
                  <span className="mpr-status-dot"></span>
                  {status}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="mpr-table-note">* Primary clinical metric &nbsp;|&nbsp; ED Frame: #{m.ed_frame_index} &nbsp;|&nbsp; ES Frame: #{m.es_frame_index}</div>

      {/* ══════════════════ DIAGNOSTIC IMAGING PLATE ══════════════════ */}
      {viz && (viz.ed_overlay || viz.es_overlay) && (
        <div className="mpr-imaging-plate-section">
          <div className="mpr-section-header-title">Diagnostic Imaging Plate</div>
          <div className="mpr-imaging-plate">
            {viz.ed_overlay && (
              <div className="mpr-plate-cell">
                <img src={viz.ed_overlay} alt="End-Diastole" className="mpr-plate-img" />
                <div className="mpr-plate-caption">End-Diastole (ED) Phase Segmentations</div>
              </div>
            )}
            {viz.es_overlay && (
              <div className="mpr-plate-cell">
                <img src={viz.es_overlay} alt="End-Systole" className="mpr-plate-img" />
                <div className="mpr-plate-caption">End-Systole (ES) Phase Segmentations</div>
              </div>
            )}
          </div>
          <div className="mpr-plate-legend">
            Left Ventricle Contour (Blue) &nbsp;|&nbsp; Myocardium Contour (Green) &nbsp;|&nbsp; Left Atrium Contour (Red)
          </div>
        </div>
      )}

      {/* ══════════════════ PROFESSIONAL FOOTER ══════════════════ */}
      <div className="mpr-footer">
        <p className="mpr-disclaimer-text">
          <strong>Legal Disclaimer:</strong> CardioVision AI is an automated clinical support tool. All quantitative results, classifications, and structural segmentations must be reviewed, validated, and signed by a certified cardiologist prior to therapeutic planning or clinical decision-making.
        </p>
        <div className="mpr-signature-row">
          <div className="mpr-signature-block">
            <div className="mpr-signature-line" />
            <div className="mpr-signature-label">Reporting Sonographer / Technician</div>
            <div className="mpr-signature-date">Date: ________________________</div>
          </div>
          <div className="mpr-stamp-box">
            <div className="mpr-stamp-placeholder">Cardiologist Stamp</div>
          </div>
          <div className="mpr-signature-block">
            <div className="mpr-signature-line" />
            <div className="mpr-signature-label">Consultant Cardiologist Signature</div>
            <div className="mpr-signature-date">Date: ________________________</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Report View ───────────────────────────────────────────────────────────
export default function ReportView({ report, onNewAnalysis, onViewHistory }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const textMain   = isDark ? '#f1f5f9' : '#111827'
  const cardBg     = isDark ? '#1e293b' : '#ffffff'
  const cardBorder = isDark ? '#334155' : '#e2e8f0'
  const cardShadow = isDark ? '0 2px 10px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.06)'

  const { measurements: m, visualizations: viz, diagnosis, ef_final, job_id, generated_at, patient_name, patient_id } = report

  const sharedCardStyle = {
    boxShadow: cardShadow,
    borderRadius: 12,
    border: `1px solid ${cardBorder}`,
    background: cardBg,
  }

  return (
    <div className="report-print-container">
      {/* ── PRINT ONLY: Self-contained medical document ────────────────────── */}
      <MedicalPrintReport report={report} />

      {/* ── SCREEN ONLY: Dashboard-style web view ──────────────────────────── */}
      <div className="screen-only fade-in-up">
        {/* Page header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          marginBottom: 22, flexWrap: 'wrap', gap: 12,
        }}>
          <div>
            <Title level={5} style={{ margin: '0 0 8px', color: textMain, letterSpacing: -0.2 }}>Analysis Report</Title>
            <Space size={6} wrap>
              {patient_name && (
                <Tag icon={<UserOutlined />} style={{ fontSize: 12, borderRadius: 20, padding: '2px 10px', fontWeight: 500 }}>
                  {patient_name}
                </Tag>
              )}
              {patient_id && (
                <Tag color="geekblue" style={{ fontSize: 12, borderRadius: 20, padding: '2px 10px' }}>
                  ID: {patient_id}
                </Tag>
              )}
              <span className="job-id-code">Job {job_id.substring(0, 8)}…</span>
              <Text type="secondary" style={{ fontSize: 12 }}>{fmtDate(generated_at)}</Text>
            </Space>
          </div>
          <Space>
            <Button icon={<UnorderedListOutlined />} onClick={onViewHistory} style={{ borderRadius: 8 }}>
              Study History
            </Button>
            <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}
              style={{ borderRadius: 8, fontWeight: 600, background: isDark ? 'linear-gradient(135deg,#60a5fa,#2563eb)' : 'linear-gradient(135deg,#2563eb,#1d4ed8)', border: 'none' }}>
              Generate Report
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={onNewAnalysis}
              style={{ borderRadius: 8, fontWeight: 600, background: isDark ? 'linear-gradient(135deg,#6366f1,#a855f7)' : 'linear-gradient(135deg,#4f46e5,#7c3aed)', border: 'none' }}>
              New Analysis
            </Button>
          </Space>
        </div>

        <DiagnosisBanner diagnosis={diagnosis} efFinal={ef_final} />
        <MetricsGrid measurements={m} />

        {/* Clinical measurements */}
        <Card
          bordered={false}
          style={{ ...sharedCardStyle, marginBottom: 16 }}
          title={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <span style={{ fontWeight: 700, color: textMain }}>Clinical Measurements</span>
              <Space size={6}>
                <Tag style={{ fontSize: 11, borderRadius: 20 }}>ED Frame #{m.ed_frame_index}</Tag>
                <Tag style={{ fontSize: 11, borderRadius: 20 }}>ES Frame #{m.es_frame_index}</Tag>
              </Space>
            </div>
          }
        >
          <MeasurementsTable measurements={m} />
        </Card>

        {/* Frames + GIF */}
        <Row gutter={14} style={{ marginBottom: 16 }}>
          <Col span={15}>
            <Card
              bordered={false}
              title={<span style={{ fontWeight: 700, color: textMain }}>Cardiac Cycle Frames</span>}
              style={{ ...sharedCardStyle, height: '100%' }}
            >
              <FrameViewer visualizations={viz} />
            </Card>
          </Col>
          <Col span={9}>
            <Card
              bordered={false}
              title={<span style={{ fontWeight: 700, color: textMain }}>Cycle Animation</span>}
              style={{ ...sharedCardStyle, height: '100%' }}
            >
              <GIFViewer visualizations={viz} />
            </Card>
          </Col>
        </Row>

        {/* EF Breakdown */}
        <Card
          bordered={false}
          title={<span style={{ fontWeight: 700, color: textMain }}>Ejection Fraction Breakdown</span>}
          style={sharedCardStyle}
        >
          <EFBreakdown measurements={m} isDark={isDark} />
          <Divider style={{ margin: '18px 0 10px', borderColor: isDark ? '#334155' : '#e2e8f0' }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            The ensemble combines biplane Simpson (segmentation) and deep learning model outputs for maximum accuracy.
            If the sequence has &lt;48 frames, only the biplane method is used.
          </Text>
        </Card>
      </div>
    </div>
  )
}
