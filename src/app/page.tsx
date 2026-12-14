import Insignia from '@/components/Insignia';
import Link from 'next/link';
import type { Metadata } from 'next';
import { shareImage, sharePlayer } from '@/lib/share';
import { projects, archive, socials } from '@/lib/content';
import Journey, { DesertBackdrop } from '@/components/Journey';
import DuneName from '@/components/DuneName';
import ProjectCard from '@/components/ProjectCard';
import SiteNav from '@/components/SiteNav';
export const metadata: Metadata = {
  twitter: {
    card: 'player',
    site: '@OptimistOtaku',
    creator: '@OptimistOtaku',
    title: 'Aditya Singh — AI and ML Engineer',
    description: 'Intelligent systems, research, and open-source work. Explore a portfolio from Arrakis.',
    images: [shareImage],
    players: [sharePlayer],
  },
  other: { 'twitter:player:stream:content_type': 'video/mp4' },
};
export default function Home(){return <><SiteNav/><main id="main-content"><Journey/>
<section className="hero" id="home"><DesertBackdrop/><div className="hero-copy"><DuneName/><p className="hero-role">AI &amp; ML ENGINEER</p><div className="hero-links"><a className="button" href="#work">Explore my work </a><a className="quiet-link" href="#contact">Get in touch </a></div></div><div className="hero-bottom"><a href="#work">SCROLL TO DESCEND <span aria-hidden="true">↓</span></a></div></section>
<div className="passage" id="passage" aria-hidden="true"><div className="passage-rock left"/><div className="passage-light"/><div className="passage-rock right"/></div>
<section className="section work-section" id="work"><div className="section-heading"><div><h2>Selected <em>work.</em></h2></div></div><div className="project-grid">{projects.map(p=><ProjectCard key={p.slug} project={p}/>)}</div><div className="archive-heading"><h3>More work.</h3></div><div className="archive-grid">{archive.map((p,i)=><a className="archive-item" key={p.name} href={p.url} target="_blank" rel="noreferrer"><span className="archive-number">0{i+5}</span><div><h4>{p.name} </h4><p>{p.description}</p></div></a>)}</div></section>
<section className="section recognition-section" id="recognition"><div className="section-heading"><div><h2>Built. Tested.<br/><em>Recognized.</em></h2></div><p>A selection of the competitions, research, and open-source work that have shaped how I build.</p></div><div className="recognition-grid"><div className="award-list"><a href="https://www.linkedin.com/posts/ayush-chaudhary-8b4890309_codecubicle6-hackathon-geekroom-activity-7515371915868311552-_pCN" target="_blank" rel="noreferrer"><span className="award-symbol" role="img" aria-label="Winner">&#10022;</span><div><h3>Code Cubicle 6.0</h3><p>SIETCH · Team Handsome Squidward</p></div></a><div><span className="award-symbol" role="img" aria-label="Third place">&#8546;</span><div><h3>Innovortex 3.0</h3><p>IGDTUW · Team achievement</p></div></div><div><span className="award-symbol" role="img" aria-label="Fourth place">&#8547;</span><div><h3>AICraft 3.1</h3><p>Research symposium · Team achievement</p></div></div><div className="finalist"><Insignia kind="stars"/><div><h3>Finalist across multiple hackathons</h3></div></div></div><div className="recognition-aside"><div className="stat-block"><span>870</span><h3>GPU benchmark runs.</h3><p>Selective replay research across Digits, Fashion-MNIST, and CIFAR-10.</p><Link href="/projects/ego-gate#main-content">Explore the research </Link></div><div className="opensource">
  <h3>Open source</h3>
  <a href="https://github.com/kestra-io/blueprints/pulls?q=is%3Apr+author%3AOptimistOtaku+is%3Amerged" target="_blank" rel="noreferrer">
    <strong>Kestra Ambassador</strong><span>12 merged pull requests in Kestra Blueprints.</span>
  </a>
  <a href="https://cap.so/changelog" target="_blank" rel="noreferrer">
    <strong>Cap</strong><span>Credited in releases 0.6.2 and 0.6.3.</span>
  </a>
  <a href="https://github.com/OptimistOtaku/Codexter" target="_blank" rel="noreferrer">
    <strong>Codexter</strong><span>My Codex skill for cleaning up temporary files while preserving work.</span>
  </a>
</div></div></div></section>
<section className="section about-section" id="about"><div className="about-grid"><h2>Curiosity is<br/>the <em>constant.</em></h2><div><p className="lead">I’m Aditya. I work where machine learning meets software engineering—and where a good question can become a system worth building.</p><p>I’m interested in how intelligence handles uncertainty, what it chooses to remember, and how agents turn knowledge into useful action. My work spans continual learning experiments, offline robot memory, graph-grounded agents, and full-stack products.</p><p>I care about understanding the problem, making deliberate technical choices, and checking whether the result actually works.</p><div className="skills"><span>Python · PyTorch</span><span>AI agents · MCP</span><span>React · TypeScript</span><span>APIs · data systems</span></div></div></div></section>
<section className="section writing-section" id="writing"><div className="section-heading"><div><h2>Ideas in <em>motion.</em></h2></div></div><Link className="writing-row" href="/projects/ego-gate#main-content"><h3>What should a learning system remember?</h3><span>Read the research </span></Link><div className="writing-platforms"><a href="https://optimistotaku.substack.com" target="_blank" rel="noreferrer">Notes on Substack </a><a href="https://medium.com/@optimistotaku" target="_blank" rel="noreferrer">Writing on Medium </a></div></section>
<section className="section contact-section" id="contact"><div className="contact-light" aria-hidden="true"/><h2>The next good idea<br/>starts with <em>a conversation.</em></h2><a className="contact-x" href={socials.x} target="_blank" rel="noreferrer">Follow my work on X <strong>@OptimistOtaku</strong><span aria-hidden="true">&#8599;</span></a><div className="contact-socials"><a href={socials.github} target="_blank" rel="noreferrer">GitHub </a><a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn </a><a href={socials.email}>optimistotaku@gmail.com</a></div><div className="reservoir" aria-hidden="true"><div className="reflection"/><i/><i/></div></section>
</main><footer><span>© {new Date().getFullYear()} ADITYA SINGH</span><span>THE JOURNEY CONTINUES.</span><a href="#home">BACK TO THE SURFACE ↑</a></footer></>}
