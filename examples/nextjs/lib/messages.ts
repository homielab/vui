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
    total: 'Tổng',
    units: [[1e9, '\u00a0tỷ'], [1e6, '\u00a0tr'], [1e3, '\u00a0nghìn']] as [number, string][],
    extremes: (high: ChartPoint, highValue: string, low: ChartPoint, lowValue: string) =>
      `Cao nhất: ${high.name}, ${high.label}, ${highValue}. Thấp nhất: ${low.name}, ${low.label}, ${lowValue}.`,
    trend: (name: string, first: string, last: string, low: string, high: string) =>
      `${name}: từ ${first} đến ${last}, thấp nhất ${low}, cao nhất ${high}.`,
    parts: (total: string, name: string, share: string) => `Tổng ${total}. Lớn nhất: ${name}, ${share}.`,
    scatter: (count: number, x: string, xs: string, y: string, ys: string) => `${count} điểm. ${x}: ${xs}. ${y}: ${ys}.`,
    line: (first: string, last: string, low: string, high: string) => `từ ${first} đến ${last}, thấp nhất ${low}, cao nhất ${high}. Số liệu:`
  },
  en: {
    empty: 'No data yet',
    table: 'Data table',
    heading: 'Item',
    value: 'Value',
    share: 'Share',
    other: 'Other',
    total: 'Total',
    units: [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']] as [number, string][],
    extremes: (high: ChartPoint, highValue: string, low: ChartPoint, lowValue: string) =>
      `Highest: ${high.name}, ${high.label}, ${highValue}. Lowest: ${low.name}, ${low.label}, ${lowValue}.`,
    trend: (name: string, first: string, last: string, low: string, high: string) =>
      `${name}: from ${first} to ${last}, lowest ${low}, highest ${high}.`,
    parts: (total: string, name: string, share: string) => `Total ${total}. Largest: ${name}, ${share}.`,
    scatter: (count: number, x: string, xs: string, y: string, ys: string) => `${count} ${count === 1 ? 'point' : 'points'}. ${x}: ${xs}. ${y}: ${ys}.`,
    line: (first: string, last: string, low: string, high: string) => `from ${first} to ${last}, lowest ${low}, highest ${high}. Data:`
  }
}

export const alertText = {
  vi: { info: 'Thông tin', success: 'Thành công', accent: 'Cảnh báo', danger: 'Lỗi' },
  en: { info: 'Information', success: 'Success', accent: 'Warning', danger: 'Error' }
}

export const avatarText = {
  vi: { more: (n: number) => `và ${n} người khác` },
  en: { more: (n: number) => `and ${n} ${n === 1 ? 'other' : 'others'}` }
}

export const breadcrumbText = {
  vi: { label: 'Đường dẫn' },
  en: { label: 'Breadcrumb' }
}

export const carouselText = {
  vi: {
    previous: 'Ảnh trước',
    next: 'Ảnh sau',
    pick: 'Chọn ảnh',
    slide: (n: number, total: number) => `${n} trên ${total}`,
    dot: (n: number) => `Ảnh ${n}`
  },
  en: {
    previous: 'Previous slide',
    next: 'Next slide',
    pick: 'Choose a slide',
    slide: (n: number, total: number) => `${n} of ${total}`,
    dot: (n: number) => `Slide ${n}`
  }
}

export const cauDoiText = {
  vi: { label: 'Câu đối' },
  en: { label: 'Parallel lines' }
}

export const commandText = {
  vi: {
    placeholder: 'Gõ lệnh hoặc tên cần tìm…',
    title: 'Bảng lệnh',
    input: 'Tìm lệnh',
    empty: 'Không thấy lệnh nào',
    loading: 'Đang tải…',
    move: 'chọn',
    run: 'chạy',
    close: 'đóng'
  },
  en: {
    placeholder: 'Type a command or a name…',
    title: 'Command palette',
    input: 'Search commands',
    empty: 'No command found',
    loading: 'Loading…',
    move: 'move',
    run: 'run',
    close: 'close'
  }
}

export const countdownText = {
  vi: { days: 'ngày', hours: 'giờ', minutes: 'phút', seconds: 'giây' },
  en: { days: 'days', hours: 'hours', minutes: 'minutes', seconds: 'seconds' }
}

