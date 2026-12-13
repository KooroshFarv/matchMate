'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

const faq = [
  { question: 'Is Match-Mate free to use?', answer: 'Yes. It is a demo project, so each visitor gets a few stagings per hour to keep costs in check.' },
  { question: 'What kind of photo works best?', answer: 'An empty or mostly empty room, shot straight on from a corner or doorway, in good light. The model keeps your walls, windows and floor exactly as they are.' },
  { question: 'What can I choose?', answer: 'Room type, 13 styles, mood, color palette, materials, budget feel, how full the room should be, lighting, plants and a few must have pieces. You can also add a short note.' },
  { question: 'Will my photos be saved?', answer: 'No. Your photo is sent to the AI models to create the result and is not stored by Match-Mate.' },
  { question: 'How does it work?', answer: 'Claude looks at your photo first and plans the furniture around your real windows, doors and light. Then Google Nano Banana edits the photo to add the pieces.' },
]

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section id="faq" className="w-full px-6 py-20 text-[#DCD7C9]">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl text-black mb-10">FAQ</h2>


        <div className="flex flex-wrap items-start gap-8">
          {faq.map((f, i) => {
            const isOpen = open === i
            return (
              <div
                key={i}
                className="flex-[0_0_100%] sm:flex-[0_0_calc(50%-2rem)] lg:flex-[0_0_calc(33.333%-2rem)]
             bg-[#011112c2] rounded-xl p-6 shadow-md hover:shadow-lg transition">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex justify-between items-center text-left"
                >
                  <h3 className="text-xl font-semibold">{f.question}</h3>
                  <span className="ml-4 text-2xl">{isOpen ? '−' : '+'}</span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden mt-4"
                    >
                      <p className="text-[#DCD7C9]/80 text-md">{f.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}