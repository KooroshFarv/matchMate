'use client'

import { MULTI_GROUPS, NOTE_MAX, SINGLE_GROUPS, type Filters } from '@/lib/options'

type Props = {
  filters: Filters
  onChange: (filters: Filters) => void
  disabled?: boolean
}

const chip = (active: boolean) =>
  `px-3 py-1.5 rounded-full text-sm border transition ${
    active
      ? 'bg-[#011112] text-[#DCD7C9] border-[#011112]'
      : 'bg-white text-gray-800 border-gray-300 hover:border-[#011112]'
  }`

// All the filters, shown as tap friendly chips instead of dropdowns.
const StyleSelector = ({ filters, onChange, disabled }: Props) => {
  return (
    <fieldset disabled={disabled} className="space-y-6 disabled:opacity-60">
      {SINGLE_GROUPS.map((group) => (
        <div key={group.key}>
          <p className="mb-2 text-sm font-semibold text-gray-900">
            {group.label}
            {group.required && <span className="ml-1 text-red-600">*</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            {group.options.map((option) => {
              const active = filters[group.key] === option
              return (
                <button
                  type="button"
                  key={option}
                  className={chip(active)}
                  aria-pressed={active}
                  onClick={() =>
                    onChange({ ...filters, [group.key]: active && !group.required ? '' : option })
                  }
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {MULTI_GROUPS.map((group) => {
        const selected = filters[group.key]
        return (
          <div key={group.key}>
            <p className="mb-2 text-sm font-semibold text-gray-900">
              {group.label} <span className="font-normal text-gray-500">(up to {group.max})</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {group.options.map((option) => {
                const active = selected.includes(option)
                const full = !active && selected.length >= group.max
                return (
                  <button
                    type="button"
                    key={option}
                    disabled={full}
                    className={`${chip(active)} disabled:opacity-40 disabled:cursor-not-allowed`}
                    aria-pressed={active}
                    onClick={() =>
                      onChange({
                        ...filters,
                        [group.key]: active ? selected.filter((x) => x !== option) : [...selected, option],
                      })
                    }
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      <div>
        <label htmlFor="note" className="mb-2 block text-sm font-semibold text-gray-900">
          Anything else? <span className="font-normal text-gray-500">(optional)</span>
        </label>
        <textarea
          id="note"
          rows={2}
          maxLength={NOTE_MAX}
          value={filters.note}
          onChange={(e) => onChange({ ...filters, note: e.target.value })}
          placeholder="e.g. a reading corner by the window, room for a piano"
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#011112] focus:outline-none"
        />
      </div>
    </fieldset>
  )
}

export default StyleSelector
