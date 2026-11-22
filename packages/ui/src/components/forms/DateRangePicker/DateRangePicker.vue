<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { CalendarDays, ChevronLeft, ChevronRight } from '@lucide/vue'
import { getLocalTimeZone, parseDate, today } from '@internationalized/date'
import type { CalendarDate } from '@internationalized/date'
import {
  DateRangePickerCalendar,
  DateRangePickerCell,
  DateRangePickerCellTrigger,
  DateRangePickerContent,
  DateRangePickerGrid,
  DateRangePickerGridBody,
  DateRangePickerGridHead,
  DateRangePickerGridRow,
  DateRangePickerHeadCell,
  DateRangePickerHeader,
  DateRangePickerHeading,
  DateRangePickerNext,
  DateRangePickerPrev,
  DateRangePickerRoot,
  DateRangePickerTrigger,
} from 'reka-ui'
import type { DateValue } from 'reka-ui'
import { computed, ref, shallowRef, watch } from 'vue'
import { focusRing, touchTarget } from '../../../utils/classes'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import Button from '../../actions/Button/Button.vue'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'

export interface DateRangeValue {
  /** First day of the range, ISO `YYYY-MM-DD`. */
  start: string
  /** Last day of the range, inclusive, ISO `YYYY-MM-DD`. */
  end: string
}

export interface DateRangePreset {
  /** Identifier of the preset, stable across translations. */
  id: string
  /** Visible text of the segment; a user-facing string, pass a translation. */
  label: string
  /** Length in days, counting the last day: `7` is the last seven days. Use `days` or `months`, not both. */
  days?: number
  /** Length in calendar months, counting back from the last day. */
  months?: number
}

const props = withDefaults(
  defineProps<{
    /** Accessible name of the whole control. */
    label?: string
    /** Quick ranges ending on `max` (today when unset), shown as segments before the custom picker; pass `[]` for the picker alone. */
    presets?: DateRangePreset[]
    /** Earliest day that can be picked, ISO `YYYY-MM-DD`; presets reaching further back are cut to it. */
    min?: string
    /** Latest day that can be picked, ISO `YYYY-MM-DD`; also the last day of the presets. */
    max?: string
    /** BCP 47 locale for month and weekday names and the range text; the browser's when unset. */
    locale?: string
    /** First day of the week, `0` for Sunday to `6` for Saturday. */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
    /** Text of the trigger while the range is one of the presets; once a custom range is saved the trigger shows its dates instead. */
    customLabel?: string
    /** Accessible name of the calendar dialog. */
    calendarLabel?: string
    /** Label of the button that discards the draft and closes the calendar. */
    cancelLabel?: string
    /** Label of the button that applies the picked range; disabled until both ends are picked. */
    saveLabel?: string
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string
    /** Disables the presets and the picker. */
    disabled?: boolean
  }>(),
  {
    label: 'Date range',
    presets: () => [
      { id: 'day', label: 'Day', days: 1 },
      { id: 'week', label: 'Week', days: 7 },
      { id: 'month', label: 'Month', months: 1 },
      { id: 'six-months', label: '6 months', months: 6 },
    ],
    weekStartsOn: 1,
    customLabel: 'Custom',
    calendarLabel: 'Choose dates',
    cancelLabel: 'Cancel',
    saveLabel: 'Save',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
  },
)

const emit = defineEmits<{
  /** The draft was applied with Save; carries the new range, which `v-model` also receives. */
  save: [range: DateRangeValue]
  /** The calendar was dismissed without saving, through Cancel, Escape or a click outside. */
  cancel: []
}>()

/** The applied range as ISO dates; presets and Save write it, the calendar edits a draft until then. */
const model = defineModel<DateRangeValue | undefined>()

interface Draft {
  start: DateValue | undefined
  end: DateValue | undefined
}

const open = ref(false)
const draft = shallowRef<Draft>({ start: undefined, end: undefined })
let saved = false

const locale = computed(() => props.locale ?? (typeof navigator !== 'undefined' ? navigator.language : 'en'))
const twoMonths = useMediaQuery('(min-width: 768px)')

