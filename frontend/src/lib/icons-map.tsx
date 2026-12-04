import type { SVGProps } from 'react'

import type { Kind, Level } from '../api/client'
import {
  BugIcon,
  CompassIcon,
  DotsIcon,
  FileIcon,
  FlaskIcon,
  GlobeIcon,
  MountainIcon,
  PlusSquareIcon,
  SproutIcon,
  ZapIcon,
} from '../components/icons'

type Icon = (p: SVGProps<SVGSVGElement>) => React.ReactElement

/** An icon per level: a sprout to start, a compass once you find your way, a mountain at the top. */
export const LEVEL_ICON: Record<Level, Icon> = { new: SproutIcon, some: CompassIcon, experienced: MountainIcon }

/** An icon per kind of work. */
export const KIND_ICON: Record<Kind, Icon> = {
  docs: FileIcon,
  tests: FlaskIcon,
  translation: GlobeIcon,
  performance: ZapIcon,
  bug: BugIcon,
  feature: PlusSquareIcon,
  other: DotsIcon,
}
