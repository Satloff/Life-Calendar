import { mountDesk } from './computer-controls'
import { catalog, groups } from '../../lib/designs/catalog'
import { mount } from './viewer'

mount(catalog, groups, mountDesk)
