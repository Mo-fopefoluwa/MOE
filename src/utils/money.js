import { siteConfig } from '../config/siteConfig'
const fmt = new Intl.NumberFormat(siteConfig.locale, { style: 'currency', currency: siteConfig.currency, maximumFractionDigits: 0 })
export const money = (minor) => fmt.format(minor / 100)
