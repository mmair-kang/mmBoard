'use client'
// 수정: Auto — 2026-12-19 14:40 (영양제 복용 체크 위젯)

import BiotechRoundedIcon from '@mui/icons-material/BiotechRounded'
import GrassRoundedIcon from '@mui/icons-material/GrassRounded'
import MedicationRoundedIcon from '@mui/icons-material/MedicationRounded'
import WbSunnyRoundedIcon from '@mui/icons-material/WbSunnyRounded'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import type { ElementType } from 'react'
import { useCallback, useEffect, useState } from 'react'

type Supplement = {
  id: string
  name: string
  color: string
  Icon: ElementType
}

const SUPPLEMENTS: Supplement[] = [
  { id: 'probiotics', name: '유산균', color: '#f97316', Icon: BiotechRoundedIcon },
  { id: 'vitaminC', name: '비타민C', color: '#ef4444', Icon: MedicationRoundedIcon },
  { id: 'psyllium', name: '차전자피', color: '#16a34a', Icon: GrassRoundedIcon },
  { id: 'vitaminDK2', name: '비타민D+K2', color: '#38bdf8', Icon: WbSunnyRoundedIcon },
]

const STORAGE_KEY = 'mmBoard.supplementChecks'

type Stored = { date: string; taken: string[] }

function todayKey() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

/** 저장된 값이 오늘 날짜가 아니면 자동으로 초기화(빈 배열) */
function loadTakenToday(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Stored
    if (parsed.date !== todayKey() || !Array.isArray(parsed.taken)) return []
    return parsed.taken
  } catch {
    return []
  }
}

function saveTaken(taken: string[]) {
  try {
    const data: Stored = { date: todayKey(), taken }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // 저장 실패는 무시
  }
}

export function SupplementWidget() {
  const [taken, setTaken] = useState<string[]>([])

  const refresh = useCallback(() => setTaken(loadTakenToday()), [])

  useEffect(() => {
    refresh()
    // 날짜가 바뀌면(자정 경과·앱 복귀) 자동 초기화
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', refresh)
    const timer = window.setInterval(refresh, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', refresh)
      window.clearInterval(timer)
    }
  }, [refresh])

  const toggle = (id: string) => {
    const current = loadTakenToday()
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
    saveTaken(next)
    setTaken(next)
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        borderColor: 'divider',
        bgcolor: (theme) =>
          alpha(theme.palette.grey[500], theme.palette.mode === 'dark' ? 0.1 : 0.03),
      }}
    >
      <Box sx={{ p: 0.65 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 0.6,
          }}
        >
          {SUPPLEMENTS.map(({ id, name, color, Icon }) => {
            const done = taken.includes(id)
            return (
              <Paper
                key={id}
                variant="outlined"
                role="button"
                tabIndex={0}
                aria-pressed={done}
                aria-label={`${name} ${done ? '복용 완료' : '미복용'}`}
                onClick={() => toggle(id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggle(id)
                  }
                }}
                sx={{
                  py: 0.7,
                  px: 0.3,
                  borderRadius: 1.5,
                  cursor: 'pointer',
                  userSelect: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0.3,
                  borderColor: done ? 'divider' : alpha(color, 0.5),
                  bgcolor: done ? 'action.disabledBackground' : alpha(color, 0.1),
                  opacity: done ? 0.55 : 1,
                  filter: done ? 'grayscale(1)' : 'none',
                  transition: 'all 0.15s ease',
                  '&:active': { transform: 'scale(0.96)' },
                }}
              >
                <Icon sx={{ fontSize: '1.5rem', color: done ? 'text.disabled' : color }} />
                <Typography
                  sx={{
                    fontSize: '0.66rem',
                    fontWeight: 800,
                    lineHeight: 1.15,
                    textAlign: 'center',
                    width: '100%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    color: done ? 'text.disabled' : 'text.primary',
                  }}
                >
                  {name}
                </Typography>
              </Paper>
            )
          })}
        </Box>
      </Box>
    </Paper>
  )
}
