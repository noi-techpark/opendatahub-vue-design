<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { getLocalTimeZone, today } from '@internationalized/date'
import {
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
} from 'reka-ui'
import type { DateRange as CalendarRange, DateValue } from 'reka-ui'
import { computed, ref, shallowRef, useId, watch } from 'vue'
import { useMediaQuery } from '../../../utils/useMediaQuery'
import Button from '../../actions/Button/Button.vue'
import CalendarPopover from '../calendar/CalendarPopover.vue'
import { monthButton, rangeDayCell, weekdayCell } from '../calendar/classes'
import { DAY_MS, atClock, clockOf, dayOf, endOfDay, formatter, resolvedLocale, startOfDay } from '../calendar/dates'
import ChoiceChip from '../ChoiceChip/ChoiceChip.vue'
import TimeField from '../TimeField/TimeField.vue'

export interface DateRange {
  /** First instant of the range. */
  from: Date
  /** Last instant of the range: the end time, or 23:59:59.999 of the last day without times. */
  to: Date
}

export interface DateRangePreset {
  /** Identifier of the preset, stable across translations; `v-model:preset` holds it while the preset is applied. */
  id: string
  /** Text of the chip; a user-facing string, pass a translation. */
  label: string
  /** The range the preset stands for at the moment it is picked. */
  range: (now: Date) => DateRange
}

const props = withDefaults(
  defineProps<{
    /** Name of the field, read before its value. */
    label?: string
    /** Text of the field while there is no range. */
    placeholder?: string
    /** Quick ranges shown as chips beside the calendar; picking one applies it and closes the picker. */
    presets?: DateRangePreset[]
    /** Adds a start and an end time, typed as `HH:mm`; the range is then applied with Apply. Without times, picking the last day applies it. */
    withTime?: boolean
    /** Earliest day that can be picked; its time is ignored. */
    min?: Date
    /** Latest day that can be picked; its time is ignored. */
    max?: Date
    /** Days that cannot be picked, besides those outside `min` and `max`; called with the start of the local day. */
    isDateDisabled?: (day: Date) => boolean
    /** Longest range in days. Once the start is picked, days that would make the range longer are disabled, and with times Apply stays disabled while the range is longer than this many 24-hour days. */
    maxSpanDays?: number
    /** BCP 47 locale of the month and weekday names and the field's text; the browser's when unset. */
    locale?: string
    /** First day of the week, `0` for Sunday to `6` for Saturday; the locale's when unset (Monday for `it` and `de`). */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
    /** Short text under the calendar, such as the rule behind `maxSpanDays`. */
    hint?: string
    /** Accessible name of the dialog and the title of the phone sheet. */
    dialogLabel?: string
    /** Accessible name of the group of preset chips. */
    presetsLabel?: string
    /** Label of the start time. */
    startLabel?: string
    /** Label of the end time. */
    endLabel?: string
    /** Accessible name of the hour part of the times. */
    hourLabel?: string
    /** Accessible name of the minute part of the times. */
    minuteLabel?: string
    /** Label of the button that applies the range when there are times. */
    applyLabel?: string
    /** Label of the button that closes the picker without changing the range. */
    cancelLabel?: string
    /** Accessible name of the phone sheet's close button. */
    closeLabel?: string
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string
    /** Shown while the end is not after the start. */
    invalidLabel?: string
    /** Shown while the range is longer than `maxSpanDays`. */
    tooLongLabel?: string
    /** Disables the field. */
    disabled?: boolean
  }>(),
  {
    label: 'Date range',
    placeholder: 'Choose dates',
    presets: () => [],
    dialogLabel: 'Choose dates',
    presetsLabel: 'Quick ranges',
    startLabel: 'Start',
    endLabel: 'End',
    hourLabel: 'Hour',
    minuteLabel: 'Minute',
    applyLabel: 'Apply',
    cancelLabel: 'Cancel',
    closeLabel: 'Close',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
    invalidLabel: 'The end must be after the start.',
    tooLongLabel: 'The range is too long.',
  },
)

const emit = defineEmits<{
  /** A range was applied, from a preset or from the calendar; `v-model` and `v-model:preset` have changed already. */
  apply: [change: { range: DateRange; preset: string | undefined }]
  /** The picker closed without applying, through Cancel, Esc, a click outside or the sheet's close button. */
  cancel: []
}>()

