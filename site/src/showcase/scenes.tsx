// The live parts of the showcase page (src/components/Showcase.astro): real registry components,
// one island per hour of the last day of the lunar year.
import { useState, type ReactNode } from 'react'

import { Avatar, AvatarGroup } from '@/components/ui/avatar'
import { BarChart } from '@/components/ui/bar-chart'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CauDoi } from '@/components/ui/cau-doi'
import { ChatBubble, ChatList } from '@/components/ui/chat-bubble'
import { Checkbox } from '@/components/ui/checkbox'
import { Countdown } from '@/components/ui/countdown'
import { LiXi } from '@/components/ui/li-xi'
import { LichBloc } from '@/components/ui/lich-bloc'
import { List, ListItem } from '@/components/ui/list'
import { NumberField } from '@/components/ui/number-field'
import { Progress } from '@/components/ui/progress'
import { RadialProgress } from '@/components/ui/radial-progress'
import { Seal } from '@/components/ui/seal'
import { Slider } from '@/components/ui/slider'
import { Stat, Stats } from '@/components/ui/stat'
import { Switch } from '@/components/ui/switch'
import { Tag } from '@/components/ui/tag'
import { Toggle, ToggleGroup } from '@/components/ui/toggle-group'
import { Tree, type TreeNode } from '@/components/ui/tree'
import { VietQR } from '@/components/ui/vietqr'
import { VnIcon, type VnIconName } from '@/components/ui/vn-icon'
import { ZodiacIcon } from '@/components/ui/zodiac'
import { VuiProvider } from '@/lib/locale'
import { lunarYearName, zodiac } from '@/lib/lunar'
import { docSoTienVND, formatVND } from '@/lib/vnd'

import { transfer } from '../commerce-sample'

type Lang = 'vi' | 'en'
interface SceneProps {
  lang: Lang
}
interface TetProps extends SceneProps {
  /** Tết, the first day of the lunar year, set when the docs are built. */
  tet: { year: number; month: number; day: number }
}

/** The landscape (Showcase.astro) listens: 'lamps' with true or false, 'fireworks' with a number of bursts. */
const tell = (name: 'lamps' | 'fireworks', detail: boolean | number) => dispatchEvent(new CustomEvent(`showcase:${name}`, { detail }))

const Scene = ({ lang, children }: SceneProps & { children: ReactNode }) => <VuiProvider locale={lang}>{children}</VuiProvider>

export function TearCalendar({ lang, tet }: TetProps) {
  const eve = new Date(tet.year, tet.month - 1, tet.day - 1)
  const newYear = new Date(tet.year, tet.month - 1, tet.day)
  const [torn, setTorn] = useState(false)
  const t = lang === 'en' ? { tear: 'Tear off today', back: 'Put the sheet back' } : { tear: 'Xé tờ hôm nay', back: 'Dán tờ lịch lại' }
  return (
    <Scene lang={lang}>
      <div className='tear' data-torn={torn || undefined}>
        <div className='tear-block'>
          {/* The sheet under it is there to see, and becomes the day once the top one is gone */}
          <div aria-hidden={!torn}>
            <LichBloc date={newYear} />
          </div>
          <div className='tear-top' aria-hidden={torn}>
            <LichBloc date={eve} />
          </div>
        </div>
        <Button variant='secondary' onClick={() => setTorn(!torn)}>
          {torn ? t.back : t.tear}
        </Button>
      </div>
    </Scene>
  )
}

const CHORES = {
  vi: ['Dựng cây nêu trước sân', 'Lau bàn thờ, bày mâm ngũ quả', 'Vớt bánh chưng', 'Trả hết nợ cũ', 'Gọi con cháu về ăn tất niên'],
  en: ['Raise the Tết pole in the yard', 'Clean the altar, set out the five fruits', 'Lift out the bánh chưng', 'Pay off old debts', 'Call the children home for dinner']
}

export function Chores({ lang }: SceneProps) {
  const [done, setDone] = useState([true, true, false, false, false])
  const count = done.filter(Boolean).length
  const all = count === done.length
  const t =
    lang === 'en'
      ? { title: 'Before midnight', label: 'Done', all: 'All done. Sit down, have some tea.' }
      : { title: 'Xong trước giao thừa', label: 'Đã xong', all: 'Xong hết rồi. Ngồi xuống uống chén trà.' }
  return (
    <Scene lang={lang}>
      <Card title={t.title}>
        <div className='stack'>
          {CHORES[lang].map((label, i) => (
            <Checkbox key={label} label={label} checked={done[i]} onChange={() => setDone(done.map((v, j) => (i === j ? !v : v)))} />
          ))}
          <Progress label={t.label} value={count} max={done.length} format={(v, m) => `${v}/${m}`} tone={all ? 'success' : 'primary'} />
          <p className='note' role='status'>
            {all ? t.all : ''}
          </p>
        </div>
      </Card>
    </Scene>
  )
}

