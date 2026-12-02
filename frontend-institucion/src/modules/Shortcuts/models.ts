export interface ShortcutsDTO {
  id: number
  name: string
  url: string
}
export interface ShortcutsResponse {
  total: number
  shortcuts: ShortcutsDTO[]
}
