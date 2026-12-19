// GSAP and ScrollTrigger, loaded only on pages that use them.
type Gsap = {
  gsap: typeof import('gsap').gsap
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger
}

let loading: Promise<Gsap> | undefined

export function loadGsap() {
  loading ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([core, scroll]) => {
    core.gsap.registerPlugin(scroll.ScrollTrigger)
    return { gsap: core.gsap, ScrollTrigger: scroll.ScrollTrigger }
  })
  return loading
}
