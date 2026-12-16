import ScrambleText from './ScrambleText'

type Props = { label: string; title: string; description?: string }

export default function SectionHeading({ label, title, description }: Props) {
  return (
    <div className="section-heading">
      <p className="eyebrow"><ScrambleText text={label} /></p>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}