/** The applied range, in local time. */
const model = defineModel<DateRange | undefined>()
/** `id` of the applied preset, `undefined` once a range is picked in the calendar. */
const preset = defineModel<string | undefined>('preset')

const open = ref(false)
const days = shallowRef<CalendarRange>({ start: undefined, end: undefined })
const startClock = ref('00:00')
const endClock = ref('23:59')
const placeholderMonth = shallowRef<DateValue>()
let applied = false

const locale = computed(() => resolvedLocale(props.locale))
const twoMonths = useMediaQuery('(min-width: 768px)')
const minDay = computed(() => (props.min ? dayOf(props.min) : undefined))
const maxDay = computed(() => (props.max ? dayOf(props.max) : undefined))
const hintId = useId()

const activePreset = computed(() => props.presets.find((p) => p.id === preset.value))
const fieldText = computed(() =>
  model.value ? formatter(locale.value, props.withTime).formatRange(model.value.from, model.value.to) : props.placeholder,
)

// Read by the calendar on every render of a day, so it follows the picked start.
function isDayDisabled(day: DateValue): boolean {
  if (props.isDateDisabled?.(startOfDay(day))) return true
  const { start, end } = days.value
  if (!props.maxSpanDays || !start || end) return false
  // With times the last day may be the start's day plus the span; without, the days themselves count.
  const reach = props.withTime ? props.maxSpanDays : props.maxSpanDays - 1
  return Math.abs(day.compare(start)) > reach
}

const draft = computed<DateRange | undefined>(() => {
  const { start, end } = days.value
  if (!start || !end) return undefined
  return props.withTime
    ? { from: atClock(start, startClock.value), to: atClock(end, endClock.value) }
    : { from: startOfDay(start), to: endOfDay(end) }
})

const problem = computed(() => {
  const range = draft.value
  if (!range) return undefined
  if (range.to.getTime() <= range.from.getTime()) return props.invalidLabel
  if (props.maxSpanDays && range.to.getTime() - range.from.getTime() > props.maxSpanDays * DAY_MS) return props.tooLongLabel
  return undefined
})

watch(open, (isOpen) => {
  if (isOpen) {
    applied = false
    const range = model.value
    days.value = range ? { start: dayOf(range.from), end: dayOf(range.to) } : { start: undefined, end: undefined }
    if (range) {
      startClock.value = clockOf(range.from)
      endClock.value = clockOf(range.to)
    }
    const first = days.value.start ?? maxDay.value ?? today(getLocalTimeZone())
    const last = maxDay.value
    // With two months shown, the one after the last pickable month would be entirely disabled.
    placeholderMonth.value = twoMonths.value && last && first.year === last.year && first.month === last.month ? first.subtract({ months: 1 }) : first
    return
  }
  if (!applied) emit('cancel')
})

function commit(range: DateRange, presetId: string | undefined) {
  applied = true
  model.value = range
  preset.value = presetId
  emit('apply', { range, preset: presetId })
  open.value = false
}

function onDays(value: CalendarRange) {
  const completed = !days.value.end && !!value.start && !!value.end
  days.value = value
  if (completed && !props.withTime && draft.value && !problem.value) commit(draft.value, undefined)
}

function pickPreset(item: DateRangePreset) {
  commit(item.range(new Date()), item.id)
}

function apply() {
  if (draft.value && !problem.value) commit(draft.value, undefined)
}

const dayText = (day: DateValue | undefined) =>
  day ? new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short', year: 'numeric' }).format(startOfDay(day)) : '–'
</script>

