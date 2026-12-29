// The words the frame writes or reads out by itself; the locale of the config picks one set.
import { useVuiLocale } from '@homielab/vui-react/locale'

const messages = {
  vi: {
    menu: 'Menu chính',
    openMenu: 'Mở menu',
    collapse: 'Thu gọn menu',
    content: 'Nội dung',
    theme: 'Giao diện',
    themes: { light: 'Sáng', dark: 'Tối', system: 'Theo hệ thống' },
    home: 'Về trang đầu',
    retry: 'Thử lại',
    errorTitle: 'Trang này gặp lỗi',
    errorText: 'Thử lại một lần. Nếu vẫn lỗi, gửi phần chi tiết bên dưới cho người phụ trách.',
    errorDetails: 'Chi tiết lỗi',
    notFoundTitle: 'Không tìm thấy trang',
    notFoundText: 'Địa chỉ này không có trang nào. Có thể trang đã được chuyển đi hoặc xoá.',
    offlineTitle: 'Mất kết nối mạng',
    offlineText: 'Chưa tải được trang này. Kiểm tra mạng rồi thử lại.',
    offlineNotice: 'Trang đang mở vẫn còn đây. Đợi có mạng lại rồi hãy lưu.'
  },
  en: {
    menu: 'Main menu',
    openMenu: 'Open menu',
    collapse: 'Collapse the menu',
    content: 'Content',
    theme: 'Theme',
    themes: { light: 'Light', dark: 'Dark', system: 'System' },
    home: 'Go to the first page',
    retry: 'Try again',
    errorTitle: 'This page ran into an error',
    errorText: 'Try once more. If it fails again, send the details below to whoever looks after this app.',
    errorDetails: 'Error details',
    notFoundTitle: 'Page not found',
    notFoundText: 'There is no page at this address. It may have moved or been deleted.',
    offlineTitle: 'You are offline',
    offlineText: 'This page could not load. Check your connection and try again.',
    offlineNotice: 'The page you have open is still here. Wait for the connection before you save.'
  }
}

export const useWords = () => messages[useVuiLocale() ?? 'vi']