const minValue = computed(() => (props.min ? parseDate(props.min) : undefined))
const maxValue = computed(() => (props.max ? parseDate(props.max) : undefined))
const lastDay = computed<CalendarDate>(() => maxValue.value ?? today(getLocalTimeZone()))

function presetRange(preset: DateRangePreset): DateRangeValue {
  const end = lastDay.value
  let start = preset.months ? end.subtract({ months: preset.months }).add({ days: 1 }) : end.subtract({ days: Math.max(1, preset.days ?? 1) - 1 })
  if (minValue.value && start.compare(minValue.value) < 0) start = minValue.value
  return { start: start.toString(), end: end.toString() }
}

const activePreset = computed(() => {
  const range = model.value
  if (!range) return undefined
  return props.presets.find((preset) => {
    const candidate = presetRange(preset)
    return candidate.start === range.start && candidate.end === range.end
  })
})

const isCustom = computed(() => !!model.value && !activePreset.value)

const rangeText = computed(() => {
  if (!model.value || !isCustom.value) return props.customLabel
  const format = new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' })
  return format.formatRange(parseDate(model.value.start).toDate('UTC'), parseDate(model.value.end).toDate('UTC'))
})

function pickPreset(id: string | undefined) {
  const preset = props.presets.find((p) => p.id === id)
  if (preset) model.value = presetRange(preset)
}

function fromModel(): Draft {
  return model.value ? { start: parseDate(model.value.start), end: parseDate(model.value.end) } : { start: undefined, end: undefined }
}

// Month the calendar opens on: the range being edited, else the latest month that can be picked.
const placeholder = shallowRef<DateValue>()

watch(open, (isOpen) => {
  if (isOpen) {
    draft.value = fromModel()
    const first = draft.value.start ?? lastDay.value
    const inLastMonth = first.year === lastDay.value.year && first.month === lastDay.value.month
    // With two months shown, the one after the last pickable month would be entirely disabled.
    placeholder.value = twoMonths.value && inLastMonth ? first.subtract({ months: 1 }) : first
    saved = false
    return
  }
  if (!saved) emit('cancel')
})

const complete = computed(() => !!draft.value.start && !!draft.value.end)

function save() {
  if (!draft.value.start || !draft.value.end) return
  const range = { start: draft.value.start.toString(), end: draft.value.end.toString() }
  saved = true
  model.value = range
  emit('save', range)
  open.value = false
}

