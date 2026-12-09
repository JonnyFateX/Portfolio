const solvedEl = document.getElementById("solved")
const toggleEl = document.getElementById("solved-toggle")
const lines = Array.from(solvedEl.querySelectorAll(".s-line"))
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
const narrow = window.matchMedia("(max-width: 759px)")

const CHAR_MS = 18
const LINE_GAP_MS = 240
const FADE_GAP_MS = 420

function timeLines(){
    let delay = 200
    lines.forEach(line => {
        const chars = line.textContent.trim().length
        const duration = narrow.matches ? 500 : Math.max(chars * CHAR_MS, 250)
        line.style.setProperty("--n", chars)
        line.style.setProperty("--dur", duration + "ms")
        line.style.setProperty("--delay", delay + "ms")
        delay += narrow.matches ? FADE_GAP_MS : duration + LINE_GAP_MS
    })
}

function setLabel(text, pressed){
    toggleEl.textContent = text
    toggleEl.setAttribute("aria-pressed", String(pressed))
}

function start(){
    solvedEl.classList.remove("is-running", "is-paused")
    void solvedEl.offsetWidth // restart the animations
    solvedEl.classList.add("is-running")
    setLabel("Pause", false)
}

if(!reducedMotion.matches){
    timeLines()
    solvedEl.classList.add("is-armed")

    const observer = new IntersectionObserver(entries => {
        if(entries[0].isIntersecting){
            start()
            observer.disconnect()
        }
    }, { threshold: 0.4 })
    observer.observe(solvedEl)

    lines[lines.length - 1].addEventListener("animationend", () => {
        solvedEl.classList.remove("is-paused")
        setLabel("Replay", false)
    })

    toggleEl.addEventListener("click", () => {
        if(toggleEl.textContent === "Replay" || !solvedEl.classList.contains("is-running")){
            start()
            return
        }
        const paused = solvedEl.classList.toggle("is-paused")
        setLabel(paused ? "Resume" : "Pause", paused)
    })

    narrow.addEventListener("change", timeLines)
}
