import { motion } from 'framer-motion'

const ease = [0.16, 1, 0.3, 1]

// Section title that flips up into place in 3D as it scrolls into view.
export default function SectionHeading({ index, eyebrow, title, children }) {
  return (
    <div className="mb-14 perspective-[800px]">
      <motion.p
        initial={{ opacity: 0, x: -24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, ease }}
        className="font-mono text-sm text-emerald-400"
      >
        {`// ${index} / ${eyebrow}`}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, rotateX: -80, y: 30 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, ease }}
        className="mt-3 origin-bottom text-4xl font-semibold tracking-tight text-white sm:text-5xl"
      >
        {title}
      </motion.h2>
      {children && (
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
          className="mt-4 max-w-2xl text-lg text-zinc-400"
        >
          {children}
        </motion.p>
      )}
    </div>
  )
}
