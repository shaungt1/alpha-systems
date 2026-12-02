"use client"

import { useId, type ReactNode } from "react"
import { Check } from "lucide-react"
import { BuilderIcon } from "./builder-icons"
import { Input } from "./ui/input"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "./ui/combobox"
import { describeChoice, describeIndustry, preferenceOptions } from "@/lib/builder-architecture"
import { discovery, type Intake, type Item } from "@/lib/project-builder"

export function BuilderPanel({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  const id = useId()
  return <section className="glass builder-panel builder-section" aria-labelledby={id}>
    <h2 id={id}><span className="purpose-icon"><BuilderIcon name={icon} /></span>{title}</h2>
    {children}
  </section>
}

export function OptionGrid({ options, selected, onSelect, section, single = false }: {
  options: readonly Item[]; selected: string[]; onSelect: (id: string) => void; section: string; single?: boolean
}) {
  const name = useId()
  return <div className="builder-options">
    {options.map((option) => {
      const entity = describeChoice(option, section)
      return <label className="builder-option" key={option.id} title={entity.definition}>
        <input type={single ? "radio" : "checkbox"} name={single ? name : undefined} checked={selected.includes(option.id)} onChange={() => onSelect(option.id)} />
        <span className="purpose-icon"><BuilderIcon name={entity.icon} size={16} /></span>
        <span>{option.label}</span>
        <span className="choice-indicator" aria-hidden="true"><Check size={13} /></span>
      </label>
    })}
  </div>
}

export function SectionPreferences({ selected, onSelect, custom, onCustom, includeNA }: {
  selected: string[]; onSelect: (id: string) => void; custom: string; onCustom: (value: string) => void; includeNA: boolean
}) {
  return <div className="builder-preferences">
    {preferenceOptions.filter(({ id }) => includeNA || id !== "na" || selected.includes(id)).map((option) => <label className="builder-check" key={option.id}>
      <input type="checkbox" checked={selected.includes(option.id)} onChange={() => onSelect(option.id)} />
      <BuilderIcon name={option.icon} size={15} /> {option.label}
    </label>)}
    {selected.includes("other") && <label className="builder-custom">Describe your selection<Input value={custom} maxLength={130} onChange={(event) => onCustom(event.target.value)} /></label>}
  </div>
}

export function IndustryField({ industry, custom, update }: {
  industry: string; custom: string; update: (values: Partial<Intake>) => void
}) {
  return <BuilderPanel title="Your industry" icon="Building2">
    <Combobox items={discovery.industries} value={discovery.industries.find(({ id }) => id === industry) ?? null}
      onValueChange={(item) => update({ industry: item?.id ?? "" })} itemToStringLabel={(item) => item.label}>
      <ComboboxInput aria-label="Industry" placeholder="Search or choose your industry" className="builder-industry" showClear />
      <ComboboxContent>
        <ComboboxEmpty>No matching industries. Search for Other to specify your own.</ComboboxEmpty>
        <ComboboxList>
          {(item: (typeof discovery.industries)[number]) => {
            const info = describeIndustry(item)
            return <ComboboxItem key={item.id} value={item} title={info.definition}>
              <BuilderIcon name={info.icon} size={16} /> {item.label}
            </ComboboxItem>
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
    {industry === "other" && <label>Enter your industry<Input value={custom} maxLength={120} onChange={(event) => update({ customIndustry: event.target.value })} /></label>}
  </BuilderPanel>
}
