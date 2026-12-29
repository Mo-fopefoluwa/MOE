// Draft wording. Replace with your real policies and have the legal ones reviewed.
import { siteConfig } from '../config/siteConfig'
const n = siteConfig.storeName
export const pages = {
  about: { title: 'About', body: [`${n} makes space for modern, feminine jewelry. Your brand story goes here.`] },
  contact: { title: 'Contact', body: [siteConfig.contact.email || 'Contact email to be added.', siteConfig.contact.phone || 'Phone number to be added.'] },
  faq: { title: 'FAQ', body: ['Can I order yet? Not yet. This is a sample store.'] },
  shipping: { title: 'Shipping', body: ['Delivery areas, fees and times to be confirmed.'] },
  returns: { title: 'Returns', body: ['Return window, conditions and hygiene rules for earrings to be confirmed.'] },
  privacy: { title: 'Privacy', body: [`This draft will explain what ${n} collects, why, and how to ask for deletion.`] },
  terms: { title: 'Terms', body: [`Terms of sale for ${n} to be written and reviewed.`] },
  care: { title: 'Jewelry care', body: ['Keep pieces dry, apply perfume first, wipe with a soft cloth and store separately.'] },
}
