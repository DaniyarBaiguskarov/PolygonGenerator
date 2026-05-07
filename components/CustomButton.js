class CustomButton extends HTMLElement {
  constructor() {
    super()
    this.shadow = this.attachShadow({ mode: 'open' })
    const slot = document.createElement('slot')
    this.shadow.appendChild(slot)
  }

  connectedCallback() {
    this.addEventListener('click', () => {
      const event = new CustomEvent(this.getAttribute('label'), {
        bubbles: true,
        composed: true,
      })
      this.dispatchEvent(event)
    })
  }
}

export { CustomButton }
