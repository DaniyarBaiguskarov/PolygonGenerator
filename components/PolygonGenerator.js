class PolygonGenerator {
  constructor(width = 600, height = 800) {
    this.width = width
    this.height = height
    this.polygons = [] // основно массив полигонов вида [{points:[{x1,y1}, {x2,y2} ...], name, color}]
    this.activePolygon = -1 // индекс активного полигона
    this.activePolygonPoints = null // массив точек активного полигона
    this.minSides = 3
    this.maxSides = 7
    this.minR = 50
    this.maxR = 300
    this.maxTotalAttempts = 3000
    this.canvasBox = {
      minX: 0,
      minY: 0,
      maxX: this.width,
      maxY: this.height,
    }
    this.polygonsCount = 0
  }
  // Проверка пересечения двух отрезков
  segmentsIntersect(p1, p2, p3, p4) {
    const det = (p2.x - p1.x) * (p4.y - p3.y) - (p4.x - p3.x) * (p2.y - p1.y)
    if (det === 0) return false

    const lambda = ((p4.y - p3.y) * (p4.x - p1.x) + (p3.x - p4.x) * (p4.y - p1.y)) / det
    const gamma = ((p1.y - p2.y) * (p4.x - p1.x) + (p2.x - p1.x) * (p4.y - p1.y)) / det
    return 0 < lambda && lambda < 1 && 0 < gamma && gamma < 1
  }

  // Проверка на вхождение точки в полигон/Ray Casting
  isPointInPoly(point, poly) {
    let inside = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x,
        yi = poly[i].y
      const xj = poly[j].x,
        yj = poly[j].y
      const intersect = yi > point.y !== yj > point.y && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
      if (intersect) inside = !inside
    }
    return inside
  }
  // Проверка на вхождение полигона в прямоуголную область
  isPolygonInBox(polygon, box) {
    for (let i = 0; i < polygon.length; i++) {
      const x = polygon[i].x
      const y = polygon[i].y
      if (x < box.minX || x > box.maxX || y < box.minY || y > box.maxY) {
        return false
      }
    }
    return true
  }

  // Проверка на пересечения двух полигонов
  polygonsOverlap(poly1, poly2) {
    // Проверяем пересечение сторон
    for (let i = 0; i < poly1.length; i++) {
      const a1 = poly1[i]
      const a2 = poly1[(i + 1) % poly1.length]
      for (let j = 0; j < poly2.length; j++) {
        const b1 = poly2[j]
        const b2 = poly2[(j + 1) % poly2.length]
        if (this.segmentsIntersect(a1, a2, b1, b2)) return true
      }
    }
    // Проверяем, не находится ли одна фигура внутри другой
    if (this.isPointInPoly(poly1[0], poly2) || this.isPointInPoly(poly2[0], poly1)) return true

    return false
  }

  // Генерация случайного (возможно вогнутого) полигона
  generateRandomPoly(centerX, centerY, minR, maxR, sides) {
    const points = []
    const angles = []
    for (let i = 0; i < sides; i++) {
      angles.push(Math.random() * Math.PI * 2 + (i / sides) * Math.PI * 2)
    }
    angles.sort((a, b) => a - b)

    for (let angle of angles) {
      // Большой разброс между minR и maxR делает фигуру вогнутой
      const r = minR + Math.random() * (maxR - minR)
      points.push({
        x: Math.floor(centerX + Math.cos(angle) * r),
        y: Math.floor(centerY + Math.sin(angle) * r),
      })
    }
    return points
  }

  // Основной метод для получения массива полигонов
  getNonOverlappingPolygon(minSides = 3, maxSides = 7, maxTotalAttempts = 300) {
    let result
    let attempts = 0
    while (attempts < maxTotalAttempts) {
      attempts++
      const sides = Math.floor(Math.random() * (maxSides - minSides + 1)) + minSides
      let x = 0
      while (x <= 0) {
        x = Math.random() * this.width
      }

      let y = 0
      while (y <= 0) {
        y = Math.random() * this.height
      }
      const newPoly = this.generateRandomPoly(x, y, this.minR, this.maxR, sides)
      let reGenerate = false
      if (!this.polygonListByPoints.length) {
        if (!this.isPolygonInBox(newPoly, this.canvasBox)) {
          reGenerate = true
        }
      }
      if (this.polygonsOverlap(newPoly, newPoly)) {
        reGenerate = true
      }
      if (!reGenerate) {
        for (const existingPoly of this.polygonListByPoints) {
          if (!this.isPolygonInBox(newPoly, this.canvasBox) || this.polygonsOverlap(newPoly, existingPoly)) {
            reGenerate = true
            break
          }
        }
      }

      if (!reGenerate) {
        result = newPoly
      }
    }
    if (result) {
      this.polygonsCount = this.polygonsCount + 1
      this.polygons.push({ pointsList: result, name: 'Полигон №' + +this.polygonsCount, color: this.getRandomRGB() })
    }
    return result
  }
  // Удаление полигона по индексу
  deletePolygonByIndex(index) {
    this.polygons.splice(index, 1)
  }
  // Сброс активного полигона
  resetActivePolygon() {
    this.activePolygon = -1
    this.activePolygonPoints = null
  }
  // Генерация случайного цвета
  getRandomRGB() {
    const r = Math.floor(Math.random() * 256)
    const g = Math.floor(Math.random() * 256)
    const b = Math.floor(Math.random() * 256)
    return `rgba(${r}, ${g}, ${b})`
  }
  // Геттер для массива точек полигонов [{x1, y1}, {x2, y2}]
  get polygonListByPoints() {
    return this.polygons.map((polygon) => polygon.pointsList)
  }
  // Геттер для количества полигонов
  get polygonsLength() {
    return this.polygons.length
  }
  // Геттер для имени активного полигона
  get activePolygonName() {
    return this.activePolygon >= 0 ? this.polygons[this.activePolygon].name : null
  }
}

export { PolygonGenerator }
