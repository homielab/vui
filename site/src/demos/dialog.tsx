import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogActions,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'

export default function DialogDemo() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant='danger'>Xoá thành viên</Button>} />
        <DialogContent>
          <DialogTitle>Xoá Vạn Văn Minh khỏi cây?</DialogTitle>
          <DialogDescription>2 người con và 5 người cháu sẽ được chuyển lên đời trên.</DialogDescription>
          <DialogActions>
            <DialogClose render={<Button variant='secondary'>Giữ lại</Button>} />
            <Button
              variant='danger'
              onClick={() => {
                setOpen(false)
                setStatus('Đã xoá Vạn Văn Minh.')
              }}
            >
              Xoá thành viên
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>

      <AlertDialog>
        <AlertDialogTrigger render={<Button variant='secondary'>Xoá gia phả</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>Xoá gia phả họ Vạn?</AlertDialogTitle>
          <AlertDialogDescription>Toàn bộ 128 thành viên và ảnh sẽ bị xoá vĩnh viễn.</AlertDialogDescription>
          <AlertDialogActions>
            <AlertDialogClose render={<Button variant='secondary'>Giữ lại</Button>} />
            <AlertDialogClose
              render={
                <Button variant='danger' onClick={() => setStatus('Đã xoá gia phả họ Vạn.')}>
                  Xoá gia phả
                </Button>
              }
            />
          </AlertDialogActions>
        </AlertDialogContent>
      </AlertDialog>

      <p role='status'>{status}</p>
    </div>
  )
}
