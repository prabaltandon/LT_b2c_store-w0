'use client'

import { useEffect } from 'react'

interface ConfettiPiece {
  id: number
  left: number
  delay: number
  duration: number
  color: string
}

export function Confetti() {
  useEffect(() => {
    // Create confetti pieces
    const confettiPieces: ConfettiPiece[] = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.2,
      duration: 2 + Math.random() * 1,
      color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 5)],
    }))

    const container = document.getElementById('confetti-container')
    if (!container) return

    // Create confetti elements
    confettiPieces.forEach((piece) => {
      const confetti = document.createElement('div')
      confetti.style.position = 'fixed'
      confetti.style.width = '8px'
      confetti.style.height = '8px'
      confetti.style.borderRadius = '50%'
      confetti.style.backgroundColor = piece.color
      confetti.style.left = `${piece.left}%`
      confetti.style.top = '-10px'
      confetti.style.pointerEvents = 'none'
      confetti.style.zIndex = '9999'
      confetti.style.animation = `fall ${piece.duration}s linear ${piece.delay}s forwards`
      
      container.appendChild(confetti)

      // Clean up after animation
      setTimeout(() => {
        confetti.remove()
      }, (piece.delay + piece.duration) * 1000)
    })
  }, [])

  return (
    <>
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
      <div id="confetti-container" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999 }} />
    </>
  )
}
