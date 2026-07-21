import { useState } from 'react'
import { Segmented, Typography } from 'antd'

const { Text } = Typography

export default function GIFViewer({ visualizations: viz }) {
  const [tab, setTab] = useState('overlay')
  const src = tab === 'overlay' ? viz.overlay_gif : viz.original_gif
  // Rendered inside media-dark-bg which has a dark ultrasound container styling.

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <Segmented
          options={[
            { label: 'Segmentation Overlay', value: 'overlay' },
            { label: 'Raw Sequence', value: 'original' },
          ]}
          value={tab}
          onChange={setTab}
          size="small"
          block
        />
      </div>
      <div className="media-dark-bg">
        <img src={src} alt="Cardiac cycle animation" className="gif-frame" />
        <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 8, textAlign: 'center' }}>
          Full cardiac cycle · {tab === 'overlay' ? 'Segmentation overlay' : 'Raw ultrasound'}
        </div>
      </div>
    </div>
  )
}