<template>
  <CalendarPopover
    v-model:open="open"
    :label="label"
    :text="fieldText"
    :emphasis="activePreset?.label"
    :empty="!model"
    :dialog-label="dialogLabel"
    :close-label="closeLabel"
    :disabled="disabled"
  >
    <div class="flex flex-col gap-3 p-3 sm:flex-row">
      <div
        v-if="presets.length"
        role="group"
        :aria-label="presetsLabel"
        class="flex flex-wrap gap-2 sm:w-32 sm:flex-col sm:flex-nowrap sm:border-r sm:border-line sm:pr-3"
      >
        <ChoiceChip
          v-for="item in presets"
          :key="item.id"
          :selected="item.id === preset"
          :data-preset="item.id"
          @update:selected="pickPreset(item)"
        >
          {{ item.label }}
        </ChoiceChip>
      </div>

      <div class="flex min-w-0 flex-col gap-3">
        <RangeCalendarRoot
          v-slot="{ weekDays, grid }"
          v-model:placeholder="placeholderMonth"
          :model-value="days"
          :locale="locale"
          :calendar-label="dialogLabel"
          :min-value="minDay"
          :max-value="maxDay"
          :is-date-disabled="isDayDisabled"
          :week-starts-on="weekStartsOn"
          :number-of-months="twoMonths ? 2 : 1"
          weekday-format="short"
          fixed-weeks
          prevent-deselect
          initial-focus
          :aria-describedby="hint ? hintId : undefined"
          @update:model-value="onDays"
        >
          <RangeCalendarHeader class="mb-2 flex items-center justify-between gap-2">
            <RangeCalendarPrev
              :aria-label="previousLabel"
              :class="monthButton"
            >
              <ChevronLeft
                class="size-4"
                aria-hidden="true"
              />
            </RangeCalendarPrev>
            <RangeCalendarHeading class="text-body font-bold" />
            <RangeCalendarNext
              :aria-label="nextLabel"
              :class="monthButton"
            >
              <ChevronRight
                class="size-4"
                aria-hidden="true"
              />
            </RangeCalendarNext>
          </RangeCalendarHeader>

          <div class="flex flex-col gap-4 md:flex-row">
            <RangeCalendarGrid
              v-for="month in grid"
              :key="month.value.toString()"
              class="border-collapse select-none"
            >
              <RangeCalendarGridHead>
                <RangeCalendarGridRow class="flex">
                  <RangeCalendarHeadCell
                    v-for="day in weekDays"
                    :key="day"
                    :class="weekdayCell"
                  >
                    {{ day }}
                  </RangeCalendarHeadCell>
                </RangeCalendarGridRow>
              </RangeCalendarGridHead>
              <RangeCalendarGridBody>
                <RangeCalendarGridRow
                  v-for="(week, index) in month.rows"
                  :key="`${month.value.toString()}-${index}`"
                  class="flex"
                >
                  <RangeCalendarCell
                    v-for="date in week"
                    :key="date.toString()"
                    :date="date"
                    class="p-0"
                  >
                    <RangeCalendarCellTrigger
                      :day="date"
                      :month="month.value"
                      :class="rangeDayCell"
                    />
                  </RangeCalendarCell>
                </RangeCalendarGridRow>
              </RangeCalendarGridBody>
            </RangeCalendarGrid>
          </div>
        </RangeCalendarRoot>

        <div
          v-if="withTime"
          class="grid grid-cols-2 gap-3"
        >
          <div class="flex min-w-0 flex-col gap-1">
            <span class="text-body-sm font-semibold">{{ startLabel }}</span>
            <span class="text-body-sm text-ink-muted">{{ dayText(days.start) }}</span>
            <TimeField
              v-model="startClock"
              :label="startLabel"
              :hour-label="hourLabel"
              :minute-label="minuteLabel"
              :invalid="!!problem"
              class="self-start"
              data-time="start"
            />
          </div>
          <div class="flex min-w-0 flex-col gap-1">
            <span class="text-body-sm font-semibold">{{ endLabel }}</span>
            <span class="text-body-sm text-ink-muted">{{ dayText(days.end) }}</span>
            <TimeField
              v-model="endClock"
              :label="endLabel"
              :hour-label="hourLabel"
              :minute-label="minuteLabel"
              :invalid="!!problem"
              class="self-start"
              data-time="end"
            />
          </div>
        </div>

        <p
          v-if="hint"
          :id="hintId"
          class="max-w-xs text-body-sm text-ink-muted"
        >
          {{ hint }}
        </p>
        <p
          role="status"
          :class="problem ? 'text-body-sm text-danger' : 'sr-only'"
          data-range-problem
        >
          {{ problem }}
        </p>
      </div>
    </div>

    <template
      v-if="withTime"
      #actions
    >
      <Button
        size="sm"
        @click="open = false"
      >
        {{ cancelLabel }}
      </Button>
      <Button
        size="sm"
        variant="primary"
        :disabled="!draft || !!problem"
        data-range-apply
        @click="apply"
      >
        {{ applyLabel }}
      </Button>
    </template>
  </CalendarPopover>
</template>
