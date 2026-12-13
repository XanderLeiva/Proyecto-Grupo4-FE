export interface Entrega {
  id: string;
  idReceta: string;
  idInventario: string;
  cantidad: number;
  fechaRegistro: string;
}

export interface NuevaEntrega {
  idInventario: string;
  cantidad: number;
}