/** Dialog and Drawer. */
export const dialogText = {
  vi: { close: 'Đóng' },
  en: { close: 'Close' }
}

export const hoaGiapText = {
  vi: { previous: '60 năm trước', next: '60 năm sau', today: 'năm nay' },
  en: { previous: '60 years earlier', next: '60 years later', today: 'this year' }
}

export const hoverGalleryText = {
  vi: { pick: (n: number, total: number, name?: string) => `Ảnh ${n} trên ${total}${name ? `: ${name}` : ''}` },
  en: { pick: (n: number, total: number, name?: string) => `Picture ${n} of ${total}${name ? `: ${name}` : ''}` }
}

export const liXiText = {
  vi: { label: 'Bao lì xì', greeting: 'Chúc mừng năm mới' },
  en: { label: 'Red envelope', greeting: 'Happy New Year' }
}

export const meritCardText = {
  vi: { title: 'Phiếu Bé Ngoan' },
  en: { title: 'Merit Card' }
}

export const mockupText = {
  vi: { code: 'Mã nguồn' },
  en: { code: 'Source code' }
}

/** Navbar, NavMenu and Dock. */
export const navText = {
  vi: { main: 'Chính', contents: 'Mục lục', open: 'Mở menu' },
  en: { main: 'Main', contents: 'Contents', open: 'Open menu' }
}

export const resizableText = {
  vi: { resize: 'Đổi cỡ khung' },
  en: { resize: 'Resize panel' }
}

export const skipLinkText = {
  vi: { label: 'Tới nội dung chính' },
  en: { label: 'Skip to main content' }
}

export const spinnerText = {
  vi: { label: 'Đang tải' },
  en: { label: 'Loading' }
}

export const statText = {
  vi: { up: 'Tăng', down: 'Giảm', flat: 'Không đổi' },
  en: { up: 'Up', down: 'Down', flat: 'No change' }
}

export const stepsText = {
  vi: { done: 'đã xong', danger: 'có lỗi' },
  en: { done: 'done', danger: 'has an error' }
}

export const textRotateText = {
  vi: { pause: 'Dừng chữ chạy' },
  en: { pause: 'Stop the moving words' }
}

export const themeToggleText = {
  vi: { toDark: 'Chuyển sang giao diện tối', toLight: 'Chuyển sang giao diện sáng', dark: 'Giao diện tối' },
  en: { toDark: 'Switch to the dark theme', toLight: 'Switch to the light theme', dark: 'Dark theme' }
}

export const timelineText = {
  vi: { done: 'đã qua' },
  en: { done: 'passed' }
}

export const toastText = {
  vi: { close: 'Đóng', label: 'Vùng thông báo (F6)' },
  en: { close: 'Close', label: 'Notifications (F6)' }
}

export const vietqrText = {
  vi: {
    code: 'Mã QR chuyển khoản',
    bank: 'Ngân hàng',
    account: 'Số tài khoản',
    accountName: 'Chủ tài khoản',
    amount: 'Số tiền',
    memo: 'Nội dung',
    invalid: 'Không tạo được mã QR: thông tin chuyển khoản chưa đúng.'
  },
  en: {
    code: 'Bank transfer QR code',
    bank: 'Bank',
    account: 'Account number',
    accountName: 'Account holder',
    amount: 'Amount',
    memo: 'Content',
    invalid: 'The QR code could not be made: the transfer details are not right.'
  }
}

export const vnFlagText = {
  vi: { label: 'Cờ Việt Nam' },
  en: { label: 'Flag of Vietnam' }
}

export const passwordInputText = {
  vi: { show: 'Hiện mật khẩu', met: ' (đạt)', unmet: ' (chưa đạt)' },
  en: { show: 'Show password', met: ' (met)', unmet: ' (not met yet)' }
}

export const searchInputText = {
  vi: { clear: 'Xoá chữ đang tìm' },
  en: { clear: 'Clear the search' }
}

