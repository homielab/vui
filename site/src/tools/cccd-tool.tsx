// Tool page "read a citizen ID number": CccdInput + parseCCCD. The number stays in this component's state.
import { useState } from 'react'

import { formatCCCD, parseCCCD } from '../../../registry/vui/lib/vn-id'
import { Button } from '../../../registry/vui/ui/button'
import { CccdInput } from '../../../registry/vui/ui/id-input'
import { cccdProblem, EXAMPLE_CCCD } from './cccd-check'

const TEXT = {
  vi: {
    label: 'Số căn cước (12 số)',
    hint: 'Số chỉ được đọc trong trình duyệt này, không lưu, không gửi đi.',
    example: 'Điền số ví dụ (số bịa)',
    clear: 'Xoá số',
    empty: 'Nhập đủ 12 số để đọc.',
    province: 'Nơi đăng ký khai sinh',
    provinceOf: (name: string, code: string) => `${name} (mã ${code})`,
    sex: 'Giới tính',
    male: 'Nam',
    female: 'Nữ',
    century: 'Thế kỷ sinh',
    centuryOf: (year: number) => (year < 2000 ? 'Thế kỷ 20 (1900–1999)' : 'Thế kỷ 21 (2000–2099)'),
    year: 'Năm sinh',
    problems: {
      length: 'Số căn cước gồm đúng 12 chữ số; bạn xem lại có thiếu số nào không.',
      province: 'Ba số đầu không phải mã tỉnh nào. Nếu khai sinh ở nước ngoài thì đó là mã quốc gia, công cụ chưa đọc được.',
      century: 'Số thứ tư (giới tính và thế kỷ) phải từ 0 đến 3 với người sinh từ 1900 đến 2099.',
      year: 'Số thứ tư đến thứ sáu cho ra năm sinh ở tương lai; bạn xem lại ba số này.'
    }
  },
  en: {
    label: 'Citizen ID number (12 digits)',
    hint: 'Read in this browser only; not stored, not sent anywhere.',
    example: 'Fill in an example (made up)',
    clear: 'Clear',
    empty: 'Type all 12 digits to read the number.',
    province: 'Birth registered in',
    provinceOf: (name: string, code: string) => `${name} (code ${code})`,
    sex: 'Sex',
    male: 'Male',
    female: 'Female',
    century: 'Century of birth',
    centuryOf: (year: number) => (year < 2000 ? '20th century (1900–1999)' : '21st century (2000–2099)'),
    year: 'Year of birth',
    problems: {
      length: 'A citizen ID number has exactly 12 digits; check whether one is missing.',
      province: 'The first three digits are no province code. For a birth registered abroad they are a country code, which this tool does not read.',
      century: 'The fourth digit (sex and century) must be 0 to 3 for anyone born from 1900 to 2099.',
      year: 'The fourth to sixth digits give a birth year in the future; check those three.'
    }
  }
}

export default function CccdTool({ lang = 'vi' }: { lang?: 'vi' | 'en' }) {
  const t = TEXT[lang]
  const [text, setText] = useState('')
  const id = parseCCCD(text)
  const problem = cccdProblem(text)
  return (
    <div className='vui-tool-body'>
      <CccdInput
        label={t.label}
        hint={t.hint}
        size='lg'
        value={text}
        onValueChange={setText}
        readback={false}
        // Too short is an error only after leaving the field; the others show at the 12th digit
        invalidMessage={t.problems.length}
        error={problem && problem !== 'length' ? t.problems[problem] : undefined}
      />
      <div className='vui-tool-actions'>
        <Button variant='secondary' onClick={() => setText(formatCCCD(EXAMPLE_CCCD))}>
          {t.example}
        </Button>
        {text && (
          <Button variant='quiet' onClick={() => setText('')}>
            {t.clear}
          </Button>
        )}
      </div>
      <div className='vui-tool-result' aria-live='polite'>
        {id ? (
          <dl className='vui-tool-facts'>
            <div>
              <dt>{t.province}</dt>
              <dd>{t.provinceOf(id.province, id.provinceCode)}</dd>
            </div>
            <div>
              <dt>{t.sex}</dt>
              <dd>{id.sex === 'nam' ? t.male : t.female}</dd>
            </div>
            <div>
              <dt>{t.century}</dt>
              <dd>{t.centuryOf(id.birthYear)}</dd>
            </div>
            <div>
              <dt>{t.year}</dt>
              <dd>{id.birthYear}</dd>
            </div>
          </dl>
        ) : (
          <p className='vui-tool-empty'>{t.empty}</p>
        )}
      </div>
    </div>
  )
}
