import { useState } from 'react'
import { IconBolt, IconCopy, IconDownload, IconMail, IconPlus, IconRocket, IconTrash, IconUser } from '@tabler/icons-react'
import {
  DSAlert, DSAvatar, DSBadge, DSButton, DSCalendar, DSCheckbox, DSChip, DSDropdown, DSIconButton, DSMenu,
  DSMenuGroupLabel, DSMenuItem, DSRadio, DSRadioCard, DSTextArea, DSTextInput, DSToast, DSToggleCard, DSTooltip,
} from '@ds'

function Block({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col gap-3 rounded-12 border border-primary-subtle bg-primary p-4 shadow-sm ${className}`}>
      <h4 className="theme-heading text-body-small-semibold text-tertiary">{title}</h4>
      {children}
    </section>
  )
}

/** Every DS component family on one sheet, shown under whatever theme wraps it. */
export function ComponentSheet() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 12))
  const [dept, setDept] = useState<string | null>('design')
  const [plan, setPlan] = useState('pro')
  return (
    <div className="theme-scope grid grid-cols-3 gap-4 p-6 text-body-small-regular">
      <Block title="Buttons" className="col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          <DSButton accent="blue" prefixIcon={<IconRocket size={16} />}>Publish</DSButton>
          <DSButton>Default</DSButton>
          <DSButton hierarchy="outline" accent="blue">Outline</DSButton>
          <DSButton hierarchy="ghost" accent="blue">Ghost</DSButton>
          <DSButton accent="danger" prefixIcon={<IconTrash size={16} />}>Delete</DSButton>
          <DSButton hierarchy="outline" accent="danger">Cancel</DSButton>
          <DSButton accent="blue" disabled>Disabled</DSButton>
          <DSButton accent="blue" shortcut="⌘S">Save</DSButton>
          <DSButton accent="blue" size="sm">Small</DSButton>
          <DSIconButton variant="primary" aria-label="add"><IconPlus size={16} /></DSIconButton>
          <DSIconButton variant="outline" aria-label="copy"><IconCopy size={16} /></DSIconButton>
          <DSIconButton aria-label="download"><IconDownload size={16} /></DSIconButton>
        </div>
      </Block>
      <Block title="Badges & avatars">
        <div className="flex flex-wrap gap-1.5">
          {(['success', 'error', 'info', 'accent', 'urgent', 'warning', 'idle', 'disabled'] as const).map((s) => <DSBadge key={s} state={s}>{s}</DSBadge>)}
        </div>
        <div className="flex items-center gap-1.5">
          {(['green', 'teal', 'sky', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow', 'gray'] as const).map((c) => <DSAvatar key={c} color={c}>{c.slice(0, 2).toUpperCase()}</DSAvatar>)}
        </div>
      </Block>

      <Block title="Fields">
        <DSTextInput label="Email" placeholder="you@techlead.co" prefix={<IconMail size={16} />} hint="We never share it." />
        <DSTextInput label="Amount" defaultValue="-500" error hint="Amount must be positive." />
        <DSDropdown label="Department" value={dept} onChange={setDept} prefix={<IconUser size={16} />}
          options={[{ value: 'design', label: 'Design' }, { value: 'eng', label: 'Engineering' }, { value: 'fin', label: 'Finance' }]} />
        <DSTextArea label="Reason" placeholder="Why do you need this?" counter maxLength={200} rows={2} />
      </Block>

      <Block title="Selection">
        <div className="flex flex-wrap gap-1.5">
          <DSChip selected>Selected</DSChip><DSChip>Primary</DSChip>
          <DSChip hierarchy="secondary" rounded selected>Rounded</DSChip><DSChip hierarchy="secondary" rounded>Filter</DSChip>
        </div>
        <div className="flex flex-col gap-2">
          <DSCheckbox defaultChecked>Attach receipt</DSCheckbox>
          <DSCheckbox indeterminate>Some items selected</DSCheckbox>
          <DSRadio name="r1" defaultChecked>Pay by transfer</DSRadio>
          <DSRadio name="r1">Pay by card</DSRadio>
        </div>
        <DSRadioCard name="plan" label="Pro plan" description="Unlimited approvals" tag={<DSBadge state="accent">Popular</DSBadge>} checked={plan === 'pro'} onChange={() => setPlan('pro')} icon={<IconBolt size={16} />} />
        <DSRadioCard name="plan" label="Starter" description="Up to 50 requests / month" checked={plan === 'starter'} onChange={() => setPlan('starter')} />
        <DSToggleCard label="Auto-approve under ฿5,000" description="Skips team lead for small requests" defaultChecked />
      </Block>

      <Block title="Calendar">
        <DSCalendar value={date} onChange={setDate} defaultMonth={new Date(2026, 11, 1)} />
      </Block>

      <Block title="Feedback" className="col-span-2">
        <DSToast status="success" title="Request approved" description="Finance will process the payment today." onClose={() => {}} className="w-full!" />
        <DSToast status="danger" title="Upload failed" description="The file is larger than 20 MB." action={<DSButton size="sm" hierarchy="ghost">Retry</DSButton>} className="w-full!" />
        <DSAlert status="warning" action={<DSButton size="sm" hierarchy="ghost">Review</DSButton>}>Budget for Q4 is 92% used.</DSAlert>
        <DSAlert status="info" layout="short">New approval rules start on 1 January.</DSAlert>
      </Block>

      <Block title="Menu & tooltip">
        <DSMenu className="w-full! shadow-none!">
          <DSMenuGroupLabel>Actions</DSMenuGroupLabel>
          <DSMenuItem leading={<IconCopy size={16} />} trailing="⌘D">Duplicate</DSMenuItem>
          <DSMenuItem leading={<IconDownload size={16} />} selected>Export PDF</DSMenuItem>
          <DSMenuItem leading={<IconTrash size={16} />} hasSubmenu>Move to…</DSMenuItem>
        </DSMenu>
        <DSTooltip pointer="top-left" title="Tip">Press N anywhere to start a new request.</DSTooltip>
      </Block>
    </div>
  )
}
