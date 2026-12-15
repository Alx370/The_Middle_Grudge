import { useEffect, useRef, useState } from 'react'
import chapters from '../data/chapters.js'
import '../styles/Archive.css'

const opening = { title: 'The Book of Vengeance' }
const spreads = [opening, ...chapters]
const lastChapter = chapters.length

function Contents({ onSelect }) {
  return (
    <div className="book-contents">
      <h2>Contents</h2>
      <ol>
        {chapters.map((chapter, index) => (
          <li key={chapter.title}>
            <button onClick={() => onSelect(index + 1)}>
              {chapter.title}
              <span className="leader" />
              <span>{(index + 1) * 2 + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function ChapterPage({ page, first }) {
  return (
    <div className="chapter">
      {first ? <h1>{page.title}</h1> : <h2>{page.title}</h2>}
      {page.portrait && <img className="chapter-portrait" src={page.portrait} alt="" />}
      {page.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>
  )
}

function Archive() {
  // Spread 0 holds the title and contents. Each chapter fills the next two pages.
  const [current, setCurrent] = useState(0)
  const reader = useRef(null)
  const touchStart = useRef(null)

  function handleSwipe(event) {
    if (!touchStart.current) return
    const end = event.changedTouches[0]
    const x = end.clientX - touchStart.current.clientX
    const y = end.clientY - touchStart.current.clientY
    touchStart.current = null

    if (Math.abs(x) < 60 || Math.abs(y) > Math.abs(x)) return
    if (x < 0 && current < lastChapter) setCurrent(current + 1)
    if (x > 0 && current > 0) setCurrent(current - 1)
  }

  useEffect(() => {
    if (reader.current.getBoundingClientRect().top < 0) {
      reader.current.scrollIntoView()
    }
  }, [current])

  useEffect(() => {
    function turnPage(event) {
      if (event.key === 'ArrowLeft' && current > 0) setCurrent(current - 1)
      if (event.key === 'ArrowRight' && current < lastChapter) setCurrent(current + 1)
    }

    window.addEventListener('keydown', turnPage)
    return () => window.removeEventListener('keydown', turnPage)
  }, [current])

  return (
    <div className="archive-reader" ref={reader}>
      <div className="archive-bar">
        <a href="/">← Back to home</a>
        <span aria-live="polite">
          {current === 0 ? `${lastChapter} chapters` : `Chapter ${current} of ${lastChapter}`}
        </span>
      </div>

      <div
        className="book-cover"
        onTouchStart={event => {
          touchStart.current = event.touches.length === 1 ? event.touches[0] : null
        }}
        onTouchEnd={handleSwipe}
      >
        <div className="book-pages">
          {spreads.map((spread, index) => (
            <div
              key={spread.title}
              className={`book-spread ${index < current ? 'past' : ''}`}
              style={{ zIndex: spreads.length - index }}
              inert={index !== current}
            >
              <div
                className={`book-page left-page ${index > current ? 'turned' : ''}`}
                style={{ zIndex: index + 1 }}
              >
                <span className="running-title">The Middle</span>
                {index === 0 ? (
                  <div className="title-page">
                    <h1>The Book <em>of</em><br />Vengeance</h1>
                    <p>No slight forgotten.</p>
                  </div>
                ) : (
                  <ChapterPage page={spread} first />
                )}
                <span className="page-number">{index * 2 + 1}</span>
              </div>

              <div className="book-page right-page">
                <span className="running-title">Grudge Archive</span>
                {index === 0 ? (
                  <Contents onSelect={setCurrent} />
                ) : (
                  <ChapterPage page={spread.rightPage} />
                )}
                <span className="page-number">{index * 2 + 2}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <nav className="book-navigation" aria-label="Book navigation">
        <button disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          ← Previous
        </button>
        {current > 0 && <button onClick={() => setCurrent(0)}>Contents</button>}
        <button disabled={current === lastChapter} onClick={() => setCurrent(current + 1)}>
          Next →
        </button>
      </nav>
    </div>
  )
}

export default Archive
