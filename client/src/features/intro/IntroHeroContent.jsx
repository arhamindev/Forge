import { ArrowUpRight } from 'lucide-react'

export default function IntroHeroContent({ heroRef, titleRef, supportRef, ctaRef, disabled, onExplore }) {
  return (
    <section className="intro-hero" ref={heroRef} aria-labelledby="intro-title">
      <h1 className="intro-title" id="intro-title" ref={titleRef}>
        <span className="intro-title-line">BUILD WITHOUT LIMITS.</span>{' '}
        <span className="intro-title-line">YOUR DREAM PC STARTS HERE.</span>
      </h1>
      <p className="intro-support" ref={supportRef}>
        Discover components. Build your machine. Find your perfect setup.
      </p>
      <button className="intro-cta" type="button" ref={ctaRef} onClick={onExplore} disabled={disabled}>
        <span>EXPLORE FORGE</span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </button>
    </section>
  )
}
