<!--
SPDX-FileCopyrightText: NOI Techpark <digital@noi.bz.it>

SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import { getLocalTimeZone, today } from '@internationalized/date'
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from 'reka-ui'
import type { DateValue } from 'reka-ui'
import { computed, ref, shallowRef, watch } from 'vue'
import Button from '../../actions/Button/Button.vue'
import CalendarPopover from '../calendar/CalendarPopover.vue'
import { dayCell, monthButton, weekdayCell } from '../calendar/classes'
import { atClock, clockOf, dayOf, formatter, resolvedLocale, startOfDay } from '../calendar/dates'
import TimeField from '../TimeField/TimeField.vue'

const props = withDefaults(
  defineProps<{
    /** Name of the field, read before its value. */
    label?: string
    /** Text of the field while there is no date. */
    placeholder?: string
    /** Adds a time, typed as `HH:mm`; the date is then applied with Apply. Without a time, picking a day applies it. */
    withTime?: boolean
    /** Earliest day that can be picked; its time is ignored. */
    min?: Date
    /** Latest day that can be picked; its time is ignored. */
    max?: Date
    /** Days that cannot be picked, besides those outside `min` and `max`; called with the start of the local day. */
    isDateDisabled?: (day: Date) => boolean
    /** BCP 47 locale of the month and weekday names and the field's text; the browser's when unset. */
    locale?: string
    /** First day of the week, `0` for Sunday to `6` for Saturday; the locale's when unset (Monday for `it` and `de`). */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
    /** Accessible name of the dialog and the title of the phone sheet. */
    dialogLabel?: string
    /** Label of the time. */
    timeLabel?: string
    /** Accessible name of the hour part of the time. */
    hourLabel?: string
    /** Accessible name of the minute part of the time. */
    minuteLabel?: string
    /** Label of the button that applies the date when there is a time. */
    applyLabel?: string
    /** Label of the button that closes the picker without changing the date. */
    cancelLabel?: string
    /** Accessible name of the phone sheet's close button. */
    closeLabel?: string
    /** Accessible name of the button that shows the previous month. */
    previousLabel?: string
    /** Accessible name of the button that shows the next month. */
    nextLabel?: string
    /** Disables the field. */
    disabled?: boolean
  }>(),
  {
    label: 'Date',
    placeholder: 'Choose a date',
    dialogLabel: 'Choose a date',
    timeLabel: 'Time',
    hourLabel: 'Hour',
    minuteLabel: 'Minute',
    applyLabel: 'Apply',
    cancelLabel: 'Cancel',
    closeLabel: 'Close',
    previousLabel: 'Previous month',
    nextLabel: 'Next month',
  },
)

const emit = defineEmits<{
  /** A date was applied; `v-model` has changed already. */
  apply: [date: Date]
  /** The picker closed without applying, through Cancel, Esc, a click outside or the sheet's close button. */
  cancel: []
}>()

/** The applied date in local time: the start of the day without a time. */
const model = defineModel<Date | undefined>()

const open = ref(false)
const day = shallowRef<DateValue>()
const clock = ref('00:00')
const placeholderMonth = shallowRef<DateValue>()
let applied = false

const locale = computed(() => resolvedLocale(props.locale))
const minDay = computed(() => (props.min ? dayOf(props.min) : undefined))
const maxDay = computed(() => (props.max ? dayOf(props.max) : undefined))
const fieldText = computed(() => (model.value ? formatter(locale.value, props.withTime).format(model.value) : props.placeholder))

function isDayDisabled(value: DateValue): boolean {
  return props.isDateDisabled?.(startOfDay(value)) ?? false
}

const draft = computed(() => (day.value ? (props.withTime ? atClock(day.value, clock.value) : startOfDay(day.value)) : undefined))

watch(open, (isOpen) => {
  if (isOpen) {
    applied = false
    day.value = model.value ? dayOf(model.value) : undefined
    if (model.value) clock.value = clockOf(model.value)
    placeholderMonth.value = day.value ?? maxDay.value ?? today(getLocalTimeZone())
    return
  }
  if (!applied) emit('cancel')
})

function commit(date: Date) {
  applied = true
  model.value = date
  emit('apply', date)
  open.value = false
}

// Picking the selected day again deselects it in the calendar; here it keeps that day.
function onDay(value: DateValue | undefined) {
  if (value) day.value = value
  if (!props.withTime && draft.value) commit(draft.value)
}

function apply() {
  if (draft.value) commit(draft.value)
}
</script>

<template>
  <CalendarPopover
    v-model:open="open"
    :label="label"
    :text="fieldText"
    :empty="!model"
    :dialog-label="dialogLabel"
    :close-label="closeLabel"
    :disabled="disabled"
  >
    <div class="flex flex-col gap-3 p-3">
      <CalendarRoot
        v-slot="{ weekDays, grid }"
        v-model:placeholder="placeholderMonth"
        :model-value="day"
        :locale="locale"
        :calendar-label="dialogLabel"
        :min-value="minDay"
        :max-value="maxDay"
        :is-date-disabled="isDayDisabled"
        :week-starts-on="weekStartsOn"
        weekday-format="short"
        fixed-weeks
        initial-focus
        @update:model-value="onDay"
      >
        <CalendarHeader class="mb-2 flex items-center justify-between gap-2">
          <CalendarPrev
            :aria-label="previousLabel"
            :class="monthButton"
          >
            <ChevronLeft
              class="size-4"
              aria-hidden="true"
            />
          </CalendarPrev>
          <CalendarHeading class="text-body font-bold" />
          <CalendarNext
            :aria-label="nextLabel"
            :class="monthButton"
          >
            <ChevronRight
              class="size-4"
              aria-hidden="true"
            />
          </CalendarNext>
        </CalendarHeader>

        <CalendarGrid
          v-for="month in grid"
          :key="month.value.toString()"
          class="border-collapse select-none"
        >
          <CalendarGridHead>
            <CalendarGridRow class="flex">
              <CalendarHeadCell
                v-for="weekday in weekDays"
                :key="weekday"
                :class="weekdayCell"
              >
                {{ weekday }}
              </CalendarHeadCell>
            </CalendarGridRow>
          </CalendarGridHead>
          <CalendarGridBody>
            <CalendarGridRow
              v-for="(week, index) in month.rows"
              :key="`${month.value.toString()}-${index}`"
              class="flex"
            >
              <CalendarCell
                v-for="date in week"
                :key="date.toString()"
                :date="date"
                class="p-0"
              >
                <CalendarCellTrigger
                  :day="date"
                  :month="month.value"
                  :class="dayCell"
                />
              </CalendarCell>
            </CalendarGridRow>
          </CalendarGridBody>
        </CalendarGrid>
      </CalendarRoot>

      <div
        v-if="withTime"
        class="flex items-center justify-between gap-3"
      >
        <span class="text-body-sm font-semibold">{{ timeLabel }}</span>
        <TimeField
          v-model="clock"
          :label="timeLabel"
          :hour-label="hourLabel"
          :minute-label="minuteLabel"
        />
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
        :disabled="!draft"
        data-date-apply
        @click="apply"
      >
        {{ applyLabel }}
      </Button>
    </template>
  </CalendarPopover>
</template>
