// lib/formatters.ts

/**
 * Standard WhatsApp URL generator ensuring India (91) country code
 * is correctly prepended for 10-digit mobile numbers.
 */
export const getWhatsAppUrl = (phone: string, message?: string) => {
  if (!phone) return ''
  const cleaned = phone.replace(/\D/g, '')
  const formatted = cleaned.length === 10 ? `91${cleaned}` : cleaned
  const base = `https://wa.me/${formatted}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/**
 * Standard Indian Date & Time Formatter in IST
 */
export const formatDateTime = (dateString: string | null | undefined) => {
  if (!dateString) return { date: '—', time: '' }
  const d = new Date(dateString)
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }
}