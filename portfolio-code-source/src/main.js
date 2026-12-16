import './style.css'

const d = document
const root = d.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
root.classList.add('js')

/* ---- nom : les lettres arrivent une à une ---- */
const brand = d.getElementById('brand')
if (brand && !reduce) {
  let i = 0
  const wrap = (node) => {
    ;[...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = d.createDocumentFragment()
        for (const c of n.textContent) {
          const s = d.createElement('span')
          s.className = 'ch'
          s.style.setProperty('--i', i++)
          s.textContent = c
          s.setAttribute('aria-hidden', 'true')
          frag.appendChild(s)
        }
        n.replaceWith(frag)
      }
    })
  }
  wrap(brand)
}

/* ---- date, année, horloge ---- */
d.getElementById('yr').textContent = new Date().getFullYear()
try {
  d.getElementById('nowdate').textContent = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
} catch (e) {}
const clock = d.getElementById('clock')
const tick = () => {
  try {
    clock.textContent = 'Toulon ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })
  } catch (e) {}
}
tick()
setInterval(tick, 20000)

/* ---- mots qui tournent ---- */
const words = ['Data Analytics', 'Business Intelligence', 'Statistiques et Big Data']
const sw = d.getElementById('swap')
let wi = 0
if (!reduce) {
  setInterval(() => {
    sw.classList.add('out')
    setTimeout(() => {
      wi = (wi + 1) % words.length
      sw.textContent = words[wi]
      sw.classList.remove('out')
    }, 350)
  }, 2800)
}

/* ---- thème ---- */
try {
  const s = localStorage.getItem('theme')
  if (s) root.setAttribute('data-theme', s)
} catch (e) {}
d.getElementById('theme').addEventListener('click', () => {
  const cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const next = cur === 'dark' ? 'light' : 'dark'
  root.setAttribute('data-theme', next)
  try {
    localStorage.setItem('theme', next)
  } catch (e) {}
})

/* ---- halo du curseur + halo local des cartes + boutons magnétiques ---- */
const spot = d.querySelector('.spot')
if (!reduce) {
  addEventListener(
    'pointermove',
    (e) => {
      spot.style.setProperty('--mx', e.clientX + 'px')
      spot.style.setProperty('--my', e.clientY + 'px')
    },
    { passive: true }
  )
  d.querySelectorAll('.proj').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect()
      c.style.setProperty('--cx', e.clientX - r.left + 'px')
      c.style.setProperty('--cy', e.clientY - r.top + 'px')
    })
  })
  d.querySelectorAll('.magnet').forEach((m) => {
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * 0.12
      const y = (e.clientY - r.top - r.height / 2) * 0.25
      m.style.transform = `translate(${x}px,${y}px)`
    })
    m.addEventListener('pointerleave', () => (m.style.transform = ''))
  })
}

