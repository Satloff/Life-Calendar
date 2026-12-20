import { mountDesk } from './computer-controls'
import { catalog, core, groups } from './catalog'
import { mount } from './viewer'

mount(catalog, { Core: core, ...groups }, mountDesk)
