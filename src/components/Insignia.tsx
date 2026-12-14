type Crest = 'worm' | 'orbit' | 'seal' | 'stars';

export default function Insignia({ kind }: { kind: Crest }) {
  return <svg className="insignia" aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.45">
    <path d="M15 30 50 9l35 21M15 70l35 21 35-21" opacity=".5"/>
    <path d="M45 9 50 4l5 5-5 5ZM45 91l5 5 5-5-5-5Z" fill="currentColor" stroke="none"/>
    {kind === 'worm' && <>
      <path d="M7 63Q24 53 41 65T93 63M17 69Q27 63 43 71T83 69"/>
      <path d="M20 59Q19 30 51 26M28 58Q25 35 51 31M36 60Q32 42 52 37" strokeWidth="2.4"/>
      <g transform="translate(59 43) rotate(-24)">
        <ellipse rx="20" ry="22" strokeWidth="2.5"/>
        {Array.from({length:24},(_,i)=><path key={i} transform={`rotate(${15*i})`} d="M0 8 -1.7 17H1.7Z" fill="currentColor" stroke="none"/>)}
      </g>
    </>}
    {kind === 'orbit' && <>
      {[0,60,120].map(a=><ellipse key={a} cx="50" cy="50" rx="36" ry="13" transform={`rotate(${a} 50 50)`}/>)}
      <circle cx="50" cy="50" r="4" fill="currentColor"/><circle cx="86" cy="50" r="2.5" fill="currentColor"/>
    </>}
    {kind === 'seal' && <>
      <path d="m50 35 13 7.5v15L50 65l-13-7.5v-15Z M50 35v30M37 42.5l26 15M37 57.5l26-15"/>
      {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${30*i} 50 50)`}>
        <path d="M50 32V20M45 32l-3-10"/><circle cx="50" cy="18" r="1.6"/>
      </g>)}
    </>}
    {kind === 'stars' && <>
      <path d="m17 55 20-18 17 22 21-28 9 22-30 6-14 13-23-17Z" opacity=".64"/>
      {[[17,55],[37,37],[54,59],[75,31],[84,53],[40,72]].map(([x,y],i)=>
        <path key={x} transform={`translate(${x} ${y}) scale(${i===2?1.5:.74})`} fill="currentColor" d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"/>)}
    </>}
  </svg>;
}
