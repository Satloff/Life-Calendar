declare module '@shuding/opentype.js' {
  export function parse(bytes: ArrayBuffer): {
    getAdvanceWidth(text: string, size: number): number
    getPath(text: string, x: number, y: number, size: number): {
      commands: { y?: number }[]
      toPathData(precision: number): string
    }
  }
}
