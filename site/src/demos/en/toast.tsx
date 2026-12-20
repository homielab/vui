import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/toast'

export default function ToastDemo() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <Button
        onClick={() =>
          toast({
            tone: 'success',
            title: 'Vạn Thị Lan added',
            description: '5th generation, daughter of Vạn Văn Minh.',
            action: {
              label: 'Undo',
              altText: 'Remove the person just added',
              onClick: () => toast({ title: 'Vạn Thị Lan removed from the tree' })
            }
          })
        }
      >
        Add person
      </Button>
      <Button
        variant='secondary'
        onClick={() => toast({ tone: 'danger', title: 'Photo not saved', description: 'No connection, try again later.' })}
      >
        Save photo offline
      </Button>

      {/* Once, near the root of the app */}
      <Toaster closeLabel='Close' label='Notifications (F6)' />
    </div>
  )
}
