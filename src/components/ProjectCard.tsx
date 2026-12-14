'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/content';
import ProjectVisual from './ProjectVisual';

export default function ProjectCard({ project }: { project: Project }) {
  const frame = useRef(0);
  const href = `/projects/${project.slug}#main-content`;
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { currentTarget: card, clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - .5;
      const y = (clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--rx', `${-3 * y}deg`);
      card.style.setProperty('--ry', `${3 * x}deg`);
      card.style.setProperty('--shift', `${x * 14}px`);
      card.style.setProperty('--shine', `${x * 110}%`);
    });
  }
  function reset(event: PointerEvent<HTMLElement>) {
    cancelAnimationFrame(frame.current);
    for (const property of ['--rx','--ry','--shift','--shine']) event.currentTarget.style.removeProperty(property);
  }

  return <article id={`project-${project.slug}`} className="project-card" onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
    <Link href={href} className="visual-link" aria-label={`View ${project.name} case study`}>
      <ProjectVisual slug={project.slug} name={project.name}/>
    </Link>
    <div className="project-info">
      <h3><Link href={href}>{project.name}</Link></h3>
      <p>{project.description}</p>
      <div className="project-stack">{project.stack.map(s => <span key={s}>{s}</span>)}</div>
      <div className="project-actions">
        <Link href={href}>Case study <span aria-hidden="true">→</span></Link>
        <a href={project.repo} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>;
}