const cellClasses = [
  'relative flex size-9 items-center justify-center rounded-control text-body outline-none transition-colors pointer-coarse:size-11',
  'cursor-pointer select-none hover:bg-surface-muted',
  'data-[selected]:rounded-none data-[selected]:bg-surface-muted',
  'data-[selection-start]:rounded-l-control data-[selection-end]:rounded-r-control',
  'data-[selection-start]:bg-ink data-[selection-end]:bg-ink data-[selection-start]:font-bold data-[selection-end]:font-bold',
  'data-[selection-start]:text-primary-on data-[selection-end]:text-primary-on',
  'data-[today]:ring-2 data-[today]:ring-inset data-[today]:ring-accent',
  'data-[outside-view]:text-ink-subtle data-[disabled]:cursor-default data-[disabled]:text-ink-disabled data-[disabled]:hover:bg-transparent',
  'data-[outside-view]:data-[selected]:rounded-none data-[outside-view]:data-[selected]:bg-transparent data-[outside-view]:data-[selected]:font-normal data-[outside-view]:data-[selected]:text-ink-subtle',
  'data-[unavailable]:text-ink-disabled data-[unavailable]:line-through',
  // Neighbouring cells paint over an outline drawn outside the cell, so the focused one is lifted.
  'focus-visible:z-10 data-[focused]:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
]
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="flex flex-wrap items-center gap-2"
  >
    <SegmentedControl
      v-if="presets.length"
      :model-value="activePreset?.id"
      :options="presets.map((p) => ({ value: p.id, label: p.label, disabled }))"
      @update:model-value="pickPreset"
    />

    <DateRangePickerRoot
      v-model="draft"
      v-model:open="open"
      v-model:placeholder="placeholder"
      :locale="locale"
      :min-value="minValue"
      :max-value="maxValue"
      :week-starts-on="weekStartsOn"
      :number-of-months="twoMonths ? 2 : 1"
      :disabled="disabled"
      prevent-deselect
    >
      <DateRangePickerTrigger
        :class="[
          'inline-flex h-[34.5px] min-w-0 max-w-full items-center gap-2 rounded-control border px-3 text-body transition-colors pointer-coarse:min-h-touch',
          isCustom ? 'border-ink bg-ink font-bold text-primary-on' : 'border-line bg-surface text-ink hover:bg-surface-muted',
          'disabled:pointer-events-none disabled:opacity-50',
          focusRing,
        ]"
      >
        <CalendarDays
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        <span class="truncate">{{ rangeText }}</span>
      </DateRangePickerTrigger>

      <DateRangePickerContent
        :side-offset="6"
        align="start"
        :aria-label="calendarLabel"
        class="z-50 max-w-[calc(100vw-1rem)] rounded-control border border-line-strong bg-surface text-ink shadow-[0_6px_16px_rgb(var(--color-ink)/0.12)]"
      >
        <DateRangePickerCalendar
          v-slot="{ weekDays, grid }"
          class="p-3"
        >
          <DateRangePickerHeader class="mb-2 flex items-center justify-between gap-2">
            <DateRangePickerPrev
              :aria-label="previousLabel"
              :class="['inline-flex size-8 items-center justify-center rounded-control hover:bg-surface-muted pointer-coarse:size-11', focusRing]"
            >
              <ChevronLeft
                class="size-4"
                aria-hidden="true"
              />
            </DateRangePickerPrev>
            <DateRangePickerHeading class="text-body font-bold" />
            <DateRangePickerNext
              :aria-label="nextLabel"
              :class="['inline-flex size-8 items-center justify-center rounded-control hover:bg-surface-muted pointer-coarse:size-11', focusRing]"
            >
              <ChevronRight
                class="size-4"
                aria-hidden="true"
              />
            </DateRangePickerNext>
          </DateRangePickerHeader>

          <div class="flex flex-col gap-4 sm:flex-row">
            <DateRangePickerGrid
              v-for="month in grid"
              :key="month.value.toString()"
              class="border-collapse select-none"
            >
              <DateRangePickerGridHead>
                <DateRangePickerGridRow class="flex">
                  <DateRangePickerHeadCell
                    v-for="day in weekDays"
                    :key="day"
                    class="flex size-9 items-center justify-center text-caption font-bold text-ink-muted pointer-coarse:size-11"
                  >
                    {{ day }}
                  </DateRangePickerHeadCell>
                </DateRangePickerGridRow>
              </DateRangePickerGridHead>
              <DateRangePickerGridBody>
                <DateRangePickerGridRow
                  v-for="(week, index) in month.rows"
                  :key="`${month.value.toString()}-${index}`"
                  class="flex"
                >
                  <DateRangePickerCell
                    v-for="date in week"
                    :key="date.toString()"
                    :date="date"
                    class="p-0"
                  >
                    <DateRangePickerCellTrigger
                      :day="date"
                      :month="month.value"
                      :class="cellClasses"
                    />
                  </DateRangePickerCell>
                </DateRangePickerGridRow>
              </DateRangePickerGridBody>
            </DateRangePickerGrid>
          </div>
        </DateRangePickerCalendar>

        <div class="flex justify-end gap-2 border-t border-line p-3">
          <Button
            size="sm"
            @click="open = false"
          >
            {{ cancelLabel }}
          </Button>
          <Button
            size="sm"
            variant="primary"
            :disabled="!complete"
            @click="save"
          >
            {{ saveLabel }}
          </Button>
        </div>
      </DateRangePickerContent>
    </DateRangePickerRoot>
  </div>
</template>
