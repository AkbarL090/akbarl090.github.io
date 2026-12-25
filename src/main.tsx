import { lazy, Suspense, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { RobotPlate } from './RobotPlate'
import { Filmstrip } from './Filmstrip'
import { work, workUrl, polibatamAward, smorphiResult } from './work'
import './style.css'
import './portfolio.css'

const CaseStudy=lazy(()=>import('./CaseStudy'))
function Header({home}:{home:boolean}){
  const root=home?'':'/'
  return <><a className="skip" href="#content">Skip to notebook</a><header><a className="brand" href={root+'#top'}><i aria-hidden="true"/>Muhammad Akbar Iqvi</a><nav aria-label="Primary">{['Work','Journal','About','Contact'].map(s=><a key={s} href={root+'#'+s.toLowerCase()}>{s}</a>)}</nav></header></>
}
function Hero(){
  return <section className="hero" aria-labelledby="headline"><RobotPlate/><div className="copy">
    <p className="eyebrow"><i className="signal-rule"/>Match Notebook <b>/</b> Robotics Engineering</p>
    <h1 id="headline">{['From','perception','to motion'].map((line,i)=><span key={line}><strong>{line}{i===2 && <em>.</em>}</strong>{' '}</span>)}</h1>
  </div><div className="personal-intro"><a className="portrait-byline" href="#about" aria-label="About Muhammad Akbar Iqvi"><img src="/media/portrait.webp" width="70" height="90" alt="Muhammad Akbar Iqvi"/></a><div><p className="intro"><strong>Muhammad Akbar Iqvi</strong> I work on the yellow goalkeeper’s decisions, from reading the ball to choosing when to move.</p><p className="signature">Politeknik Negeri Batam · Indonesia</p></div></div>
  </section>
}

function SelectedWork(){
  const [active,setActive]=useState(0)
  const previews=['localization.webp','depth-plane.webp','singapore.webp',undefined,'robo-soccer-arena.webp']
  const captions=['Particle distribution on the pitch','Plane fit from a depth frame','Polibatam team at RoboRoarZ',undefined,'Five against five, all robots on AI']
  return <section id="work"><div className="section-rule"><h2>Selected work</h2><span>Match Notebook / 01—06</span></div>
    <article className="feature-story"><div><p className="kicker">01 / Featured field note</p><h3><a href={workUrl(work[0])}>When should<br/>a goalkeeper move<em>?</em></a></h3><a className="text-link" href={workUrl(work[0])}>Explore the strategy ↗</a></div>
    <div className="story-film"><p className="film-label">Barelang FC · Field recording</p><Filmstrip/><details><summary>Read the field note</summary><p>I use estimated ball distance and head pan and tilt to decide when the keeper should act. These three moments show the robot on the field.</p></details></div></article>
    <div className="work-spread"><figure className="project-preview" key={active}>{previews[active]?<><img loading="lazy" src={'/media/'+previews[active]} alt={captions[active]}/><figcaption>{captions[active]}</figcaption></>:<><strong>Get up.<br/>Kick. Dive.</strong><figcaption>Motion routines · Personal account</figcaption></>}</figure><div className="work-index">{work.slice(1).map((s,i)=><a onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} key={s.slug} href={workUrl(s)}><small>0{i+2}</small><strong>{s.name}</strong><span>{s.discipline}</span><b aria-hidden="true">↗</b></a>)}</div></div>
  </section>
}

function Journal(){
  return <section className="journal section-space" id="journal"><div className="section-rule"><h2>Competition journal</h2><span>2026</span></div>
    <div className="journal-spread"><figure><img src="/media/incheon.webp" loading="lazy" width="1080" height="727" alt="Barelang FC team with its banner at RoboCup in Incheon"/><figcaption>Barelang FC · Incheon, South Korea</figcaption></figure><div><p className="kicker">RoboCup / Humanoid Soccer</p><h3>On the field <br/>in Incheon<em>.</em></h3><p>I participated with Barelang FC in the Humanoid Soccer League, Small Division. Our team placed second in the Best Custom Humanoid Robot Award.</p><a className="text-link" href={polibatamAward}>Team result · Polibatam ↗</a>
    <div className="journal-entry"><img className="singapore" src="/media/singapore.webp" loading="lazy" alt="Polibatam team at RoboRoarZ in Singapore"/><p className="kicker">RoboRoarZ / Singapore</p><h4>Movement on Smorphi</h4><p>I worked on movement logic with the Polibatam team in the Tertiary League Physical Robotics Challenge.</p><a className="text-link" href="/work/smorphi">Open project note ↗</a></div></div></div>
    <div className="awards"><h2>Achievements</h2><div className="team-placements">
      <article><p className="kicker">RoboCup · 2026 · Team result</p><strong>2nd</strong><h4>Best Custom Humanoid Robot Award</h4></article>
      <article><p className="kicker">RoboRoarZ · 2026 · Team result</p><strong>5th</strong><h4><a href={smorphiResult}>Tertiary League Physical Robotics Challenge</a></h4></article>
    </div><div className="expo"><h4>International PBL Expo</h4><p><b>2025</b> Second place · Manufacturing Fabrication Process category</p><p><b>2026</b> Second place · Manufacturing Fabrication Products and Design Concepts categories</p></div></div></section>
}

