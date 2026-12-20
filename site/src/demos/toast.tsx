import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/toast'

export default function ToastDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <Button
        onClick={() =>
          toast({
            tone: 'success',
            title: 'Đã thêm Vạn Thị Lan',
            description: 'Đời thứ 5, con của Vạn Văn Minh.',
            action: {
              label: 'Hoàn tác',
              altText: 'Xoá thành viên vừa thêm',
              onClick: () => toast({ title: 'Đã bỏ Vạn Thị Lan khỏi cây' })
            }
          })
        }
      >
        Thêm thành viên
      </Button>
      <Button
        variant='secondary'
        onClick={() => toast({ tone: 'danger', title: 'Chưa lưu được ảnh', description: 'Mất kết nối mạng, thử lại sau.' })}
      >
        Lưu ảnh khi mất mạng
      </Button>

      {/* Once, near the root of the app */}
      <Toaster />
    </div>
  )
}