export const tagsInputText = {
  vi: {
    remove: (tag: string) => `Bỏ ${tag}`,
    added: (tag: string) => `Đã thêm ${tag}`,
    removed: (tag: string) => `Đã bỏ ${tag}`,
    full: (max: number) => `Chỉ thêm được ${max} nhãn. Bỏ bớt một nhãn rồi thêm lại.`
  },
  en: {
    remove: (tag: string) => `Remove ${tag}`,
    added: (tag: string) => `${tag} added`,
    removed: (tag: string) => `${tag} removed`,
    full: (max: number) => `Only ${max} ${max === 1 ? 'tag fits' : 'tags fit'}. Remove one to add another.`
  }
}

export const rangeSliderText = {
  vi: { from: 'Từ', to: 'Đến' },
  en: { from: 'From', to: 'To' }
}

export const timePickerText = {
  vi: {
    open: 'Chọn giờ',
    invalid: 'Giờ gồm giờ và phút, ví dụ 8:30 hoặc 20h15.',
    early: (min: string) => `Chọn từ ${min} trở đi.`,
    late: (max: string) => `Chọn muộn nhất là ${max}.`,
    taken: 'Giờ này không chọn được. Chọn giờ khác.'
  },
  en: {
    open: 'Choose a time',
    invalid: 'Type hours and minutes, such as 8:30 or 20:15.',
    early: (min: string) => `Choose ${min} or later.`,
    late: (max: string) => `Choose ${max} or earlier.`,
    taken: 'This time is not available. Choose another.'
  }
}

export const colorPickerText = {
  vi: {
    open: 'Chọn màu',
    saturation: 'Độ đậm',
    brightness: 'Độ sáng',
    hue: 'Sắc màu',
    swatches: 'Màu có sẵn',
    invalid: 'Mã màu gồm dấu # và 6 chữ số, ví dụ #a8231a.'
  },
  en: {
    open: 'Choose a colour',
    saturation: 'Saturation',
    brightness: 'Brightness',
    hue: 'Hue',
    swatches: 'Ready-made colours',
    invalid: 'A colour code is # and 6 digits, such as #a8231a.'
  }
}

export const copyButtonText = {
  vi: { copy: 'Sao chép', copied: 'Đã chép', failed: 'Không chép được. Chọn chữ rồi chép bằng tay.' },
  en: { copy: 'Copy', copied: 'Copied', failed: 'Could not copy. Select the text and copy it by hand.' }
}

export const qrCodeText = {
  vi: { invalid: 'Không tạo được mã QR từ nội dung này.' },
  en: { invalid: 'This content could not be made into a QR code.' }
}

export const tourText = {
  vi: { next: 'Tiếp', previous: 'Trước', skip: 'Bỏ qua', finish: 'Xong', step: (n: number, total: number) => `${n} trên ${total}` },
  en: { next: 'Next', previous: 'Back', skip: 'Skip', finish: 'Done', step: (n: number, total: number) => `${n} of ${total}` }
}

export const sidebarText = {
  vi: { sidebar: 'Thanh bên' },
  en: { sidebar: 'Sidebar' }
}

export const lightboxText = {
  vi: {
    title: 'Xem ảnh',
    close: 'Đóng',
    previous: 'Ảnh trước',
    next: 'Ảnh sau',
    open: (alt: string) => `Xem ảnh lớn: ${alt}`,
    count: (n: number, total: number) => `${n} trên ${total}`
  },
  en: {
    title: 'Picture viewer',
    close: 'Close',
    previous: 'Previous picture',
    next: 'Next picture',
    open: (alt: string) => `See the picture large: ${alt}`,
    count: (n: number, total: number) => `${n} of ${total}`
  }
}

export const treeSelectText = {
  vi: { placeholder: 'Chọn…', search: 'Tìm trong danh sách', empty: 'Không tìm thấy mục nào', required: 'Chọn ít nhất một mục.' },
  en: { placeholder: 'Choose…', search: 'Search the list', empty: 'Nothing found', required: 'Choose at least one item.' }
}

export const transferListText = {
  vi: {
    from: 'Chưa chọn',
    to: 'Đã chọn',
    add: 'Thêm',
    remove: 'Bỏ ra',
    search: (title: string) => `Tìm trong: ${title}`,
    empty: 'Không có mục nào',
    moved: (count: number, title: string) => `Đã chuyển ${count} mục sang: ${title}`
  },
  en: {
    from: 'Not chosen',
    to: 'Chosen',
    add: 'Add',
    remove: 'Remove',
    search: (title: string) => `Search in: ${title}`,
    empty: 'Nothing here',
    moved: (count: number, title: string) => `${count} moved to: ${title}`
  }
}