const GOODS: { id: string; icon: VnIconName; price: number; start: number; vi: string; en: string }[] = [
  { id: 'dao', icon: 'hoa-dao', price: 350_000, start: 1, vi: 'Cành đào phai', en: 'Peach branch' },
  { id: 'banh', icon: 'banh-chung', price: 65_000, start: 4, vi: 'Bánh chưng', en: 'Bánh chưng' },
  { id: 'tra', icon: 'am-tra', price: 180_000, start: 1, vi: 'Chè shan tuyết', en: 'Snow shan tea' }
]

export function Market({ lang }: SceneProps) {
  const [qty, setQty] = useState(() => GOODS.map((g) => g.start))
  const total = GOODS.reduce((sum, g, i) => sum + g.price * qty[i], 0)
  const t =
    lang === 'en'
      ? { each: 'each', sum: 'Total', note: 'Sample code: it leads to the public relief account of the Vietnam Fatherland Front.', empty: 'Nothing in the basket yet.' }
      : { each: 'một phần', sum: 'Tổng cộng', note: 'Mã ví dụ: trỏ tới tài khoản cứu trợ công khai của Mặt trận Tổ quốc Việt Nam.', empty: 'Giỏ chưa có gì.' }
  return (
    <Scene lang={lang}>
      <div className='market'>
        <div className='goods'>
          {GOODS.map((g, i) => (
            <article className='good' key={g.id}>
              <VnIcon name={g.icon} size='4.5rem' />
              <h3>{g[lang]}</h3>
              <p>
                {formatVND(g.price)} {t.each}
              </p>
              <NumberField label={lang === 'en' ? `How many: ${g.en}` : `Số lượng ${g.vi.toLowerCase()}`} min={0} max={20} value={qty[i]} onValueChange={(v) => setQty(qty.map((q, j) => (i === j ? (v ?? 0) : q)))} />
            </article>
          ))}
          <div className='total' role='status'>
            <span>{t.sum}</span>
            <strong>{formatVND(total)}</strong>
            <span lang='vi'>{docSoTienVND(total)}</span>
          </div>
        </div>
        <div className='pay'>
          {total > 0 ? <VietQR bin={transfer.bin} bankName={transfer.bankName} account={transfer.account} amount={total} memo='Cho Tet' card /> : <p>{t.empty}</p>}
          <p className='note'>{t.note}</p>
        </div>
      </div>
    </Scene>
  )
}

const person = (id: string, name: string, children?: TreeNode[]): TreeNode => ({
  id,
  label: name,
  icon: <Avatar name={name} size='sm' decorative />,
  children
})
const FAMILY = [
  person('loc', 'Vạn Văn Lộc', [
    person('minh', 'Vạn Văn Minh', [person('sen', 'Vạn Thị Sen'), person('an', 'Vạn Gia An')]),
    person('hoa', 'Vạn Thị Hòa', [person('bach', 'Lê Xuân Bách')])
  ])
]

export function Family({ lang }: SceneProps) {
  return (
    <Scene lang={lang}>
      <Tree aria-label={lang === 'en' ? 'Family tree of the Vạn family' : 'Phả đồ họ Vạn'} items={FAMILY} variant='pha-do' defaultExpanded={['loc', 'minh', 'hoa']} />
    </Scene>
  )
}

export function BirthYear({ lang, tet }: TetProps) {
  const [year, setYear] = useState(1990)
  const z = zodiac(year)
  const t =
    lang === 'en'
      ? { label: 'Born in the lunar year', animal: 'Animal', name: 'Year name', age: `Age after Tết ${tet.year}`, ageNote: 'counted the traditional way' }
      : { label: 'Sinh năm âm lịch', animal: 'Con giáp', name: 'Năm', age: `Tuổi mụ sau Tết ${tet.year}`, ageNote: 'tính cả tuổi trong bụng mẹ' }
  return (
    <Scene lang={lang}>
      <div className='birth'>
        <div className='birth-animal'>
          <ZodiacIcon year={year} size='lg' decorative key={z.chi} />
          <Seal size='lg' decorative>
            {lunarYearName(year).split(' ')}
          </Seal>
        </div>
        <Slider label={t.label} min={1930} max={tet.year} value={year} onValueChange={setYear} format={String} />
        <Stats>
          <Stat label={t.animal} value={lang === 'en' ? z.en : z.animal} description={`${t.name} ${lunarYearName(year)}`} />
          <Stat label={t.age} value={tet.year - year + 1} description={t.ageNote} />
        </Stats>
      </div>
    </Scene>
  )
}

