import { LichBloc } from '@/components/ui/lich-bloc'

export default function LichBlocDemo() {
  // Starts on the last day of the year Ất Tỵ: one turn forward is Tết
  return <LichBloc defaultDate={new Date(2026, 1, 16)} navigation locale='en' />
}
