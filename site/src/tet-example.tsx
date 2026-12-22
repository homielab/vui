// The plain-HTML examples on the Lì xì and Câu đối docs pages: the React components rendered to
// markup at build time, so the two never drift apart.
import { renderToStaticMarkup } from 'react-dom/server'

import { CauDoi, type CauDoiProps } from '../../registry/vui/ui/cau-doi'
import { LiXi, type LiXiProps } from '../../registry/vui/ui/li-xi'

export const liXiMarkup = (props: LiXiProps) => renderToStaticMarkup(<LiXi {...props} />)
export const cauDoiMarkup = (props: CauDoiProps) => renderToStaticMarkup(<CauDoi {...props} />)
