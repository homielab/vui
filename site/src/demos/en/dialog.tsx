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
        <DialogTrigger render={<Button variant='danger'>Remove person</Button>} />
        <DialogContent closeLabel='Close'>
          <DialogTitle>Remove Vạn Văn Minh from the tree?</DialogTitle>
          <DialogDescription>His 2 children and 5 grandchildren move up a generation.</DialogDescription>
          <DialogActions>
            <DialogClose render={<Button variant='secondary'>Keep</Button>} />
            <Button
              variant='danger'
              onClick={() => {
                setOpen(false)
                setStatus('Vạn Văn Minh was removed.')
              }}
            >
              Remove person
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>

      <AlertDialog>
        <AlertDialogTrigger render={<Button variant='secondary'>Delete family tree</Button>} />
        <AlertDialogContent>
          <AlertDialogTitle>Delete the Vạn family tree?</AlertDialogTitle>
          <AlertDialogDescription>All 128 people and their photos will be deleted for good.</AlertDialogDescription>
          <AlertDialogActions>
            <AlertDialogClose render={<Button variant='secondary'>Keep</Button>} />
            <AlertDialogClose
              render={
                <Button variant='danger' onClick={() => setStatus('The Vạn family tree was deleted.')}>
                  Delete family tree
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