function Journey(){
  return <section className="journey section-space" id="journey"><div className="section-rule"><h2>Engineering journey</h2><span>2024 — present</span></div>
    <div className="journey-spread"><figure className="journey-note"><img src="/media/depth-plane.webp" alt="Recorded plane fit and estimated surface normal" loading="lazy"/><figcaption>ROS vision study<br/><a href="/work/surface-inclination">From depth returns to a surface normal ↗</a></figcaption></figure>
    <ol>{[
      ['2024','Starting in Batam','Polibatam’s humanoid teams and their RoboCup history drew me into robotics. I began my journey in 2024.'],
      ['2025','At the PBL Expo','At the International PBL Expo, my certificate records second place in Manufacturing Fabrication Process.'],
      ['2026','Two competitions, two roles','In Singapore I worked on Smorphi movement logic. In Incheon I participated with Barelang FC. The competition results above belong to our teams.'],
      ['Research','Reading the ground beneath the robot','My work spans odometry and particle filtering, goalkeeper decisions and humanoid motion. With a depth camera, I also study how a robot can estimate the slope of a surface.']
    ].map(([time,title,description])=><li key={time}><small>{time}</small><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol></div></section>
}
function About(){
  return <section id="about" className="about section-space"><div className="section-rule"><h2>About me</h2><span>Batam / Indonesia</span></div>
    <div className="bio"><figure><img src="/media/portrait.webp" loading="lazy" width="209" height="270" alt="Portrait of Muhammad Akbar Iqvi"/><figcaption>Robotics Engineering<br/>Politeknik Negeri Batam</figcaption></figure>
    <div><h3>Muhammad<br/>Akbar Iqvi<em>.</em></h3><p>Polibatam’s humanoid teams drew me into robotics in 2024. Working on the goalkeeper gave me a question I could test on the field. Seeing the ball is one thing. Knowing when to leave the goal is another.</p><p>I use estimated distance and head orientation to decide when the keeper should move. My research into localization explores a related question. Where is the robot when it makes that decision?</p></div>
    <div className="expertise"><h2>Technical expertise</h2><dl><dt>Perception & estimation</dt><dd><a href="/work/localization">Estimating pose</a> with odometry and particle filters. <a href="/work/surface-inclination">Estimating slope</a> from depth-camera returns.</dd><dt>Software & motion</dt><dd>Python, C++, ROS 2, Ubuntu and <a href="/work/humanoid-motion">humanoid motion</a>, inverse kinematics</dd><dt>Embedded platforms</dt><dd>Jetson Xavier, Radxa and ESP32</dd></dl></div></div></section>
}
function Footer(){
  return <footer id="contact"><div><h2>Contact · Batam, Indonesia</h2><p className="footer-name">Get in touch<em>.</em></p></div><div className="contacts"><a href="https://www.linkedin.com/in/muhammad-akbar-iqvi-115989355/">LinkedIn ↗</a><a href="https://github.com/AkbarL090">GitHub ↗</a><a href="https://www.instagram.com/akbar_iqvi/">Instagram ↗</a><a href="#top">Back to top ↑</a></div></footer>
}

function App(){
  const path=location.pathname.replace(/\/$/,'')
  const home=path===''
  const study=work.find(s=>workUrl(s)===path)
  return <div className="page" id="top"><Header home={home}/>{home?<main id="content"><Hero/><SelectedWork/><Journal/><Journey/><About/></main>:study?<Suspense fallback={<p>Opening project…</p>}><CaseStudy study={study}/></Suspense>:<main id="content"><h1>Page not found</h1><a href="/">Return to the notebook</a></main>}<Footer/></div>
}
createRoot(document.getElementById('root')!).render(<App/>)