const CHAT = {
  vi: {
    first: [
      ['Bà ngoại', '14:40', 'Nồi bánh sôi từ sáng, còn hai tiếng nữa thì vớt.'],
      ['Bác Minh', '14:52', 'Xe con qua cầu rồi, tầm 4 giờ tới nhà.']
    ],
    replies: ['Con mang thêm củi nhé', 'Để dành con cái bánh con'],
    answer: 'Có phần cả nhà rồi, về mau kẻo tối!',
    sent: 'Đã gửi'
  },
  en: {
    first: [
      ['Grandma', '14:40', 'The pot has boiled since morning. Two more hours.'],
      ['Uncle Minh', '14:52', 'We are over the bridge, home around four.']
    ],
    replies: ["I'll bring more firewood", 'Save the little one for me'],
    answer: 'There is one for everybody. Hurry home before dark!',
    sent: 'Sent'
  }
}

export function Kitchen({ lang }: SceneProps) {
  const [sent, setSent] = useState<string[]>([])
  const c = CHAT[lang]
  const t =
    lang === 'en'
      ? { pot: 'The pot of bánh chưng', hours: '10 of 12 hours', chat: 'Family chat', quick: 'Quick replies' }
      : { pot: 'Nồi bánh chưng', hours: '10 trên 12 tiếng', chat: 'Nhóm cả nhà', quick: 'Trả lời nhanh' }
  return (
    <Scene lang={lang}>
      <div className='kitchen'>
        <div className='pot'>
          <RadialProgress value={10} max={12} size='lg' label={t.pot} valueText={t.hours}>
            10/12
          </RadialProgress>
          <strong>{t.pot}</strong>
          <span>{t.hours}</span>
          <VnIcon name='banh-chung' size='3rem' />
        </div>
        <div className='chat'>
          <div className='chat-head'>
            <strong>{t.chat}</strong>
            <AvatarGroup max={3} size='sm'>
              <Avatar name='Vạn Văn Minh' />
              <Avatar name='Vạn Thị Hòa' />
              <Avatar name='Vạn Thị Sen' />
              <Avatar name='Vạn Gia An' />
              <Avatar name='Lê Xuân Bách' />
            </AvatarGroup>
          </div>
          <ChatList aria-label={t.chat} aria-live='polite'>
            {c.first.map(([name, time, text]) => (
              <li key={time}>
                <ChatBubble name={name} time={time} avatar={<Avatar name={name} size='sm' decorative />}>
                  {text}
                </ChatBubble>
              </li>
            ))}
            {sent.map((text) => (
              <li key={text}>
                <ChatBubble side='end' status={c.sent}>
                  {text}
                </ChatBubble>
              </li>
            ))}
            {sent.length === c.replies.length ? (
              <li>
                <ChatBubble name={c.first[0][0]} time='15:00' avatar={<Avatar name={c.first[0][0]} size='sm' decorative />}>
                  {c.answer}
                </ChatBubble>
              </li>
            ) : null}
          </ChatList>
          <div className='replies' role='group' aria-label={t.quick}>
            {c.replies
              .filter((r) => !sent.includes(r))
              .map((r) => (
                <Button key={r} variant='secondary' size='sm' onClick={() => setSent([...sent, r])}>
                  {r}
                </Button>
              ))}
          </div>
        </div>
        <div className='chart'>
          <BarChart
            title={lang === 'en' ? 'Bánh chưng wrapped, by person' : 'Mỗi người gói được mấy cái'}
            labels={lang === 'en' ? ['Grandma', 'Uncle Minh', 'Aunt Hòa', 'Sen', 'An'] : ['Bà ngoại', 'Bác Minh', 'Cô Hòa', 'Sen', 'An']}
            series={[{ name: lang === 'en' ? 'Cakes' : 'Số bánh', values: [18, 9, 12, 5, 2] }]}
            orientation='horizontal'
            showValues
            height={260}
          />
        </div>
      </div>
    </Scene>
  )
}

const COUPLETS: Record<string, { top: string; lines: [string, string] }> = {
  mam: { top: 'Cung chúc tân xuân', lines: ['Thịt mỡ, dưa hành, câu đối đỏ', 'Cây nêu, tràng pháo, bánh chưng xanh'] },
  phuc: { top: 'Vạn sự như ý', lines: ['Tân niên hạnh phúc bình an tiến', 'Xuân nhật vinh hoa phú quý lai'] }
}

