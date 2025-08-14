'use client'

import { useState, useEffect } from 'react'

interface TypingTextProps {
  text: string
  className?: string
  speed?: number
  startDelay?: number
}

const TypingText = ({ 
  text, 
  className = '', 
  speed = 80, // milliseconds per character (natural human typing pace)
  startDelay = 0 
}: TypingTextProps) => {
  const [displayedText, setDisplayedText] = useState(text) // Start with full text for SSR
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isClient, setIsClient] = useState(false)

  // Only run animation on client side
  useEffect(() => {
    setIsClient(true)
    setDisplayedText('') // Reset for animation
    setCurrentIndex(0)
  }, [])

  useEffect(() => {
    if (!isClient) return // Skip on server

    if (startDelay > 0) {
      const delayTimer = setTimeout(() => {
        setCurrentIndex(0)
      }, startDelay)
      
      return () => clearTimeout(delayTimer)
    }
  }, [startDelay, isClient])

  useEffect(() => {
    if (!isClient) return // Skip on server

    if (currentIndex < text.length) {
      // Add some natural variation to typing speed
      const variation = Math.random() * 40 - 20 // -20ms to +20ms variation
      const actualSpeed = Math.max(speed + variation, 30) // minimum 30ms
      
      // Pause longer after punctuation for natural feel
      const currentChar = text[currentIndex]
      const isPunctuation = /[.!?,:;]/.test(currentChar)
      const pauseMultiplier = isPunctuation ? 2.5 : 1
      
      const timer = setTimeout(() => {
        setDisplayedText(text.slice(0, currentIndex + 1))
        setCurrentIndex(currentIndex + 1)
      }, actualSpeed * pauseMultiplier)

      return () => clearTimeout(timer)
    }
  }, [currentIndex, text, speed, isClient])

  // Show static text on server, animated on client
  if (!isClient) {
    return <span className={className}>{text}</span>
  }

  return (
    <span className={className}>
      {displayedText}
      {currentIndex < text.length && (
        <span className="animate-pulse">|</span>
      )}
    </span>
  )
}

export { TypingText }