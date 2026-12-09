function callbackFunc(entries, observer)
{
  entries.forEach(entry => {
    const targetSection = entry.target
    if(entry.isIntersecting){
        targetSection.classList = "section section-visible"
    }
    
  })
}

const options = {
    root: null,
    rootMargin: '0px',
    threshold: 0.3,
}

const options2 = {
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
}

let projectsObserver = new IntersectionObserver(callbackFunc, options)
let restObservery = new IntersectionObserver(callbackFunc, options2)

restObservery.observe(document.getElementById('about'))
projectsObserver.observe(document.getElementById('projects'))
restObservery.observe(document.getElementById('contact'))

// highlight the nav link of the section on screen
const navLinks = Array.from(document.querySelectorAll("#menu-list .nav-link"))
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(!entry.isIntersecting) return
    navLinks.forEach(link => {
      link.classList.toggle("is-active", link.getAttribute("href") === "/#" + entry.target.id)
    })
  })
}, { rootMargin: "-45% 0px -45% 0px" })

;["main-section", "about", "projects", "contact"].forEach(id => navObserver.observe(document.getElementById(id)))
