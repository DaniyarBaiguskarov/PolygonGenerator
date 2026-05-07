class InfoPanel extends HTMLElement {
  constructor() {
    super()
    const shadow = this.attachShadow({ mode: 'open' })
    this.countSpan = document.createElement('span')
    this.activeSpan = document.createElement('span')

    shadow.appendChild(this.countSpan)
    shadow.appendChild(this.activeSpan)

    this.countTextTemplate = 'Количество полигонов: '
    this.activePolygonTextTemplate = 'Выбранный полигон: '
    this.noActivePolygonTextTemplate = 'Ничего не выбрано'

    this.countSpan.innerText = this.countTextTemplate + 0
    this.activeSpan.innerText = this.noActivePolygonTextTemplate
  }
  connectedCallback() {
    this.applyListeners()
    this.applyStyles()
  }
  applyStyles() {
    this.countSpan.style.padding = '10px'
    this.countSpan.style.fontWeight = 'bold'
    this.countSpan.style.textAlign = 'center'
    this.activeSpan.style.padding = '10px'
    this.activeSpan.style.fontWeight = 'bold'
    this.activeSpan.style.textAlign = 'center'
  }
  applyListeners() {
    // document.addEventListener('polygonadded', (e)=>{
    //     this.countSpan.innerText = this.countTextTemplate + e.detail.count
    // })
    // document.addEventListener('polygondeleted', (e)=>{
    //     this.countSpan.innerText = this.countTextTemplate + e.detail.count
    // })
    document.addEventListener('countchanged', (e) => {
      this.countSpan.innerText = this.countTextTemplate + e.detail.count
    })
    document.addEventListener('activeselected', (e) => {
      this.activeSpan.innerText = e.detail.name
        ? this.activePolygonTextTemplate + e.detail.name
        : this.noActivePolygonTextTemplate
    })
  }
}

export { InfoPanel }
