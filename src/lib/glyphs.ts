export interface GlyphDef {
  en: string
  es: string
  d: string
}

export const GLYPHS: Record<string, GlyphDef> = {
  home: { en: 'Home', es: 'Casa', d: 'M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z' },
  car: { en: 'Car', es: 'Carro', d: 'M4 15 H20 M6 15 L8 10 H16 L18 15 M7 18 A1.5 1.5 0 1 0 7 15 A1.5 1.5 0 1 0 7 18 M17 18 A1.5 1.5 0 1 0 17 15 A1.5 1.5 0 1 0 17 18' },
  fuel: { en: 'Fuel', es: 'Gasolina', d: 'M7 4 H14 V20 H7 Z M14 8 H17 L19 11 V16 H17 M9 8 H12' },
  food: { en: 'Food', es: 'Comida', d: 'M6 4 V10 A2 2 0 0 0 8 12 V20 M10 4 V9 M12 4 V9 M8 9 V4 M16 4 V8 A3 3 0 0 1 16 14 V20' },
  cart: { en: 'Groceries', es: 'Súper', d: 'M5 6 H7 L9 16 H18 L20 8 H8 M9 19 A1 1 0 1 0 9 17 A1 1 0 1 0 9 19 M17 19 A1 1 0 1 0 17 17 A1 1 0 1 0 17 19' },
  phone: { en: 'Phone', es: 'Teléfono', d: 'M9 3 H15 A2 2 0 0 1 17 5 V19 A2 2 0 0 1 15 21 H9 A2 2 0 0 1 7 19 V5 A2 2 0 0 1 9 3 M11 18 H13' },
  wifi: { en: 'Internet', es: 'Internet', d: 'M5 10 A10 10 0 0 1 19 10 M8 13 A6 6 0 0 1 16 13 M12 17 H12.1' },
  bolt: { en: 'Power', es: 'Luz', d: 'M13 3 L6 13 H11 L10 21 L18 10 H13 Z' },
  water: { en: 'Water', es: 'Agua', d: 'M12 3 C12 3 6 11 6 15 A6 6 0 0 0 18 15 C18 11 12 3 12 3 Z' },
  shield: { en: 'Insurance', es: 'Seguro', d: 'M12 3 L19 6 V12 C19 17 12 21 12 21 C12 21 5 17 5 12 V6 Z' },
  health: { en: 'Health', es: 'Salud', d: 'M12 21 C7 16 4 13 4 9 A4 4 0 0 1 12 8 A4 4 0 0 1 20 9 C20 13 17 16 12 21 Z' },
  gym: { en: 'Gym', es: 'Gimnasio', d: 'M4 9 V15 M7 7 V17 M17 7 V17 M20 9 V15 M7 12 H17' },
  tools: { en: 'Tools', es: 'Herramientas', d: 'M14 6 A3 3 0 0 0 10 8 L5 13 L8 16 L13 11 A3 3 0 0 0 18 7 L15 10 L13 8 Z M14 14 L19 19' },
  hammer: { en: 'Hammer', es: 'Martillo', d: 'M14 13 L6 21 M13 6 H19 V11 H13 L10 8 V5 H13 Z' },
  paint: { en: 'Paint', es: 'Pintura', d: 'M5 5 H15 V10 H5 Z M15 7 H18 V16 A2 2 0 1 1 14 16 V12' },
  drill: { en: 'Drill', es: 'Taladro', d: 'M4 10 H12 V14 H4 Z M12 11 H16 L20 9 V15 L16 13 H12 M8 14 V18' },
  camera: { en: 'Camera', es: 'Cámara', d: 'M8 8 H10 L12 6 H16 L18 8 H20 V18 H4 V8 H8 M14 14 A2.5 2.5 0 1 0 14 9 A2.5 2.5 0 1 0 14 14' },
  video: { en: 'Video', es: 'Video', d: 'M4 7 H14 V17 H4 Z M14 10 L20 7 V17 L14 14' },
  laptop: { en: 'Laptop', es: 'Laptop', d: 'M5 6 H19 V15 H5 Z M3 18 H21 M8 15 V18' },
  card: { en: 'Card', es: 'Tarjeta', d: 'M3 7 H21 V17 H3 Z M3 11 H21 M7 14 H11' },
  bank: { en: 'Bank', es: 'Banco', d: 'M4 10 H20 M6 10 V17 M10 10 V17 M14 10 V17 M18 10 V17 M3 18 H21 M12 4 L20 10 H4 Z' },
  dollar: { en: 'Dollar', es: 'Dólar', d: 'M12 3 V21 M16 7 C16 5 9 5 9 8 C9 11 16 11 16 14 C16 17 8 17 8 14' },
  gift: { en: 'Gift', es: 'Regalo', d: 'M4 11 H20 V20 H4 Z M12 11 V20 M4 11 V8 H20 V11 M12 8 C10 4 6 5 8 8 M12 8 C14 4 18 5 16 8' },
  shirt: { en: 'Clothes', es: 'Ropa', d: 'M8 6 L4 9 L6 12 L9 10 V20 H15 V10 L18 12 L20 9 L16 6 L14 8 H10 Z' },
  travel: { en: 'Travel', es: 'Viaje', d: 'M8 8 H16 A3 3 0 0 1 19 11 V18 H5 V11 A3 3 0 0 1 8 8 M9 8 V6 H15 V8 M5 14 H19' },
  plane: { en: 'Plane', es: 'Avión', d: 'M3 13 L21 8 L14 13 L16 18 L13 16 L10 18 L11 14 Z' },
  pet: { en: 'Pet', es: 'Mascota', d: 'M8 10 A2 2 0 1 0 8 6 A2 2 0 1 0 8 10 M16 10 A2 2 0 1 0 16 6 A2 2 0 1 0 16 10 M6 14 A2 2 0 1 0 6 10 M18 14 A2 2 0 1 0 18 10 M9 16 A4 4 0 0 0 15 16' },
  school: { en: 'School', es: 'Educación', d: 'M3 10 L12 5 L21 10 L12 15 Z M7 12 V17 L12 20 L17 17 V12' },
  film: { en: 'Entertainment', es: 'Entretenimiento', d: 'M5 5 H19 V19 H5 Z M9 5 V19 M15 5 V19 M5 9 H9 M15 9 H19 M5 15 H9 M15 15 H19' },
  repeat: { en: 'Subscription', es: 'Suscripción', d: 'M7 8 H16 V12 M17 16 H8 V12 M14 5 L17 8 L14 11 M10 13 L7 16 L10 19' },
  tax: { en: 'Tax', es: 'Impuestos', d: 'M7 3 H17 V21 L14 18 L12 21 L10 18 L7 21 Z M10 8 H14 M10 12 H14' },
  piggy: { en: 'Savings', es: 'Ahorro', d: 'M6 12 A5 4 0 0 0 16 12 V16 H6 Z M16 13 H19 V16 M9 11 H9.1 M14 8 V10' },
  chart: { en: 'Investment', es: 'Inversión', d: 'M4 18 H20 M6 14 L10 10 L13 13 L18 6 M18 6 V10 M18 6 H14' },
  briefcase: { en: 'Work', es: 'Trabajo', d: 'M4 8 H20 V19 H4 Z M9 8 V6 H15 V8 M4 13 H20' },
  truck: { en: 'Truck', es: 'Camión', d: 'M3 8 H14 V17 H3 Z M14 11 H18 L21 14 V17 H14 M7 19 A1.5 1.5 0 1 0 7 16 A1.5 1.5 0 1 0 7 19 M17 19 A1.5 1.5 0 1 0 17 16 A1.5 1.5 0 1 0 17 19' },
  wrench: { en: 'Wrench', es: 'Llave', d: 'M14 6 A3 3 0 0 0 11 10 L5 16 L8 19 L14 13 A3 3 0 0 0 18 8 L15 11 L13 9 Z' },
  plug: { en: 'Plug', es: 'Enchufe', d: 'M9 3 V8 M15 3 V8 M7 8 H17 V13 A5 5 0 0 1 7 13 Z M12 18 V21' },
  music: { en: 'Music', es: 'Música', d: 'M9 17 A2 2 0 1 0 9 13 V6 L18 4 V14 A2 2 0 1 0 18 18' },
  coffee: { en: 'Coffee', es: 'Café', d: 'M6 8 H16 V14 A4 4 0 0 1 8 18 H6 Z M16 10 H18 A2 2 0 0 1 18 14 H16 M8 4 V6 M12 4 V6' },
  pill: { en: 'Medicine', es: 'Medicina', d: 'M8 8 L16 16 A4 4 0 0 1 10 22 L4 14 A4 4 0 0 1 8 8 M9 13 L13 17' },
  bus: { en: 'Bus', es: 'Bus', d: 'M5 5 H19 V17 H5 Z M5 12 H19 M8 17 V20 M16 17 V20 M8 8 H11' },
  bike: { en: 'Bike', es: 'Bici', d: 'M7 17 A3 3 0 1 0 7 11 A3 3 0 1 0 7 17 M17 17 A3 3 0 1 0 17 11 A3 3 0 1 0 17 17 M7 14 L11 8 H15 L17 14 M11 8 L9 14 H13' },
  key: { en: 'Keys', es: 'Llaves', d: 'M10 10 A4 4 0 1 0 14 14 L20 20 M17 17 L19 15 M8 10 H8.1' },
  receipt: { en: 'Receipt', es: 'Recibo', d: 'M7 3 H17 V21 L15 19 L13 21 L11 19 L9 21 L7 19 Z M10 8 H14 M10 12 H14' },
  users: { en: 'People', es: 'Personas', d: 'M9 11 A3 3 0 1 0 9 5 A3 3 0 1 0 9 11 M16 10 A2.5 2.5 0 1 0 16 5 M4 19 C4 15 7 14 9 14 C11 14 14 15 14 19 M14 15 C16 15 20 16 20 19' },
  spark: { en: 'Other', es: 'Otro', d: 'M12 3 L14 9 L20 11 L14 13 L12 20 L10 13 L4 11 L10 9 Z' },
  leaf: { en: 'Garden', es: 'Jardín', d: 'M5 19 C5 10 12 5 20 4 C19 12 14 19 5 19 M9 15 C12 12 15 10 18 8' },
  game: { en: 'Games', es: 'Juegos', d: 'M7 9 H17 A4 4 0 0 1 17 17 L15 15 H9 L7 17 A4 4 0 0 1 7 9 M9 12 H11 M15 12 H15.1' },
  book: { en: 'Book', es: 'Libro', d: 'M5 5 H11 A3 3 0 0 1 12 8 A3 3 0 0 1 13 5 H19 V19 H13 A3 3 0 0 0 12 16 A3 3 0 0 0 11 19 H5 Z' },
  scissors: { en: 'Scissors', es: 'Tijeras', d: 'M7 8 A2 2 0 1 0 7 4 A2 2 0 1 0 7 8 M7 20 A2 2 0 1 0 7 16 A2 2 0 1 0 7 20 M9 7 L19 17 M9 17 L19 7' },
  hardhat: { en: 'Job site', es: 'Obra', d: 'M4 15 H20 M6 15 V12 A6 6 0 0 1 18 12 V15 M12 6 V9' },
  store: { en: 'Shop', es: 'Tienda', d: 'M4 10 L6 5 H18 L20 10 M4 10 V19 H20 V10 M4 10 H20 M10 19 V14 H14 V19' },
  wallet: { en: 'Wallet', es: 'Billetera', d: 'M4 8 H18 A2 2 0 0 1 20 10 V17 H6 A2 2 0 0 1 4 15 Z M16 13 H18' },
  heart: { en: 'Care', es: 'Cuidado', d: 'M12 19 C7 15 4 12 4 9 A3.5 3.5 0 0 1 12 8 A3.5 3.5 0 0 1 20 9 C20 12 17 15 12 19 Z' },
  baby: { en: 'Family', es: 'Familia', d: 'M12 8 A3 3 0 1 0 12 2 A3 3 0 1 0 12 8 M8 22 V16 A4 4 0 0 1 16 16 V22' },
  cloud: { en: 'Cloud', es: 'Nube', d: 'M7 17 H17 A4 4 0 0 0 17 9 A5 5 0 0 0 8 11 A3 3 0 0 0 7 17 Z' },
  tag: { en: 'Tag', es: 'Etiqueta', d: 'M4 12 L12 4 H20 V12 L12 20 Z M16 8 H16.1' },
}

