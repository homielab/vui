// The words components write or read out by themselves, in both languages; `VuiProvider` picks one.
// One export per component, so a bundle only carries the words it uses. Calendar and DatePicker keep
// theirs in their own files, beside the date functions they need.

export const comboboxText = {
  vi: {
    empty: 'Không tìm thấy mục nào',
    loading: 'Đang tải…',
    clear: 'Xoá lựa chọn',
    open: 'Mở danh sách',
    remove: (name: string) => `Bỏ ${name}`
  },
  en: {
    empty: 'Nothing found',
    loading: 'Loading…',
    clear: 'Clear',
    open: 'Open the list',
    remove: (name: string) => `Remove ${name}`
  }
}

export const addressSelectText = {
  vi: {
    province: 'Tỉnh, thành phố',
    ward: 'Phường, xã, đặc khu',
    provincePlaceholder: 'Gõ để tìm, ví dụ "hcm"',
    provinceFirst: 'Chọn tỉnh, thành phố trước.',
    loadError: 'Không tải được danh sách phường, xã.',
    retry: 'Thử lại'
  },
  en: {
    province: 'Province or city',
    ward: 'Ward, commune or special zone',
    provincePlaceholder: 'Type to search, e.g. "hcm"',
    provinceFirst: 'Choose a province or city first.',
    loadError: 'The list of wards did not load.',
    retry: 'Try again'
  }
}

export const numberFieldText = {
  vi: { decrement: 'Giảm', increment: 'Tăng' },
  en: { decrement: 'Decrease', increment: 'Increase' }
}

export const textareaText = {
  vi: {
    remaining: (n: number) => (n > 0 ? `Còn ${n} ký tự` : n === 0 ? 'Đã hết số ký tự cho phép' : `Vượt ${-n} ký tự`)
  },
  en: {
    remaining: (n: number) => {
      const count = `${Math.abs(n)} ${Math.abs(n) === 1 ? 'character' : 'characters'}`
      return n > 0 ? `${count} left` : n === 0 ? 'No characters left' : `${count} too many`
    }
  }
}

export const ratingText = {
  vi: {
    item: (value: number, max: number) => `${value} trên ${max}`,
    score: (value: number, max: number) => `${value} trên ${max} điểm`
  },
  en: {
    item: (value: number, max: number) => `${value} out of ${max}`,
    score: (value: number, max: number) => `Rated ${value} out of ${max}`
  }
}

export const phoneText = {
  vi: {
    mobile: 'Di động',
    landline: 'Máy bàn',
    invalid: 'Số điện thoại gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09 (máy bàn: 11 số, bắt đầu bằng 02), hoặc viết +84.'
  },
  en: {
    mobile: 'Mobile',
    landline: 'Landline',
    invalid: 'A Vietnamese phone number has 10 digits and starts with 03, 05, 07, 08 or 09 (landline: 11 digits, starting with 02), or is written with +84.'
  }
}

export const cccdText = {
  vi: {
    readback: (province: string, code: string, sex: 'nam' | 'nữ', year: number) => `${province} (mã ${code}) · ${sex} · sinh năm ${year}`,
    invalid: 'Số căn cước gồm 12 chữ số; ba số đầu là mã tỉnh nơi đăng ký khai sinh.'
  },
  en: {
    readback: (province: string, code: string, sex: 'nam' | 'nữ', year: number) =>
      `${province} (code ${code}) · ${sex === 'nam' ? 'male' : 'female'} · born in ${year}`,
    invalid: 'A citizen ID number has 12 digits; the first three are the code of the province where the birth was registered.'
  }
}

export const paginationText = {
  vi: { nav: 'Phân trang', previous: 'Trước', next: 'Sau', page: (n: number) => `Trang ${n}` },
  en: { nav: 'Pagination', previous: 'Previous', next: 'Next', page: (n: number) => `Page ${n}` }
}

export const tableText = {
  vi: {
    label: 'Bảng',
    loading: 'Đang tải dữ liệu',
    ascending: 'tăng dần',
    descending: 'giảm dần',
    selectAll: 'Chọn tất cả'
  },
  en: {
    label: 'Table',
    loading: 'Loading data',
    ascending: 'sorted ascending',
    descending: 'sorted descending',
    selectAll: 'Select all'
  }
}

type ChartPoint = { name: string; label: string }

export const chartText = {
  vi: {
    empty: 'Chưa có số liệu',
    table: 'Bảng số liệu',
    heading: 'Mục',
    value: 'Giá trị',
    share: 'Tỉ lệ',
    other: 'Khác',
    units: [[1e9, '\u00a0tỷ'], [1e6, '\u00a0tr'], [1e3, '\u00a0nghìn']] as [number, string][],
    extremes: (high: ChartPoint, highValue: string, low: ChartPoint, lowValue: string) =>
      `Cao nhất: ${high.name}, ${high.label}, ${highValue}. Thấp nhất: ${low.name}, ${low.label}, ${lowValue}.`,
    trend: (name: string, first: string, last: string, low: string, high: string) =>
      `${name}: từ ${first} đến ${last}, thấp nhất ${low}, cao nhất ${high}.`,
    parts: (total: string, name: string, share: string) => `Tổng ${total}. Lớn nhất: ${name}, ${share}.`,
    line: (first: string, last: string, low: string, high: string) => `từ ${first} đến ${last}, thấp nhất ${low}, cao nhất ${high}. Số liệu:`
  },
  en: {
    empty: 'No data yet',
    table: 'Data table',
    heading: 'Item',
    value: 'Value',
    share: 'Share',
    other: 'Other',
    units: [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']] as [number, string][],
    extremes: (high: ChartPoint, highValue: string, low: ChartPoint, lowValue: string) =>
      `Highest: ${high.name}, ${high.label}, ${highValue}. Lowest: ${low.name}, ${low.label}, ${lowValue}.`,
    trend: (name: string, first: string, last: string, low: string, high: string) =>
      `${name}: from ${first} to ${last}, lowest ${low}, highest ${high}.`,
    parts: (total: string, name: string, share: string) => `Total ${total}. Largest: ${name}, ${share}.`,
    line: (first: string, last: string, low: string, high: string) => `from ${first} to ${last}, lowest ${low}, highest ${high}. Data:`
  }
}
