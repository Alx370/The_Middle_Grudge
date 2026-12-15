import { useEffect, useRef } from 'react'
import soundtrack from '../assets/Middle Finger Sanjou OST.mp3'

function Soundtrack() {
  const audioRef = useRef(null)

  useEffect(() => {
    const audio = audioRef.current
    audio.volume = 0.3

    function stopListening() {
      document.removeEventListener('click', playMusic)
      document.removeEventListener('keydown', playMusic)
    }

    async function playMusic() {
      try {
        await audio.play()
      } catch (error) {
        // If autoplay is blocked, try again on the next interaction.
        if (error.name === 'NotAllowedError') return
        console.warn('Could not play the soundtrack', error)
      }
      stopListening()
    }

    document.addEventListener('click', playMusic)
    document.addEventListener('keydown', playMusic)
    playMusic()

    return stopListening
  }, [])

  return <audio ref={audioRef} src={soundtrack} loop />
}

export default Soundtrack