export const mentionInputText = {
  vi: { list: 'Người có thể nhắc', found: (count: number) => `${count} người khớp. Dùng mũi tên lên xuống để chọn, Enter để thêm.` },
  en: { list: 'People to mention', found: (count: number) => `${count} ${count === 1 ? 'person matches' : 'people match'}. Up and down to choose, Enter to add.` }
}

export const eventCalendarText = {
  vi: {
    label: 'Lịch sự kiện',
    today: 'Hôm nay',
    month: 'Tháng',
    week: 'Tuần',
    previous: 'Trước',
    next: 'Sau',
    views: 'Cách xem',
    allDay: 'Cả ngày',
    more: (count: number) => `Thêm ${count} việc`,
    lunar: (day: number, month: number) => `âm lịch ${day} tháng ${month}`
  },
  en: {
    label: 'Event calendar',
    today: 'Today',
    month: 'Month',
    week: 'Week',
    previous: 'Previous',
    next: 'Next',
    views: 'View',
    allDay: 'All day',
    more: (count: number) => `${count} more`,
    lunar: (day: number, month: number) => `lunar date ${day}/${month}`
  }
}

// The lunar blocks. `month` is what `lunarMonthName(month, locale)` gives ("Ba", "3rd"), a year name is a
// can chi name, dates come ready from `dateText`.

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** A solar day in full and its weekday. English spells the month out, so day and month can't be mixed up. */
export const dateText = {
  vi: {
    date: (day: Date) => new Intl.DateTimeFormat('vi', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(day),
    weekday: (day: Date) => sentence(new Intl.DateTimeFormat('vi', { weekday: 'long' }).format(day))
  },
  en: {
    date: (day: Date) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' }).format(day),
    weekday: (day: Date) => new Intl.DateTimeFormat('en', { weekday: 'long' }).format(day)
  }
}

export const ageCardText = {
  vi: {
    title: 'Tuổi theo âm lịch',
    description: 'Nhập ngày sinh dương lịch để xem năm can chi, con giáp và tuổi mụ.',
    birthday: 'Ngày sinh (dương lịch)',
    hint: 'Ngày ghi trong giấy khai sinh, gõ dd/mm/yyyy hoặc mở lịch.',
    lunarBirthday: 'Ngày sinh âm lịch',
    lunarDay: (day: number, month: string, leap: boolean) => `${day} tháng ${month}${leap ? ' nhuận' : ''}`,
    lunarYear: (name: string, year: number) => `năm ${name} (${year})`,
    animal: 'Con giáp',
    animalYear: (chi: string) => `tuổi ${chi}`,
    age: 'Tuổi mụ',
    years: (age: number) => `${age} tuổi`,
    ageRule: (yearName: string) => `trong năm ${yearName}: một tuổi lúc chào đời, thêm một tuổi mỗi Tết`,
    whyTitle: (name: string, solarName: string) => `Vì sao là ${name} mà không phải ${solarName}?`,
    why: (o: { name: string; year: number; chi: string; solarName: string; solarChi: string; tet: string; birth: string }) =>
      `Năm âm lịch đổi ở Tết chứ không ở ngày 1 tháng 1. Tết ${o.solarName} rơi vào ngày ${o.tet}, sau ngày sinh ${o.birth}, nên người sinh ngày này vẫn thuộc năm ${o.name} (${o.year}), tuổi ${o.chi}, không phải tuổi ${o.solarChi}.`,
    afterTet: (name: string, tet: string, year: number) => `Sinh sau Tết ${name}${tet && ` (${tet})`} nên năm âm lịch trùng với năm dương lịch ${year}.`,
    empty: 'Chưa có ngày sinh. Nhập ngày sinh để xem kết quả.'
  },
  en: {
    title: 'Age by the lunar calendar',
    description: 'Enter a solar birthday to see its can chi year, zodiac animal and traditional age.',
    birthday: 'Birthday (solar calendar)',
    hint: 'The date on the birth certificate: type mm/dd/yyyy or open the calendar.',
    lunarBirthday: 'Lunar birthday',
    lunarDay: (day: number, month: string, leap: boolean) => `Day ${day} of the ${leap ? 'leap ' : ''}${month} month`,
    lunarYear: (name: string, year: number) => `year ${name} (${year})`,
    animal: 'Zodiac animal',
    animalYear: (chi: string) => `year of ${chi}`,
    age: 'Traditional age',
    years: (age: number) => String(age),
    ageRule: (yearName: string) => `in the year ${yearName}: one at birth, one more at each Tết`,
    whyTitle: (name: string, solarName: string) => `Why ${name} and not ${solarName}?`,
    why: (o: { name: string; year: number; chi: string; solarName: string; solarChi: string; tet: string; birth: string }) =>
      `The lunar year turns at Tết, not on January 1. Tết ${o.solarName} fell on ${o.tet}, after the birthday of ${o.birth}, so someone born that day still belongs to the year ${o.name} (${o.year}), the sign of ${o.chi}, not ${o.solarChi}.`,
    afterTet: (name: string, tet: string, year: number) => `Born after Tết ${name}${tet && ` (${tet})`}, so the lunar year is the same as the solar year ${year}.`,
    empty: 'No birthday yet. Enter one to see the result.'
  }
}

export const anniversaryCardText = {
  vi: {
    title: 'Ngày giỗ',
    name: 'cụ Vạn Văn Phúc',
    description: (name: string) => `Giỗ ${name} tính theo âm lịch. Chọn ngày mất để biết năm nay giỗ rơi vào ngày dương nào.`,
    seal: (month: number) => `T${month}`,
    death: 'Ngày mất (âm lịch)',
    deathHint: 'Ngày ghi trong gia phả hoặc trên bia mộ, không phải ngày dương.',
    day: 'Ngày',
    month: 'Tháng',
    leap: 'Mất vào tháng nhuận',
    next: (name: string) => `Giỗ ${name} sắp tới`,
    after: 'Lần sau đó',
    today: 'Hôm nay',
    lunarDay: (day: number, month: string, yearName: string) => `ngày ${day} tháng ${month} năm ${yearName}`,
    thisYear: 'trong năm nay',
    nextYear: 'sang năm dương lịch',
    leapNote: (month: string) => `Tháng ${month} nhuận nhiều năm mới có một lần, nên giỗ giữ ở tháng ${month} thường hằng năm.`,
    shortTitle: (month: string, yearName: string) => `Tháng ${month} năm ${yearName} thiếu`,
    shortNote: 'Tháng này chỉ có 29 ngày, không có ngày 30, nên giỗ làm vào ngày 29, ngày cuối tháng.',
    twiceTitle: (month: string, yearName: string) => `Năm ${yearName} có hai tháng ${month}`,
    twiceNote: (month: string) => `Giỗ làm ở tháng ${month} đầu (tháng thường), không làm ở tháng nhuận sau đó.`,
    isToday: (name: string) => `Hôm nay là ngày giỗ ${name}.`,
    countdown: (name: string) => `Còn tới ngày giỗ ${name}`
  },
  en: {
    title: 'Death anniversary',
    name: 'Vạn Văn Phúc',
    description: (name: string) => `The anniversary of ${name} follows the lunar calendar. Choose the day of death to see which solar date it falls on this year.`,
    seal: (month: number) => `M${month}`,
    death: 'Day of death (lunar calendar)',
    deathHint: 'The date in the family register or on the gravestone, not the solar date.',
    day: 'Day',
    month: 'Month',
    leap: 'Died in a leap month',
    next: (name: string) => `Next anniversary of ${name}`,
    after: 'The one after',
    today: 'Today',
    lunarDay: (day: number, month: string, yearName: string) => `day ${day} of the ${month} month of ${yearName}`,
    thisYear: 'this year',
    nextYear: 'next solar year',
    leapNote: (month: string) => `A leap ${month} month comes back only after many years, so the anniversary is kept in the ordinary ${month} month every year.`,
    shortTitle: (month: string, yearName: string) => `The ${month} month of ${yearName} is short`,
    shortNote: 'It has only 29 days and no 30th, so the anniversary is kept on the 29th, the last day of the month.',
    twiceTitle: (month: string, yearName: string) => `${yearName} has the ${month} month twice`,
    twiceNote: (month: string) => `The anniversary is kept in the first ${month} month (the ordinary one), not in the leap month after it.`,
    isToday: (name: string) => `Today is the anniversary of ${name}.`,
    countdown: (name: string) => `Time left until the anniversary of ${name}`
  }
}

export const lunarConverterText = {
  vi: {
    title: 'Đổi ngày dương, ngày âm',
    description: 'Đổi một bên, bên kia đổi theo. Lịch âm tính theo giờ Việt Nam.',
    solarDate: 'Ngày dương lịch',
    lunarDate: 'Ngày âm lịch',
    day: 'Ngày',
    month: 'Tháng',
    year: 'Năm',
    leap: 'Tháng nhuận',
    solar: 'Dương lịch',
    lunar: 'Âm lịch',
    lunarDay: (day: number, month: string, leap: boolean) => `${day} tháng ${month}${leap ? ' nhuận' : ''}`,
    lunarYear: (name: string, year: number, animal: string) => `Năm ${name} (${year}), năm con ${animal.toLowerCase()}`,
    yearRange: (min: number, max: number) => `Nhập năm âm lịch từ ${min} đến ${max}.`,
    shortMonth: (month: string, leap: boolean, yearName: string, year: number) =>
      `Tháng ${month}${leap ? ' nhuận' : ''} năm ${yearName} (${year}) thiếu, chỉ có 29 ngày. Chọn ngày 29 hoặc một ngày trước đó.`,
    noLeap: (month: string, yearName: string, year: number, has?: string) =>
      `Năm ${yearName} (${year}) không nhuận tháng ${month}: ${has ? `năm ấy nhuận tháng ${has}` : 'năm ấy không có tháng nhuận'}. Bỏ chọn ô Tháng nhuận hoặc đổi tháng, năm.`
  },
  en: {
    title: 'Solar and lunar dates',
    description: 'Change one side and the other follows. The lunar calendar is reckoned in Vietnam time.',
    solarDate: 'Solar date',
    lunarDate: 'Lunar date',
    day: 'Day',
    month: 'Month',
    year: 'Year',
    leap: 'Leap month',
    solar: 'Solar calendar',
    lunar: 'Lunar calendar',
    lunarDay: (day: number, month: string, leap: boolean) => `Day ${day} of the ${leap ? 'leap ' : ''}${month} month`,
    lunarYear: (name: string, year: number, animal: string) => `Year ${name} (${year}), year of the ${animal.toLowerCase()}`,
    yearRange: (min: number, max: number) => `Enter a lunar year from ${min} to ${max}.`,
    shortMonth: (month: string, leap: boolean, yearName: string, year: number) =>
      `The ${leap ? 'leap ' : ''}${month} month of ${yearName} (${year}) is short: it has only 29 days. Choose the 29th or an earlier day.`,
    noLeap: (month: string, yearName: string, year: number, has?: string) =>
      `${yearName} (${year}) has no leap ${month} month: ${has ? `its leap month is the ${has}` : 'it has no leap month at all'}. Untick Leap month, or change the month or the year.`
  }
}

export const textDiffText = {
  vi: {
    add: 'Thêm',
    del: 'Bỏ',
    lines: (added: number, removed: number) =>
      [added && `Thêm ${added} dòng`, removed && `${added ? 'bỏ' : 'Bỏ'} ${removed} dòng`].filter(Boolean).join(', ') || 'Không có gì khác',
    places: (n: number) => (n ? `Khác ${n} chỗ` : 'Không có gì khác'),
    skipped: (n: number) => `${n} dòng không đổi`
  },
  en: {
    add: 'Added',
    del: 'Removed',
    lines: (added: number, removed: number) => {
      const line = (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`
      return [added && `${line(added)} added`, removed && `${line(removed)} removed`].filter(Boolean).join(', ') || 'No changes'
    },
    places: (n: number) => (n ? `${n} ${n === 1 ? 'change' : 'changes'}` : 'No changes'),
    skipped: (n: number) => `${n} unchanged ${n === 1 ? 'line' : 'lines'}`
  }
}
