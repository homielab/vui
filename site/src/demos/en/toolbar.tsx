import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  BoldIcon,
  ItalicIcon,
  LinkIcon,
  UnderlineIcon
} from '@/components/ui/icons'
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarToggle
} from '@/components/ui/toolbar'

export default function ToolbarDemo() {
  return (
    <Toolbar aria-label='Text format'>
      <ToolbarGroup aria-label='Style'>
        <ToolbarToggle icon={<BoldIcon />} aria-label='Bold' defaultPressed />
        <ToolbarToggle icon={<ItalicIcon />} aria-label='Italic' />
        <ToolbarToggle icon={<UnderlineIcon />} aria-label='Underline' />
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton icon={<LinkIcon />}>Link</ToolbarButton>
      <DropdownMenu>
        <ToolbarButton render={<DropdownMenuTrigger />}>More…</ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuItem>Insert picture</DropdownMenuItem>
          <DropdownMenuItem>Insert table</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}