/* ---- progression de lecture ---- */
const bar = d.getElementById('progress')
const links = [...d.querySelectorAll('.nav a')]
const secs = links.map((a) => d.querySelector(a.getAttribute('href')))
const onScroll = () => {
  const max = d.body.scrollHeight - innerHeight
  bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`
  const y = scrollY + innerHeight * 0.35
  let cur = 0
  secs.forEach((s, i) => {
    if (s && s.offsetTop <= y) cur = i
  })
  if (innerHeight + scrollY >= d.body.scrollHeight - 4) cur = secs.length - 1
  links.forEach((a, i) => a.classList.toggle('on', i === cur))
}
addEventListener('scroll', onScroll, { passive: true })
onScroll()

/* ---- compteurs ---- */
function countUp(scope) {
  if (reduce) return
  scope.querySelectorAll('[data-count]').forEach((n) => {
    const to = +n.dataset.count
    let t0 = null
    const f = (t) => {
      if (!t0) t0 = t
      const p = Math.min((t - t0) / 1100, 1)
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)))
      if (p < 1) requestAnimationFrame(f)
    }
    n.textContent = '0'
    requestAnimationFrame(f)
  })
}

/* ---- apparition au scroll ---- */
const rv = [...d.querySelectorAll('.rv')]
const steps = d.getElementById('steps')
steps.querySelectorAll('.steps-nav button').forEach((b, k) => b.style.setProperty('--k', k))
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          countUp(e.target)
          if (e.target.contains(steps)) steps.classList.add('in')
          io.unobserve(e.target)
        }
      }),
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
  )
  rv.forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 60 + 'ms'
    io.observe(el)
  })
  setTimeout(() => {
    rv.forEach((el) => el.classList.add('in'))
    steps.classList.add('in')
  }, 3000)
} else {
  rv.forEach((el) => el.classList.add('in'))
  steps.classList.add('in')
}

/* ---- DATACarbu : les 9 étapes ---- */
const STEPS = [
  ['Modélisation, normalisation et base de données', "Dictionnaire des données pour trois sources (XML du ministère de l'Économie, populations INSEE, référentiel géographique), passage de l'extraction à plat en 1NF, 2NF puis 3NF, MCD et schéma relationnel. Création de la base PostgreSQL ou MySQL, chargement, contrôles, puis 15 requêtes SQL pour répondre aux questions de la direction."],
  ['Python et statistiques', "Chargement automatisé en Python (pandas, SQLAlchemy), interrogation d'API publiques, statistiques descriptives, tests (Student, Mann-Whitney, ANOVA, Kruskal-Wallis), corrélations. Analyses descriptive, diagnostique, prédictive (prix moyen à 7 jours par département, comparé à une référence simple) et prescriptive."],
  ['BMAD Method et méthodes alternatives', "Veille comparative des méthodes de développement assisté par IA (BMAD, Spec Kit, OpenSpec, Kiro) face à Scrum, Kanban et Design Thinking. Product brief et PRD relus et corrigés, puis recommandation de méthode."],
  ['Nom, usages, interfaces et agents', "Noms de produit, personas, entretiens, user stories priorisées MoSCoW, parcours utilisateur, moodboard, wireframes et maquettes Figma ordinateur et mobile, charte graphique, tests avec des utilisateurs, accessibilité (RGAA). Conception des agents IA sur le papier."],
  ['Architecture technique', "Schéma d'architecture complet (base, collecte, prévision, agents, API, interface), fiches de décision pour chaque technologie, environnements de préproduction et de production, sécurité dès la conception, RGPD et budget mensuel."],
  ['Mise en place de l\'infrastructure', "Nom de domaine, serveur VPS sécurisé, plateforme de déploiement, DNS et certificats HTTPS, organisation GitHub avec branche protégée, migration de la base, sauvegarde quotidienne et test de restauration. Le tout documenté dans un runbook."],
  ['Fichiers de contexte et feuille de route', "Fichiers de contexte pour l'agent de code, découpage du PRD en epics et user stories, tableau GitHub Projects, jalons, sprints d'une semaine et gestion des risques."],
  ['Construction du dispositif', "Collecte automatisée par API, idempotente et journalisée ; agents IA et workflows avec Mastra, garde-fous et validation humaine ; plateforme web : carte des stations, station la moins chère, historique et prévision à 7 jours, simulateur d'économies pour une flotte, API REST."],
  ['Tests, sécurité et durcissement', "Tests automatisés (unitaires, intégration, de bout en bout), cahier de recette, tests utilisateurs, tests de sécurité selon le Top 10 de l'OWASP, limitation du débit, supervision et rapport de recette."],
]
const panel = d.getElementById('steps-panel')
const tabs = [...steps.querySelectorAll('.steps-nav button')]
function show(i, animate = true) {
  tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i ? 'true' : 'false'))
  panel.innerHTML = ''
  const b = d.createElement('b')
  b.textContent = `Étape ${i + 1} · ${STEPS[i][0]}`
  const p = d.createElement('span')
  p.textContent = STEPS[i][1]
  panel.append(b, p)
  if (animate && !reduce) {
    panel.classList.remove('swap')
    void panel.offsetWidth
    panel.classList.add('swap')
  }
}
tabs.forEach((t, k) => t.addEventListener('click', () => show(k)))
show(0, false)

/* ---- filtres projets ---- */
const chips = [...d.querySelectorAll('.chip')]
const targets = [...d.querySelectorAll('#projlist .item, #archive .row')]
chips.forEach((c) =>
  c.addEventListener('click', () => {
    const f = c.dataset.f
    chips.forEach((x) => x.setAttribute('aria-pressed', x === c ? 'true' : 'false'))
    targets.forEach((el) => {
      const show = f === 'all' || el.dataset.cat.split(' ').includes(f)
      el.classList.toggle('gone', !show)
      if (show) el.classList.add('in')
    })
  })
)

/* ---- copier l'e-mail ---- */
const cp = d.getElementById('copy')
cp.addEventListener('click', () => {
  const ok = () => {
    cp.textContent = 'Copié !'
    setTimeout(() => (cp.textContent = 'Copier'), 1800)
  }
  if (navigator.clipboard) navigator.clipboard.writeText('hayettemdsk@gmail.com').then(ok, () => {})
})
