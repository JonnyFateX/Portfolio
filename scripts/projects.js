const listEl = document.getElementById("work-list")
const items = Array.from(listEl.querySelectorAll(".work-item"))
const floatEl = document.getElementById("work-float")
const floatCardEl = document.getElementById("work-float-card")
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")

// Sections use transform for their reveal, which would trap a fixed element inside them.
document.body.appendChild(floatEl)

// 8x8 drawing of Nony solved on the nonogram board
const NONY = [
    "..#..#..",
    ".######.",
    ".#.##.#.",
    "########",
    ".######.",
    ".#....#.",
    "..####..",
    "........",
]

function lineClues(cells){
    const clues = []
    let run = 0
    for(const on of cells){
        if(on){
            run++
        }else if(run){
            clues.push(run)
            run = 0
        }
    }
    if(run) clues.push(run)
    return clues.length ? clues : [0]
}

function fillNony(root){
    const rows = NONY.map(row => [...row].map(ch => ch === "#"))
    const cols = rows[0].map((_, c) => rows.map(row => row[c]))
    const grid = root.querySelector(".nony-grid")
    const top = root.querySelector(".nony-clues-top")
    const left = root.querySelector(".nony-clues-left")

    cols.forEach(col => {
        const span = document.createElement("span")
        span.innerHTML = lineClues(col).join("<br>")
        top.appendChild(span)
    })
    rows.forEach(row => {
        const span = document.createElement("span")
        span.textContent = lineClues(row).join(" ")
        left.appendChild(span)
    })
    rows.forEach((row, r) => {
        row.forEach((on, c) => {
            const cell = document.createElement("span")
            cell.className = on ? "nony-cell on" : "nony-cell off"
            cell.style.setProperty("--d", r + c)
            grid.appendChild(cell)
        })
    })
}

function buildPreview(key){
    const template = document.getElementById("preview-" + key)
    const node = template.content.firstElementChild.cloneNode(true)
    if(key === "nony"){
        fillNony(node)
    }else if(key === "shipcrate"){
        node.querySelectorAll(".t-line").forEach((line, i) => line.style.setProperty("--i", i))
    }
    return node
}

function renderSlot(item){
    const slot = item.querySelector(".work-detail-preview")
    if(slot.hasAttribute("data-static")) return
    slot.replaceChildren(buildPreview(item.dataset.preview))
}

/* accordion: one project open at a time */
function setOpen(item, open){
    item.classList.toggle("is-open", open)
    item.querySelector(".work-row").setAttribute("aria-expanded", String(open))
    if(open) renderSlot(item)
}

items.forEach(item => {
    renderSlot(item)
    item.querySelector(".work-row").addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open")
        items.forEach(other => {
            if(other !== item && other.classList.contains("is-open")) setOpen(other, false)
        })
        setOpen(item, willOpen)
        if(willOpen) hideFloat()
    })
})

/* links elsewhere on the page (the about terminal) open a project and scroll to it */
document.addEventListener("click", event => {
    const link = event.target.closest("[data-open-project]")
    if(!link) return
    const item = items.find(it => it.dataset.preview === link.dataset.openProject)
    if(!item) return
    event.preventDefault()
    items.forEach(other => {
        if(other !== item && other.classList.contains("is-open")) setOpen(other, false)
    })
    if(!item.classList.contains("is-open")) setOpen(item, true)
    item.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" })
    item.querySelector(".work-row").focus({ preventScroll: true })
})

/* floating preview that trails the cursor */
const FLOAT_WIDTH = 320
const OFFSET = 28
let currentKey = null
let target = { x: 0, y: 0 }
let pos = { x: 0, y: 0 }
let rafId = null

function placeFor(clientX, clientY){
    const height = FLOAT_WIDTH * 0.75
    let x = clientX + OFFSET
    if(x + FLOAT_WIDTH > window.innerWidth - 16){
        x = clientX - OFFSET - FLOAT_WIDTH
    }
    const y = Math.min(Math.max(clientY - height / 2, 16), window.innerHeight - height - 16)
    return { x, y }
}

function tick(){
    const ease = reducedMotion.matches ? 1 : 0.16
    pos.x += (target.x - pos.x) * ease
    pos.y += (target.y - pos.y) * ease
    floatEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
    if(Math.abs(target.x - pos.x) > 0.3 || Math.abs(target.y - pos.y) > 0.3){
        rafId = requestAnimationFrame(tick)
    }else{
        rafId = null
    }
}

function moveFloat(event){
    target = placeFor(event.clientX, event.clientY)
    if(!rafId) rafId = requestAnimationFrame(tick)
}

function showFloat(item, event){
    const key = item.dataset.preview
    if(!floatEl.classList.contains("is-visible")){
        // appear at the cursor instead of sliding in from the last spot
        target = placeFor(event.clientX, event.clientY)
        pos = { ...target }
        floatEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
    }
    if(key !== currentKey){
        currentKey = key
        floatCardEl.replaceChildren(buildPreview(key))
    }
    floatEl.classList.add("is-visible")
}

function hideFloat(){
    floatEl.classList.remove("is-visible")
}

items.forEach(item => {
    const row = item.querySelector(".work-row")
    row.addEventListener("pointerenter", event => {
        if(!finePointer.matches || item.classList.contains("is-open")) return
        showFloat(item, event)
    })
    row.addEventListener("pointermove", event => {
        if(!finePointer.matches || item.classList.contains("is-open")) return
        moveFloat(event)
    })
    row.addEventListener("pointerleave", hideFloat)
})

window.addEventListener("scroll", hideFloat, { passive: true })
