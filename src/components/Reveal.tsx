import { motion } from 'framer-motion'
import { rise, stagger } from '../lib/motion'

const TAGS = { p: motion.p, h2: motion.h2, h3: motion.h3, span: motion.span, div: motion.div }

type Props = {
  text: string
  as?: keyof typeof TAGS
  className?: string
  /** Delay before the first word, in seconds. */
  delay?: number
  step?: number
  id?: string
  tabIndex?: number
}

// Text that rises word by word out of a mask. Words wrap naturally, so it works
// at any width; screen readers read it as one ordinary run of text.
export default function RevealWords({ text, as = 'p', className, delay = 0, step = 0.05, ...props }: Props) {
  const Tag = TAGS[as]
  const words = text.split(' ')
  return (
    <Tag className={className} variants={stagger(delay, step)} {...props}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] indent-0 align-bottom">
            <motion.span className="inline-block" variants={rise}>
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
