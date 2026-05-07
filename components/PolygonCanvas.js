import { History } from './History.js'
import { PolygonGenerator } from './PolygonGenerator.js'

class PolygonsCanvas extends HTMLElement {
  constructor() {
    super()
    this.id = 'canvas'
    this.style.display = 'flex'
    this.style.alignItems = 'center'
    this.attachShadow({ mode: 'open' })
    this.canvas = document.createElement('canvas')
    this.shadowRoot.appendChild(this.canvas)
    this.rect = this.getBoundingClientRect()
    this.ctx = this.canvas.getContext('2d')
  }

  connectedCallback() {
    this.applyCanvasStyles()

    this.generator = new PolygonGenerator(this.rect.width, this.rect.height)
    this.history = new History()
    // флаги и данные для отрисовки полигонов (персечение, drag n drop, сохранение в историю undo/redo)
    this.isDragging = false
    this.draggingStartPoint = null
    this.isOverlap = false
    this.isMoved = false
    //
    this.applyEventListeners()
  }
  applyCanvasStyles() {
    this.canvas.width = this.rect.width
    this.canvas.height = this.rect.height
    this.canvas.style.outline = '2px solid #667eea'
  }

  dispatchDeleteEvent() {
    // Для задачи не требуется, но можно в теории использовать отдельное событие
    // const event = new CustomEvent('polygondeleted', {
    //   detail: { count: this.generator.polygonsLength },
    //   bubbles: true,
    //   composed: true
    // });
    const event = new CustomEvent('countchanged', {
      detail: { count: this.generator.polygonsLength },
      bubbles: true, 
      composed: true, 
    })
    this.dispatchEvent(event)
  }
  dispatchAddEvent() {
    // Для задачи не требуется, но можно в теории использовать отдельное событие
    // const event = new CustomEvent('polygonadded', {
    //   detail: { count: this.generator.polygonsLength }, 
    //   bubbles: true,   
    //   composed: true   
    // });
    const event = new CustomEvent('countchanged', {
      detail: { count: this.generator.polygonsLength }, 
      bubbles: true, 
      composed: true, 
    })
    this.dispatchEvent(event)
  }
  dispatchSelectActiveEvent() {
    const event = new CustomEvent('activeselected', {
      detail: { name: this.generator.activePolygonName }, 
      bubbles: true, 
      composed: true, 
    })

    this.dispatchEvent(event)
  }
  drawPolygons() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    if (
      this.generator.activePolygon >= 0 &&
      !this.generator.isPolygonInBox(
        this.generator.polygonListByPoints[this.generator.activePolygon],
        this.generator.canvasBox,
      )
    ) {
      this.isOverlap = true
    } else if (this.generator.activePolygon >= 0) {
      this.isOverlap = false
    }
    this.generator.polygonListByPoints.forEach((points, index) => {
      if (
        !this.isOverlap &&
        this.generator.activePolygon >= 0 &&
        this.generator.polygonsOverlap(this.generator.polygonListByPoints[this.generator.activePolygon], points)
      ) {
        this.isOverlap = true
      }
      this.ctx.beginPath()

      this.ctx.moveTo(points[0].x, points[0].y)
      for (var i = 1; i < points.length; i++) {
        this.ctx.lineTo(points[i].x, points[i].y)
      }
      this.ctx.closePath()
      if (index === this.generator.activePolygon) {
        this.ctx.strokeStyle = 'black' 
        this.ctx.lineWidth = 1 
        this.ctx.stroke() 
      } else {
        
        this.ctx.fillStyle = this.generator.polygons[index].color
        this.ctx.fill()
      }
    })
    if (this.generator.activePolygon >= 0) {
      const points = this.generator.polygonListByPoints[this.generator.activePolygon]
      this.ctx.beginPath()

      this.ctx.moveTo(points[0].x, points[0].y)
      for (var i = 1; i < points.length; i++) {
        this.ctx.lineTo(points[i].x, points[i].y)
      }
      if (this.isOverlap) {
        // Прозрачность для видимости персечений
        this.ctx.globalAlpha = 0.5
        this.ctx.fillStyle = this.generator.polygons[this.generator.activePolygon].color
        this.ctx.fill()
        this.ctx.globalAlpha = 1
      } else {
        this.ctx.fillStyle = this.generator.polygons[this.generator.activePolygon].color
        this.ctx.fill()
      }
    }
  }
  undoHandler() {
    this.generator.resetActivePolygon()
    this.dispatchSelectActiveEvent()
    const action = this.history.undo()
    if (action) {
      this.generator.polygons = [...this.history.state.polygons]
    }
    this.drawPolygons()
    switch (action) {
      case 'add': {
        this.dispatchAddEvent()
        break
      }
      case 'delete': {
        this.dispatchDeleteEvent()
        break
      }
      case 'initial': {
        this.dispatchDeleteEvent()
        break
      }
      case 'move': {
      }
    }
  }
  redoHandler() {
    this.generator.resetActivePolygon()
    this.dispatchSelectActiveEvent()
    const action = this.history.redo()
    if (action) {
      this.generator.polygons = [...this.history.state.polygons]
    }
    this.drawPolygons()
    switch (action) {
      case 'add': {
        this.dispatchAddEvent()
        break
      }
      case 'delete': {
        this.dispatchDeleteEvent()
        break
      }
      case 'initial': {
        this.dispatchDeleteEvent()
        break
      }
      case 'move': {
      }
    }

  }
  deleteHandler(all = false) {
    if (all && this.generator.polygons.length) {
      while (this.generator.polygons.length) {
        this.generator.activePolygon = 0
        this.generator.deletePolygonByIndex(this.generator.activePolygon)
      }
      this.generator.resetActivePolygon()
      this.drawPolygons()
      this.dispatchDeleteEvent()
      this.dispatchSelectActiveEvent()
      this.history.save([...this.generator.polygons], 'delete')
      return
    }
    if (this.generator.activePolygon >= 0) {
      this.generator.deletePolygonByIndex(this.generator.activePolygon)
      this.generator.resetActivePolygon()
      this.drawPolygons()
      this.dispatchDeleteEvent()
      this.dispatchSelectActiveEvent()
      this.history.save([...this.generator.polygons], 'delete')
    } else {
      alert('Полигон не выбран')
    }
  }
  addHandler() {
    const polygon = this.generator.getNonOverlappingPolygon(
      this.generator.minSides,
      this.generator.maxSides,
      this.generator.maxTotalAttempts,
    )
    if (polygon) {
      this.drawPolygons()

      this.dispatchAddEvent()
      this.history.save([...this.generator.polygons], 'add')
    } else {
      alert('Не удалось сгенерировать полигон, попробуйте ещё раз')
    }
  }
  applyEventListeners() {
    document.addEventListener('add', () => {
      this.addHandler()
    })
    document.addEventListener('delete', () => {
      this.deleteHandler()
    })
    document.addEventListener('deleteall', () => {
      this.deleteHandler(true)
    })
    document.addEventListener('undo', () => {
      this.undoHandler()
    })
    document.addEventListener('redo', () => {
      this.redoHandler()
    })
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
        this.undoHandler()
        event.preventDefault()
      }
    })
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'y') {
        this.redoHandler()
        event.preventDefault()
      }
    })
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Delete') {
        this.deleteHandler()
        event.preventDefault()
      }
    })
    this.canvas.addEventListener('mousedown', (e) => {
      const x = e.clientX - this.rect.left
      const y = e.clientY - this.rect.top
      for (let i = 0; i < this.generator.polygonListByPoints.length; i++) {
        if (this.generator.isPointInPoly({ x, y }, this.generator.polygonListByPoints[i])) {
          this.generator.activePolygon = i
          this.isDragging = true
          this.draggingStartPoint = { x, y }
          this.generator.activePolygonPoints = this.generator.polygons[i].pointsList
          this.drawPolygons()

          this.dispatchSelectActiveEvent()

          return
        }
      }
      this.generator.resetActivePolygon()
      this.drawPolygons()
      this.dispatchSelectActiveEvent()
    })
    this.canvas.addEventListener('mouseup', (e) => {
      this.isDragging = false
      this.draggingStartPoint = null
      if (this.isOverlap) {
        this.generator.polygons[this.generator.activePolygon].pointsList = this.generator.activePolygonPoints
        this.isOverlap = false
        this.isMoved = false
      } else {
        this.isOverlap = false
      }
      this.drawPolygons()
      if (this.isMoved) {
        this.history.save([...this.generator.polygons], 'move')
        this.isMoved = false
      }
    })
    this.canvas.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return
      const mouseX = e.clientX - this.rect.left
      const mouseY = e.clientY - this.rect.top
      const dx = mouseX - this.draggingStartPoint.x
      const dy = mouseY - this.draggingStartPoint.y
      this.generator.polygons[this.generator.activePolygon].pointsList = this.generator.polygons[
        this.generator.activePolygon
      ].pointsList.map((point) => {
        return {
          x: point.x + dx,
          y: point.y + dy,
        }
      })
      this.draggingStartPoint = { x: mouseX, y: mouseY }
      this.drawPolygons()
      if (dx || dy) {
        this.isMoved = true
      }
    })
  }
}

export { PolygonsCanvas }
