import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/search-input'
import { Tour } from '@/components/ui/tour'

export default function TourDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        inlineSize: '100%',
        maxInlineSize: '20rem'
      }}>
      <div id='tour-search'>
        <SearchInput label='Search members' />
      </div>
      <Button id='tour-add' variant='secondary'>
        Add a member
      </Button>
      <Button onClick={() => setOpen(true)}>Show me around</Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            target: '#tour-search',
            title: 'Find a relative',
            children: 'Marks are optional: "duc" finds Đức.'
          },
          {
            target: '#tour-add',
            title: 'Add someone',
            children: 'Each person hangs from their parents on the tree.'
          },
          {
            title: 'That is enough to start',
            children: 'Open this again at any time from Help.'
          }
        ]}
      />
    </div>
  )
}
