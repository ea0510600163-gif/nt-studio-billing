document.addEventListener('click', (event) => {
  const link = event.target.closest?.('[data-direct-download]')
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.src = link.href
  document.body.append(frame)
  setTimeout(() => frame.remove(), 60000)
})
