export function applySystemColor() {
  const savedColor = localStorage.getItem('systemColor')

  if (savedColor) {
    document.documentElement.style.setProperty('--system-color', savedColor)
  } else {
    // cor padrão se não tiver nada salvo
    document.documentElement.style.setProperty('--system-color', '#4095c6')
  }
}