export function Dinner({ lang }: SceneProps) {
  const [pair, setPair] = useState('mam')
  const [lamps, setLamps] = useState(true)
  const t =
    lang === 'en'
      ? {
          choose: 'Couplet', mam: 'Tết table', phuc: 'Good wishes', lamps: 'Light the village lanterns', hint: 'Look at the houses behind this page.', table: 'On the table tonight',
          dishes: [['mam-ngu-qua', 'Five-fruit tray', 'For the altar'], ['banh-chung', 'Bánh chưng', 'Still warm'], ['am-tra', 'Lotus tea', 'For the elders'], ['hoa-mai', 'Apricot blossom', 'Sent from the South']]
        }
      : {
          choose: 'Câu đối', mam: 'Mâm cỗ Tết', phuc: 'Lời chúc', lamps: 'Thắp đèn cả làng', hint: 'Nhìn những ngôi nhà phía sau trang.', table: 'Trên bàn tối nay',
          dishes: [['mam-ngu-qua', 'Mâm ngũ quả', 'Bày bàn thờ'], ['banh-chung', 'Bánh chưng', 'Vừa vớt, còn ấm'], ['am-tra', 'Trà ướp sen', 'Mời ông bà'], ['hoa-mai', 'Cành mai', 'Gửi từ trong Nam']]
        }
  return (
    <Scene lang={lang}>
      <div className='dinner'>
        <div className='couplet'>
          <CauDoi key={pair} {...COUPLETS[pair]} lang='vi' label={lang === 'en' ? 'Tết couplet' : 'Câu đối Tết'} />
          <ToggleGroup aria-label={t.choose} value={[pair]} onValueChange={(v) => v[0] && setPair(String(v[0]))}>
            <Toggle value='mam'>{t.mam}</Toggle>
            <Toggle value='phuc'>{t.phuc}</Toggle>
          </ToggleGroup>
        </div>
        <div className='stack'>
          <Card>
            <Switch
              label={t.lamps}
              hint={t.hint}
              checked={lamps}
              onChange={(e) => {
                setLamps(e.currentTarget.checked)
                tell('lamps', e.currentTarget.checked)
              }}
            />
          </Card>
          <h3>{t.table}</h3>
          <List>
            {t.dishes.map(([icon, title, note], i) => (
              <ListItem key={icon} start={<VnIcon name={icon as VnIconName} size='2rem' />} title={title} end={<Tag tone={(['accent', 'success', 'info', 'highlight'] as const)[i]}>{note}</Tag>} />
            ))}
          </List>
        </div>
      </div>
    </Scene>
  )
}

const WISHES = {
  vi: [['Sức khoẻ dồi dào', 'Ông nội', 50_000], ['Học hành tấn tới', 'Bà ngoại', 100_000], ['Hay ăn chóng lớn', 'Bác Minh', 20_000]],
  en: [['Health all year', 'Grandpa', 50_000], ['Do well at school', 'Grandma', 100_000], ['Eat well, grow fast', 'Uncle Minh', 20_000]]
} as const

export function Midnight({ lang, tet }: TetProps) {
  const [open, setOpen] = useState<number[]>([])
  const t =
    lang === 'en'
      ? { left: `Until Tết ${lunarYearName(tet.year)}`, pick: 'Happy New Year', open: 'Open', from: 'From', nth: ['first', 'second', 'third'] }
      : { left: `Còn tới Tết ${lunarYearName(tet.year)}`, pick: 'Chúc mừng năm mới', open: 'Mở phong', from: '', nth: ['thứ nhất', 'thứ hai', 'thứ ba'] }
  return (
    <Scene lang={lang}>
      <div className='midnight'>
        <Countdown to={Date.UTC(tet.year, tet.month - 1, tet.day) - 7 * 3_600_000} label={t.left} />
        <div className='envelopes'>
          {WISHES[lang].map(([wish, from, amount], i) => {
            const opened = open.includes(i)
            return (
              <div className='envelope' key={wish}>
                <div className='envelope-turn' data-open={opened || undefined} role='status'>
                  {opened ? <LiXi greeting={wish} from={from} amount={amount} mark='seal' seal={lunarYearName(tet.year).split(' ')} /> : <LiXi greeting={t.pick} />}
                </div>
                <Button
                  variant='accent'
                  aria-disabled={opened}
                  aria-label={lang === 'en' ? `Open the ${t.nth[i]} envelope` : `Mở phong ${t.nth[i]}`}
                  onClick={() => {
                    setOpen([...open, i])
                    tell('fireworks', 3)
                  }}
                >
                  {t.open}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </Scene>
  )
}
