import Image from 'next/image';

export default function ProjectVisual({slug, image, name}: {slug:string; image?:string; name:string}) {
  if (image) return <div className="project-art project-screen">
    <Image src={image} alt={`${name} interface from the project repository`} fill sizes="(max-width: 1200px) 94vw, 1160px" style={{objectFit:'contain'}}/>
  </div>;
  return <div className={`project-art plate art-${slug}`} aria-hidden="true">
    <div className="engraving"/>
    <div className="plate-horizon"/>
  </div>;
}
