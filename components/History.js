const actionsMap = {
  add: 'delete',
  delete: 'add',
  move: 'move',
  initial: 'initial',
}   // для обработки undo/redo: можно сделать структуру проще, но так более масштабируемо

class History {
  constructor() {
    this.state = {
      polygons: [],
      action: 'initial',
    } // текущее состояние
    this.undoStack = [] // список undo
    this.redoStack = [] // список redo
  }

  save(newState, action) {
    this.undoStack.push(structuredClone(this.state))
    this.state = structuredClone({ polygons: newState, action })
    this.redoStack = []
  }

  undo() {
    if (this.undoStack.length === 0) return
    const action = this.state.action
    this.redoStack.push(structuredClone(this.state))
    this.state = structuredClone(this.undoStack.pop())
    return actionsMap[action]
  }

  redo() {
    if (this.redoStack.length === 0) return
    const action = this.state.action
    this.undoStack.push(structuredClone(this.state))
    this.state = structuredClone(this.redoStack.pop())
    return actionsMap[action]
  }
}

export { History }