export const GLYPH_IDS = Object.keys(GLYPHS)

export const PALETTE = [
  '#2EB84B',
  '#1D4E89',
  '#E85D4C',
  '#F0A202',
  '#7C5CBF',
  '#0E8A8A',
  '#C46B2C',
  '#D63D6E',
  '#3D8BFF',
  '#6D4C41',
  '#E6B325',
  '#5C6BC0',
  '#00897B',
  '#EF6C00',
  '#8E24AA',
  '#455A64',
]

const CATEGORY_AVATAR: Record<string, { icon: string; color: string }> = {
  comida: { icon: 'food', color: '#E85D4C' },
  supermercado: { icon: 'cart', color: '#2EB84B' },
  vivienda: { icon: 'home', color: '#1D4E89' },
  servicios: { icon: 'bolt', color: '#F0A202' },
  'gasolina-personal': { icon: 'fuel', color: '#C46B2C' },
  transporte: { icon: 'car', color: '#3D8BFF' },
  salud: { icon: 'health', color: '#D63D6E' },
  entretenimiento: { icon: 'film', color: '#7C5CBF' },
  ropa: { icon: 'shirt', color: '#8E24AA' },
  suscripciones: { icon: 'repeat', color: '#5C6BC0' },
  deudas: { icon: 'card', color: '#455A64' },
  'otros-personal': { icon: 'spark', color: '#0E8A8A' },
  salario: { icon: 'briefcase', color: '#2EB84B' },
  transferencia: { icon: 'bank', color: '#1D4E89' },
  reembolsos: { icon: 'receipt', color: '#00897B' },
  'otros-ingreso-personal': { icon: 'dollar', color: '#2EB84B' },
  materiales: { icon: 'paint', color: '#C46B2C' },
  herramientas: { icon: 'hammer', color: '#455A64' },
  gasolina: { icon: 'fuel', color: '#EF6C00' },
  seguro: { icon: 'shield', color: '#1D4E89' },
  publicidad: { icon: 'spark', color: '#D63D6E' },
  software: { icon: 'laptop', color: '#5C6BC0' },
  comisiones: { icon: 'card', color: '#EF6C00' },
  subcontratistas: { icon: 'users', color: '#7C5CBF' },
  'comida-trabajo': { icon: 'coffee', color: '#E85D4C' },
  licencias: { icon: 'book', color: '#0E8A8A' },
  'otros-negocio': { icon: 'spark', color: '#455A64' },
  'pago-cliente': { icon: 'briefcase', color: '#2EB84B' },
  'pago-angi': { icon: 'store', color: '#EF6C00' },
  'pago-tiktok': { icon: 'camera', color: '#D63D6E' },
  'otros-ingreso-negocio': { icon: 'dollar', color: '#00897B' },
}

export function defaultAvatar(id: string): { icon: string; color: string } {
  return CATEGORY_AVATAR[id] ?? { icon: 'spark', color: '#2EB84B' }
}

export function iconInk(color: string): string {
  const match = /^#([0-9a-fA-F]{6})$/.exec(color.trim())
  if (!match) return '#FFFFFF'
  const n = Number.parseInt(match[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return luminance > 0.62 ? '#0A0A0A' : '#FFFFFF'
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim())
}
