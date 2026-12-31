import {
  EventCalendar,
  type CalendarEvent
} from '@/components/ui/event-calendar'
import { toast, Toaster } from '@/components/ui/toast'

const events: CalendarEvent[] = [
  {
    id: '1',
    title: 'Tết break',
    start: new Date(2026, 1, 16),
    end: new Date(2026, 1, 20),
    allDay: true,
    tone: 'highlight'
  },
  {
    id: '2',
    title: 'Family meeting',
    start: new Date(2026, 1, 21, 8),
    end: new Date(2026, 1, 21, 11),
    tone: 'primary'
  },
  {
    id: '3',
    title: 'Dentist',
    start: new Date(2026, 1, 10, 9, 30),
    end: new Date(2026, 1, 10, 10),
    tone: 'info'
  },
  {
    id: '4',
    title: 'Wrapping bánh chưng',
    start: new Date(2026, 1, 14, 14),
    end: new Date(2026, 1, 14, 18)
  },
  {
    id: '5',
    title: 'Fetch the grandparents',
    start: new Date(2026, 1, 14, 16),
    end: new Date(2026, 1, 14, 17),
    tone: 'success'
  }
]

export default function EventCalendarDemo() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <EventCalendar
        events={events}
        defaultDate={new Date(2026, 1, 14)}
        lunar
        onEventClick={(event) => toast({ title: event.title })}
      />
      <Toaster />
    </div>
  )
}
